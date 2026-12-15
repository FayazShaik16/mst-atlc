import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";
import { formatApplicationId, sendRejectionEmail } from "@/lib/mailer";

export async function POST(request: Request) {
  const auth = await requireAdmin("manage_submissions");
  if ("error" in auth) return auth.error;

  let body: {
    submissionId?: string;
    coordinatorPosition?: string;
    villageName?: string;
    rejectionReason?: string;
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

  const rejectionReason =
    (body.rejectionReason || "").trim() ||
    "Current regional leadership positions are filled or aligned with immediate organizational priorities.";
  const now = new Date().toISOString();
  const applicationId = formatApplicationId(submissionId);

  if (isSupabaseEnabled()) {
    const supabase = getSupabaseAdmin();
    const { data: sub, error: subErr } = await supabase
      .from("interest_submissions")
      .select("id, full_name, email, city, state, district, mandal, admin_notes")
      .eq("id", submissionId)
      .single();

    if (subErr || !sub) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      );
    }

    const noteLine = `[Application ${applicationId} Marked Not Approved by ${auth.admin.email} on ${now}. Reason: ${rejectionReason}]`;
    const nextNotes = sub.admin_notes
      ? `${sub.admin_notes}\n${noteLine}`
      : noteLine;

    const { error: updErr } = await supabase
      .from("interest_submissions")
      .update({
        status: "Closed",
        admin_notes: nextNotes,
        updated_at: now,
      })
      .eq("id", submissionId);

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 500 });
    }

    const coordinatorPosition =
      (body.coordinatorPosition || "").trim() || "Mandal Coordinator";
    const villageName =
      (body.villageName || "").trim() ||
      (sub.city && sub.city !== sub.mandal ? sub.city : "");

    const mailResult = await sendRejectionEmail({
      to: sub.email,
      applicantName: sub.full_name,
      coordinatorPosition,
      applicationId,
      stateName: sub.state || "",
      districtName: sub.district || "",
      mandalName: sub.mandal || "",
      villageName,
      rejectionReason,
    });

    await logAudit(
      auth.admin.email,
      mailResult.sent
        ? "LEADER_REJECTION_EMAIL_SENT"
        : "LEADER_REJECTION_EMAIL_SKIPPED",
      `${applicationId} (${sub.email || "no-email"}: ${mailResult.provider || mailResult.reason || "ok"})`
    );

    return NextResponse.json({
      ok: true,
      applicationId,
      emailSent: mailResult.sent,
      emailTo: sub.email || "",
      emailReason: mailResult.reason || "",
    });
  }

  const db = getDb();
  const sub = db
    .prepare(
      "SELECT id, full_name, email, city, state, district, mandal, admin_notes FROM interest_submissions WHERE id = ?"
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
        admin_notes: string;
      }
    | undefined;

  if (!sub) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  const noteLine = `[Application ${applicationId} Marked Not Approved by ${auth.admin.email} on ${now}. Reason: ${rejectionReason}]`;
  const nextNotes = sub.admin_notes
    ? `${sub.admin_notes}\n${noteLine}`
    : noteLine;

  db.prepare(
    `UPDATE interest_submissions SET status = 'Closed', admin_notes = ?, updated_at = ? WHERE id = ?`
  ).run(nextNotes, now, submissionId);

  const coordinatorPosition =
    (body.coordinatorPosition || "").trim() || "Mandal Coordinator";
  const villageName =
    (body.villageName || "").trim() ||
    (sub.city && sub.city !== sub.mandal ? sub.city : "");

  const mailResult = await sendRejectionEmail({
    to: sub.email,
    applicantName: sub.full_name,
    coordinatorPosition,
    applicationId,
    stateName: sub.state || "",
    districtName: sub.district || "",
    mandalName: sub.mandal || "",
    villageName,
    rejectionReason,
  });

  await logAudit(
    auth.admin.email,
    mailResult.sent
      ? "LEADER_REJECTION_EMAIL_SENT"
      : "LEADER_REJECTION_EMAIL_SKIPPED",
    `${applicationId} (${sub.email || "no-email"}: ${mailResult.provider || mailResult.reason || "ok"})`
  );

  return NextResponse.json({
    ok: true,
    applicationId,
    emailSent: mailResult.sent,
    emailTo: sub.email || "",
    emailReason: mailResult.reason || "",
  });
}
