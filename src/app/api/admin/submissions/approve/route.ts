import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";
import { ensureSupabaseGeoDistrictsSeeded } from "@/lib/supabaseGeoSeed";
import {
  formatApplicationId,
  formatAppointmentId,
  formatEmailDate,
  sendLeaderAppointmentEmail,
} from "@/lib/mailer";

interface ApprovedLeaderEntry {
  name: string;
  mandal: string;
}

function normalizeStateCode(raw?: string | null): "AP" | "TS" | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v === "ap" || v === "andhra pradesh") return "AP";
  if (v === "ts" || v === "telangana") return "TS";
  return null;
}

function parseJsonArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function mandalNamesFromJson(raw: unknown): string[] {
  const arr = parseJsonArray<unknown>(raw);
  return arr
    .map((m) => {
      if (typeof m === "string") return m;
      if (m && typeof m === "object" && "name" in m) {
        return String((m as { name: unknown }).name ?? "");
      }
      return "";
    })
    .filter(Boolean);
}

function mergeApprovedLeaders(
  existingRaw: unknown,
  fullName: string,
  mandal: string
): ApprovedLeaderEntry[] {
  const existing = parseJsonArray<ApprovedLeaderEntry>(existingRaw).filter(
    (e) => e && typeof e.name === "string"
  );
  const cleanName = fullName.trim();
  const cleanMandal = mandal.trim();
  const alreadyExists = existing.some(
    (e) =>
      e.name.trim().toLowerCase() === cleanName.toLowerCase() &&
      (e.mandal || "").trim().toLowerCase() === cleanMandal.toLowerCase()
  );
  if (alreadyExists) return existing;
  return [...existing, { name: cleanName, mandal: cleanMandal }];
}

export async function POST(request: Request) {
  const auth = await requireAdmin("manage_submissions");
  if ("error" in auth) return auth.error;

  let body: {
    submissionId?: string;
    roleType?: string;
    coordinatorPosition?: string;
    villageName?: string;
    reportingAuthority?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const submissionId = (body.submissionId || "").trim();
  if (!submissionId) {
    return NextResponse.json(
      { error: "submissionId is required" },
      { status: 400 }
    );
  }
  const roleType: "district" | "mandal" =
    body.roleType === "mandal" ? "mandal" : "district";
  const now = new Date().toISOString();

  if (isSupabaseEnabled()) {
    await ensureSupabaseGeoDistrictsSeeded();
    const supabase = getSupabaseAdmin();
    const { data: sub, error: subErr } = await supabase
      .from("interest_submissions")
      .select("id, full_name, email, city, state, district, mandal, status, admin_notes")
      .eq("id", submissionId)
      .single();

    if (subErr || !sub) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      );
    }

    const stateCode = normalizeStateCode(sub.state);
    let districtQuery = supabase
      .from("geo_districts")
      .select(
        "id, state, name, mandals_json, leader_identified, mandal_leaders_identified, approved_leader_name, approved_leaders_json"
      );
    if (stateCode) {
      districtQuery = districtQuery.eq("state", stateCode);
    }

    const { data: districts, error: distErr } = await districtQuery;
    if (distErr || !districts) {
      return NextResponse.json(
        { error: distErr?.message || "Failed to load districts" },
        { status: 500 }
      );
    }

    const targetDistrict = (sub.district || "").trim().toLowerCase();
    const targetMandal = (sub.mandal || sub.city || "").trim().toLowerCase();

    let matched = districts.find(
      (d) => d.name.trim().toLowerCase() === targetDistrict
    );
    if (!matched && targetMandal) {
      matched = districts.find((d) =>
        mandalNamesFromJson(d.mandals_json).some(
          (m) => m.trim().toLowerCase() === targetMandal
        )
      );
    }

    if (!matched) {
      return NextResponse.json(
        {
          error:
            "Could not match submission district or mandal to a verified district record.",
        },
        { status: 400 }
      );
    }

    const mandals = mandalNamesFromJson(matched.mandals_json);
    const updatedLeaders = mergeApprovedLeaders(
      matched.approved_leaders_json,
      sub.full_name,
      sub.mandal || sub.city || ""
    );
    const newApprovedLeaderName =
      roleType === "district"
        ? sub.full_name.trim()
        : matched.approved_leader_name || "";
    const newLeaderIdentified =
      roleType === "district" ? true : Boolean(matched.leader_identified);
    const maxMandals = mandals.length > 0 ? mandals.length : 999;
    const newMandalCount = Math.min(
      maxMandals,
      Math.max(
        Number(matched.mandal_leaders_identified || 0),
        roleType === "mandal" ? updatedLeaders.length : 0
      )
    );

    const { error: updateDistErr } = await supabase
      .from("geo_districts")
      .update({
        leader_identified: newLeaderIdentified,
        mandal_leaders_identified: newMandalCount,
        approved_leader_name: newApprovedLeaderName,
        approved_leaders_json: updatedLeaders,
        approval_status: "approved",
        is_visible: true,
        updated_at: now,
        updated_by: auth.admin.email,
      })
      .eq("id", matched.id);

    if (updateDistErr) {
      return NextResponse.json(
        { error: updateDistErr.message },
        { status: 500 }
      );
    }

    const noteLine = `[Approved & synced to ${matched.name} map as ${roleType} leader by ${auth.admin.email} on ${now}]`;
    const nextNotes = sub.admin_notes
      ? `${sub.admin_notes}\n${noteLine}`
      : noteLine;

    const { error: updateSubErr } = await supabase
      .from("interest_submissions")
      .update({
        status: "Contacted",
        admin_notes: nextNotes,
        updated_at: now,
      })
      .eq("id", submissionId);

    if (updateSubErr) {
      return NextResponse.json(
        { error: updateSubErr.message },
        { status: 500 }
      );
    }

    await logAudit(
      auth.admin.email,
      "SUBMISSION_APPROVED_TO_MAP",
      `${submissionId} -> ${matched.id} (${roleType})`
    );

    const villageVal =
      (body.villageName || "").trim() ||
      (sub.city && sub.city !== sub.mandal ? sub.city : "");
    const coordinatorPosition =
      (body.coordinatorPosition || "").trim() ||
      (roleType === "mandal" ? "Mandal Coordinator" : "District Coordinator");
    const appointmentId = formatAppointmentId(submissionId);
    const applicationId = formatApplicationId(submissionId);

    const mailResult = await sendLeaderAppointmentEmail({
      to: sub.email,
      fullName: sub.full_name,
      roleType,
      coordinatorPosition,
      districtName: matched.name,
      mandalName: sub.mandal || sub.city || "",
      villageName: villageVal,
      stateName: sub.state || matched.state,
      appointmentId,
      appointmentDate: formatEmailDate(now),
      reportingAuthority: body.reportingAuthority,
    });

    await logAudit(
      auth.admin.email,
      mailResult.sent
        ? "LEADER_APPOINTMENT_EMAIL_SENT"
        : "LEADER_APPOINTMENT_EMAIL_SKIPPED",
      `${sub.email || "no-email"} -> ${matched.name} (${appointmentId}: ${mailResult.provider || mailResult.reason || "ok"})`
    );

    return NextResponse.json({
      ok: true,
      applicationId,
      appointmentId,
      districtId: matched.id,
      districtName: matched.name,
      approvedLeaderName: newApprovedLeaderName,
      approvedLeaders: updatedLeaders,
      emailSent: mailResult.sent,
      emailTo: sub.email || "",
      emailReason: mailResult.reason || "",
    });
  }

  // SQLite local fallback
  const db = getDb();
  const sub = db
    .prepare(
      "SELECT id, full_name, email, city, state, district, mandal, status, admin_notes FROM interest_submissions WHERE id = ?"
    )
    .get(submissionId) as
    | {
        id: string;
        full_name: string;
        email: string;
        city: string;
        state: string;
        district: string;
        mandal: string;
        status: string;
        admin_notes: string;
      }
    | undefined;

  if (!sub) {
    return NextResponse.json(
      { error: "Submission not found" },
      { status: 404 }
    );
  }

  const stateCode = normalizeStateCode(sub.state);
  const districts = (
    stateCode
      ? db
          .prepare(
            "SELECT id, state, name, mandals_json, leader_identified, mandal_leaders_identified, approved_leader_name, approved_leaders_json FROM geo_districts WHERE state = ?"
          )
          .all(stateCode)
      : db
          .prepare(
            "SELECT id, state, name, mandals_json, leader_identified, mandal_leaders_identified, approved_leader_name, approved_leaders_json FROM geo_districts"
          )
          .all()
  ) as Array<{
    id: string;
    state: string;
    name: string;
    mandals_json: string;
    leader_identified: number;
    mandal_leaders_identified: number;
    approved_leader_name: string;
    approved_leaders_json: string;
  }>;

  const targetDistrict = (sub.district || "").trim().toLowerCase();
  const targetMandal = (sub.mandal || sub.city || "").trim().toLowerCase();

  let matched = districts.find(
    (d) => d.name.trim().toLowerCase() === targetDistrict
  );
  if (!matched && targetMandal) {
    matched = districts.find((d) =>
      mandalNamesFromJson(d.mandals_json).some(
        (m) => m.trim().toLowerCase() === targetMandal
      )
    );
  }

  if (!matched) {
    return NextResponse.json(
      {
        error:
          "Could not match submission district or mandal to a verified district record.",
      },
      { status: 400 }
    );
  }

  const mandals = mandalNamesFromJson(matched.mandals_json);
  const updatedLeaders = mergeApprovedLeaders(
    matched.approved_leaders_json,
    sub.full_name,
    sub.mandal || sub.city || ""
  );
  const newApprovedLeaderName =
    roleType === "district"
      ? sub.full_name.trim()
      : matched.approved_leader_name || "";
  const newLeaderIdentified =
    roleType === "district" ? 1 : Number(matched.leader_identified ? 1 : 0);
  const maxMandals = mandals.length > 0 ? mandals.length : 999;
  const newMandalCount = Math.min(
    maxMandals,
    Math.max(
      Number(matched.mandal_leaders_identified || 0),
      roleType === "mandal" ? updatedLeaders.length : 0
    )
  );

  db.prepare(
    `UPDATE geo_districts
     SET leader_identified = ?,
         mandal_leaders_identified = ?,
         approved_leader_name = ?,
         approved_leaders_json = ?,
         approval_status = 'approved',
         is_visible = 1,
         updated_at = ?,
         updated_by = ?
     WHERE id = ?`
  ).run(
    newLeaderIdentified,
    newMandalCount,
    newApprovedLeaderName,
    JSON.stringify(updatedLeaders),
    now,
    auth.admin.email,
    matched.id
  );

  const noteLine = `[Approved & synced to ${matched.name} map as ${roleType} leader by ${auth.admin.email} on ${now}]`;
  const nextNotes = sub.admin_notes
    ? `${sub.admin_notes}\n${noteLine}`
    : noteLine;

  db.prepare(
    `UPDATE interest_submissions
     SET status = 'Contacted', admin_notes = ?, updated_at = ?
     WHERE id = ?`
  ).run(nextNotes, now, submissionId);

  await logAudit(
    auth.admin.email,
    "SUBMISSION_APPROVED_TO_MAP",
    `${submissionId} -> ${matched.id} (${roleType})`
  );

  const villageVal =
    (body.villageName || "").trim() ||
    (sub.city && sub.city !== sub.mandal ? sub.city : "");
  const coordinatorPosition =
    (body.coordinatorPosition || "").trim() ||
    (roleType === "mandal" ? "Mandal Coordinator" : "District Coordinator");
  const appointmentId = formatAppointmentId(submissionId);
  const applicationId = formatApplicationId(submissionId);

  const mailResult = await sendLeaderAppointmentEmail({
    to: sub.email,
    fullName: sub.full_name,
    roleType,
    coordinatorPosition,
    districtName: matched.name,
    mandalName: sub.mandal || sub.city || "",
    villageName: villageVal,
    stateName: sub.state || matched.state,
    appointmentId,
    appointmentDate: formatEmailDate(now),
    reportingAuthority: body.reportingAuthority,
  });

  await logAudit(
    auth.admin.email,
    mailResult.sent
      ? "LEADER_APPOINTMENT_EMAIL_SENT"
      : "LEADER_APPOINTMENT_EMAIL_SKIPPED",
    `${sub.email || "no-email"} -> ${matched.name} (${appointmentId}: ${mailResult.provider || mailResult.reason || "ok"})`
  );

  return NextResponse.json({
    ok: true,
    applicationId,
    appointmentId,
    districtId: matched.id,
    districtName: matched.name,
    approvedLeaderName: newApprovedLeaderName,
    approvedLeaders: updatedLeaders,
    emailSent: mailResult.sent,
    emailTo: sub.email || "",
    emailReason: mailResult.reason || "",
  });
}
