import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";
import { GEO_DISTRICTS_SEED } from "@/data/geoDistricts";
import {
  formatApplicationId,
  formatEmailDate,
  sendRegistrationReceivedEmail,
} from "@/lib/mailer";

// Simple in-memory IP rate limiter (max 8 submissions per 10 minutes per IP)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (bucket.count >= 8) return false;
  bucket.count += 1;
  return true;
}

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a few minutes before trying again." },
        { status: 429 }
      );
    }

    if (isSupabaseEnabled()) {
      const sb = getSupabaseAdmin();
      const { data: settingRow } = await sb
        .from("site_settings")
        .select("value")
        .eq("key", "eoi_enabled")
        .maybeSingle();

      if (settingRow?.value === "false") {
        return NextResponse.json(
          {
            error:
              "Expression-of-interest submissions are currently paused by the initiative owner.",
          },
          { status: 403 }
        );
      }
    } else {
      const db = getDb();
      const setting = db
        .prepare("SELECT value FROM site_settings WHERE key = 'eoi_enabled'")
        .get() as { value: string } | undefined;

      if (setting?.value === "false") {
        return NextResponse.json(
          {
            error:
              "Expression-of-interest submissions are currently paused by the initiative owner.",
          },
          { status: 403 }
        );
      }
    }

    const body = (await request.json()) as {
      fullName?: string;
      phone?: string;
      email?: string;
      preferredLanguage?: string;
      state?: string;
      district?: string;
      mandal?: string;
      village?: string;
      coordinatorPosition?: string;
      mstRank?: string;
      contributionAreas?: string;
      motivation?: string;
      consent?: boolean;
      website?: string; // Honeypot field
    };

    // Honeypot spam check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const fullName = body.fullName?.trim();
    const phone = body.phone?.trim().replace(/\s+/g, "");
    const email = (body.email || "").trim();
    const state = body.state?.trim();
    const districtName = body.district?.trim();
    const mandalName = body.mandal?.trim();
    const villageName = (body.village || "").trim().slice(0, 120);
    const coordinatorPosition =
      (body.coordinatorPosition || "").trim().slice(0, 80) ||
      "Mandal Coordinator";
    const preferredLanguage = body.preferredLanguage === "te" ? "te" : "en";

    if (!fullName || fullName.length < 2 || fullName.length > 120) {
      return NextResponse.json(
        { error: "Please enter a valid full name (2–120 characters)." },
        { status: 400 }
      );
    }

    if (!phone || !/^[+]?[\d-]{10,16}$/.test(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10–15 digit mobile or WhatsApp number." },
        { status: 400 }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (state !== "Andhra Pradesh" && state !== "Telangana") {
      return NextResponse.json(
        { error: "Please select Andhra Pradesh or Telangana." },
        { status: 400 }
      );
    }

    // Validate State -> District -> Mandal against authoritative geo_districts
    const stateCode = state === "Andhra Pradesh" ? "AP" : "TS";
    let districtObj: { name: string; mandals: string[] } | undefined;

    if (isSupabaseEnabled()) {
      const seedMatch = GEO_DISTRICTS_SEED.find(
        (d) => d.state === stateCode && d.name === (districtName || "")
      );
      if (seedMatch) {
        districtObj = { name: seedMatch.name, mandals: seedMatch.mandals };
      }
    } else {
      const db = getDb();
      const districtRow = db
        .prepare("SELECT name, mandals_json FROM geo_districts WHERE state = ? AND name = ?")
        .get(stateCode, districtName || "") as
        | { name: string; mandals_json: string }
        | undefined;
      if (districtRow) {
        districtObj = {
          name: districtRow.name,
          mandals: JSON.parse(districtRow.mandals_json) as string[],
        };
      }
    }

    if (!districtObj) {
      return NextResponse.json(
        { error: "Please select a valid district for the chosen state." },
        { status: 400 }
      );
    }

    if (!mandalName || !districtObj.mandals.includes(mandalName)) {
      return NextResponse.json(
        { error: "Please select a valid mandal for the chosen district." },
        { status: 400 }
      );
    }

    if (body.consent !== true) {
      return NextResponse.json(
        { error: "Explicit privacy consent is required to submit your interest." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const applicationId = formatApplicationId(id);
    const initialNotes = `Application ID: ${applicationId} | Position Applied: ${coordinatorPosition}${
      villageName ? ` | Village: ${villageName}` : ""
    }`;

    if (isSupabaseEnabled()) {
      const sb = getSupabaseAdmin();
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data: dupRows } = await sb
        .from("interest_submissions")
        .select("id")
        .eq("phone", phone)
        .gt("created_at", since)
        .limit(1);

      if (dupRows && dupRows.length > 0) {
        return NextResponse.json(
          {
            error:
              "An expression of interest with this phone number was already received recently.",
          },
          { status: 409 }
        );
      }

      const { error: insErr } = await sb.from("interest_submissions").insert({
        id,
        full_name: fullName,
        phone,
        email: email.slice(0, 140),
        city: villageName || mandalName,
        state,
        district: districtObj.name,
        mandal: mandalName,
        preferred_language: preferredLanguage,
        mst_rank: (body.mstRank || "").trim().slice(0, 80),
        contribution_areas: (body.contributionAreas || "").trim().slice(0, 240),
        motivation: (body.motivation || "").trim().slice(0, 1000),
        consent_accepted: true,
        consent_timestamp: now,
        status: "Under Review",
        admin_notes: initialNotes,
        created_at: now,
        updated_at: now,
      });

      if (insErr) {
        return NextResponse.json(
          { error: "Unable to save submission right now." },
          { status: 500 }
        );
      }

      const mailResult = await sendRegistrationReceivedEmail({
        to: email,
        applicantName: fullName,
        coordinatorPosition,
        applicationId,
        stateName: state,
        districtName: districtObj.name,
        mandalName,
        villageName,
        registrationDate: formatEmailDate(now),
      });

      await logAudit(
        email || phone,
        mailResult.sent
          ? "REGISTRATION_EMAIL_SENT"
          : "REGISTRATION_EMAIL_SKIPPED",
        `${applicationId} (${mailResult.provider || mailResult.reason || "ok"})`
      );

      return NextResponse.json(
        {
          ok: true,
          applicationId,
          referenceId: applicationId,
          emailSent: mailResult.sent,
          emailReason: mailResult.reason || "",
          message:
            "Your expression of interest has been successfully received. Please check your email for your Application ID and status.",
        },
        { status: 201 }
      );
    }

    const db = getDb();
    // Duplicate submission check (same phone within last 24 hours)
    const recentDup = db
      .prepare(
        `SELECT id FROM interest_submissions
         WHERE phone = ? AND created_at > datetime('now', '-1 day')`
      )
      .get(phone) as { id: string } | undefined;

    if (recentDup) {
      return NextResponse.json(
        {
          error:
            "An expression of interest with this phone number was already received recently.",
        },
        { status: 409 }
      );
    }

    db.prepare(
      `INSERT INTO interest_submissions (
        id, full_name, phone, email, city, state, district, mandal, preferred_language,
        mst_rank, contribution_areas, motivation,
        consent_accepted, consent_timestamp, status, admin_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'Under Review', ?, ?, ?)`
    ).run(
      id,
      fullName,
      phone,
      email.slice(0, 140),
      villageName || mandalName,
      state,
      districtObj.name,
      mandalName,
      preferredLanguage,
      (body.mstRank || "").trim().slice(0, 80),
      (body.contributionAreas || "").trim().slice(0, 240),
      (body.motivation || "").trim().slice(0, 1000),
      now,
      initialNotes,
      now,
      now
    );

    const mailResult = await sendRegistrationReceivedEmail({
      to: email,
      applicantName: fullName,
      coordinatorPosition,
      applicationId,
      stateName: state,
      districtName: districtObj.name,
      mandalName,
      villageName,
      registrationDate: formatEmailDate(now),
    });

    await logAudit(
      email || phone,
      mailResult.sent
        ? "REGISTRATION_EMAIL_SENT"
        : "REGISTRATION_EMAIL_SKIPPED",
      `${applicationId} (${mailResult.provider || mailResult.reason || "ok"})`
    );

    return NextResponse.json(
      {
        ok: true,
        applicationId,
        referenceId: applicationId,
        emailSent: mailResult.sent,
        emailReason: mailResult.reason || "",
        message:
          "Your expression of interest has been successfully received. Please check your email for your Application ID and status.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process submission right now." },
      { status: 500 }
    );
  }
}
