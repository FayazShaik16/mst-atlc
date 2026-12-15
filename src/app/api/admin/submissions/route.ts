import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";

const ALLOWED_STATUSES = ["New", "Under Review", "Contacted", "Closed"] as const;

export async function GET(request: Request) {
  const auth = await requireAdmin("manage_submissions");
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().toLowerCase() || "";
  const status = searchParams.get("status")?.trim() || "";
  const state = searchParams.get("state")?.trim() || "";
  const district = searchParams.get("district")?.trim() || "";
  const exportCsv = searchParams.get("export") === "csv";

  let rows: Array<Record<string, unknown>> = [];

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    let query = sb
      .from("interest_submissions")
      .select("*")
      .order("created_at", { ascending: false });
    if (status && status !== "All") query = query.eq("status", status);
    if (state && state !== "All") query = query.eq("state", state);
    if (district && district !== "All") query = query.eq("district", district);
    const { data } = await query;
    rows = ((data || []) as Array<Record<string, unknown>>).filter((r) => {
      if (!q) return true;
      return [r.full_name, r.city, r.district, r.mandal, r.phone, r.email].some(
        (v) => String(v || "").toLowerCase().includes(q)
      );
    });
  } else {
    const db = getDb();
    let sql = "SELECT * FROM interest_submissions WHERE 1=1";
    const params: string[] = [];

    if (q) {
      sql +=
        " AND (LOWER(full_name) LIKE ? OR LOWER(city) LIKE ? OR LOWER(district) LIKE ? OR LOWER(mandal) LIKE ? OR LOWER(phone) LIKE ? OR LOWER(email) LIKE ?)";
      const pattern = `%${q}%`;
      params.push(pattern, pattern, pattern, pattern, pattern, pattern);
    }
    if (status && status !== "All") {
      sql += " AND status = ?";
      params.push(status);
    }
    if (state && state !== "All") {
      sql += " AND state = ?";
      params.push(state);
    }
    if (district && district !== "All") {
      sql += " AND district = ?";
      params.push(district);
    }
    sql += " ORDER BY created_at DESC";

    rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  }

  if (exportCsv) {
    const exportAuth = await requireAdmin("export_submissions");
    if ("error" in exportAuth) return exportAuth.error;

    const header = [
      "ID",
      "Full Name",
      "Phone",
      "Email",
      "Mandal",
      "District",
      "State",
      "APTLC Rank",
      "Status",
      "Consent Timestamp",
      "Created At",
    ].join(",");

    const escapeCsv = (val: unknown) =>
      `"${String(val ?? "").replace(/"/g, '""')}"`;

    const lines = rows.map((r) =>
      [
        r.id,
        r.full_name,
        r.phone,
        r.email,
        r.mandal || r.city,
        r.district,
        r.state,
        r.mst_rank,
        r.status,
        r.consent_timestamp,
        r.created_at,
      ]
        .map(escapeCsv)
        .join(",")
    );

    if (!isSupabaseEnabled()) {
      logAudit(auth.admin.email, "SUBMISSIONS_EXPORT", `Exported ${rows.length} rows`);
    }
    return new Response([header, ...lines].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="mst-atlc-submissions.csv"',
      },
    });
  }

  return NextResponse.json({ submissions: rows });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin("manage_submissions");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    id?: string;
    status?: string;
    adminNotes?: string;
  };

  if (!body.id) {
    return NextResponse.json({ error: "Submission id is required." }, { status: 400 });
  }

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb
      .from("interest_submissions")
      .select("id, status, admin_notes")
      .eq("id", body.id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Submission not found." }, { status: 404 });
    }

    const nextStatus =
      body.status && ALLOWED_STATUSES.includes(body.status as (typeof ALLOWED_STATUSES)[number])
        ? body.status
        : String(existing.status);
    const nextNotes =
      typeof body.adminNotes === "string"
        ? body.adminNotes
        : String(existing.admin_notes || "");

    await sb
      .from("interest_submissions")
      .update({
        status: nextStatus,
        admin_notes: nextNotes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.id);

    return NextResponse.json({ ok: true });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id, status, admin_notes FROM interest_submissions WHERE id = ?")
    .get(body.id) as { id: string; status: string; admin_notes: string } | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  }

  const nextStatus =
    body.status && ALLOWED_STATUSES.includes(body.status as (typeof ALLOWED_STATUSES)[number])
      ? body.status
      : existing.status;
  const nextNotes =
    typeof body.adminNotes === "string" ? body.adminNotes : existing.admin_notes;

  db.prepare(
    `UPDATE interest_submissions SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?`
  ).run(nextStatus, nextNotes, new Date().toISOString(), body.id);

  logAudit(auth.admin.email, "SUBMISSION_UPDATE", `${body.id} -> ${nextStatus}`);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin("manage_submissions");
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Submission id is required." }, { status: 400 });
  }

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    await sb.from("interest_submissions").delete().eq("id", id);
    return NextResponse.json({ ok: true });
  }

  const db = getDb();
  db.prepare("DELETE FROM interest_submissions WHERE id = ?").run(id);
  logAudit(auth.admin.email, "SUBMISSION_DELETE", id);
  return NextResponse.json({ ok: true });
}
