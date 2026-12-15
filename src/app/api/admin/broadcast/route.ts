import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";
import { sendBroadcastEmail, type EmailAttachment } from "@/lib/mailer";

export interface AppointedLeaderRecipient {
  id: string;
  name: string;
  email: string;
  state: string;
  district: string;
  mandal: string;
}

const MAX_ATTACHMENTS = 3;
const MAX_TOTAL_BYTES = 3 * 1024 * 1024; // 3 MB raw (stays under Vercel 4.5 MB payload limit)

function isValidEmail(val: unknown): val is string {
  return typeof val === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function isAppointedRow(r: Record<string, unknown>): boolean {
  const status = String(r.status || "");
  const notes = String(r.admin_notes || "");
  return (
    isValidEmail(r.email) &&
    (notes.includes("Approved & synced") || status === "Contacted")
  );
}

async function fetchAppointedLeaders(): Promise<AppointedLeaderRecipient[]> {
  let rawRows: Array<Record<string, unknown>> = [];

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("interest_submissions")
      .select("id, full_name, email, state, district, mandal, city, status, admin_notes, updated_at")
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    rawRows = (data || []) as Array<Record<string, unknown>>;
  } else {
    const db = getDb();
    rawRows = db
      .prepare(
        "SELECT id, full_name, email, state, district, mandal, city, status, admin_notes, updated_at FROM interest_submissions ORDER BY updated_at DESC"
      )
      .all() as Array<Record<string, unknown>>;
  }

  const seenEmails = new Set<string>();
  const recipients: AppointedLeaderRecipient[] = [];

  for (const r of rawRows) {
    if (!isAppointedRow(r)) continue;
    const email = String(r.email).trim();
    const key = email.toLowerCase();
    if (seenEmails.has(key)) continue;
    seenEmails.add(key);

    recipients.push({
      id: String(r.id),
      name: String(r.full_name || "Leader"),
      email,
      state: String(r.state || ""),
      district: String(r.district || ""),
      mandal: String(r.mandal || r.city || ""),
    });
  }

  return recipients;
}

export async function GET() {
  const auth = await requireAdmin("manage_submissions");
  if ("error" in auth) return auth.error;

  try {
    const recipients = await fetchAppointedLeaders();
    return NextResponse.json({ recipients });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load appointed leaders." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin("manage_submissions");
  if ("error" in auth) return auth.error;

  let subject = "";
  let message = "";
  let selectedEmails: string[] | null = null;
  const attachments: EmailAttachment[] = [];

  const contentType = request.headers.get("content-type") || "";

  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      subject = String(form.get("subject") || "").trim();
      message = String(form.get("message") || "").trim();

      const rawEmails = form.get("recipientEmails");
      if (typeof rawEmails === "string" && rawEmails.trim()) {
        const parsed = JSON.parse(rawEmails);
        if (Array.isArray(parsed)) {
          selectedEmails = parsed.map((e) => String(e).trim().toLowerCase());
        }
      }

      const files = form
        .getAll("attachments")
        .filter((f): f is File => f instanceof File && f.size > 0);

      if (files.length > MAX_ATTACHMENTS) {
        return NextResponse.json(
          { error: `Maximum ${MAX_ATTACHMENTS} attachments allowed per broadcast.` },
          { status: 400 }
        );
      }

      let totalBytes = 0;
      for (const file of files) {
        totalBytes += file.size;
        if (totalBytes > MAX_TOTAL_BYTES) {
          return NextResponse.json(
            { error: "Total attachment size exceeds 3 MB limit." },
            { status: 400 }
          );
        }
        const buf = Buffer.from(await file.arrayBuffer());
        attachments.push({
          filename: file.name || "attachment",
          mimeType: file.type || "application/octet-stream",
          contentBase64: buf.toString("base64"),
        });
      }
    } else {
      const body = (await request.json()) as {
        subject?: string;
        message?: string;
        recipientEmails?: string[];
      };
      subject = String(body.subject || "").trim();
      message = String(body.message || "").trim();
      if (Array.isArray(body.recipientEmails)) {
        selectedEmails = body.recipientEmails.map((e) =>
          String(e).trim().toLowerCase()
        );
      }
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  if (!subject || subject.length < 2) {
    return NextResponse.json(
      { error: "Email subject is required." },
      { status: 400 }
    );
  }

  if (!message || message.length < 2) {
    return NextResponse.json(
      { error: "Broadcast message body is required." },
      { status: 400 }
    );
  }

  const allAppointed = await fetchAppointedLeaders();
  const targets =
    selectedEmails && selectedEmails.length > 0
      ? allAppointed.filter((r) =>
          selectedEmails!.includes(r.email.toLowerCase())
        )
      : allAppointed;

  if (targets.length === 0) {
    return NextResponse.json(
      {
        error:
          "No appointed leaders with valid email addresses were found for this broadcast.",
      },
      { status: 400 }
    );
  }

  let sentCount = 0;
  const failures: Array<{ email: string; reason: string }> = [];

  for (let i = 0; i < targets.length; i += 5) {
    const batch = targets.slice(i, i + 5);
    const results = await Promise.all(
      batch.map(async (leader) => {
        const res = await sendBroadcastEmail({
          to: leader.email,
          recipientName: leader.name,
          subject,
          message,
          attachments,
        });
        return { email: leader.email, res };
      })
    );
    for (const item of results) {
      if (item.res.sent) {
        sentCount += 1;
      } else {
        failures.push({
          email: item.email,
          reason: item.res.reason || "Delivery failed",
        });
      }
    }
  }

  await logAudit(
    auth.admin.email,
    "BROADCAST_MAIL_SENT",
    `subject="${subject.slice(0, 60)}" targeted=${targets.length} sent=${sentCount} failed=${failures.length} attachments=${attachments.length}`
  );

  return NextResponse.json({
    ok: sentCount > 0 || failures.length === 0,
    totalTargeted: targets.length,
    sentCount,
    failedCount: failures.length,
    failures,
  });
}
