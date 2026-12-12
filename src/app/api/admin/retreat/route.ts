import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";

export async function GET() {
  const auth = await requireAdmin("manage_retreat");
  if ("error" in auth) return auth.error;

  const db = getDb();
  const items = db
    .prepare("SELECT * FROM retreat_items ORDER BY sort_order ASC, label ASC")
    .all();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await requireAdmin("manage_retreat");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    label?: string;
    value?: string;
    status?: "confirmed" | "pending";
  };

  if (!body.label || !body.value) {
    return NextResponse.json({ error: "Label and value are required." }, { status: 400 });
  }

  const status = body.status === "confirmed" ? "confirmed" : "pending";
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO retreat_items (id, label, value, status, sort_order, updated_at)
     VALUES (?, ?, ?, ?, 99, ?)`
  ).run(id, body.label.trim(), body.value.trim(), status, now);

  logAudit(auth.admin.email, "RETREAT_CREATE", `${body.label} (${status})`);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin("manage_retreat");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    id?: string;
    label?: string;
    value?: string;
    status?: "confirmed" | "pending";
  };

  if (!body.id) {
    return NextResponse.json({ error: "Item id is required." }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM retreat_items WHERE id = ?")
    .get(body.id) as { id: string; label: string; value: string; status: string } | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Retreat item not found." }, { status: 404 });
  }

  const nextStatus =
    body.status === "confirmed" || body.status === "pending"
      ? body.status
      : existing.status;

  db.prepare(
    `UPDATE retreat_items SET label = ?, value = ?, status = ?, updated_at = ? WHERE id = ?`
  ).run(
    body.label?.trim() || existing.label,
    body.value?.trim() || existing.value,
    nextStatus,
    new Date().toISOString(),
    body.id
  );

  logAudit(auth.admin.email, "RETREAT_UPDATE", `${body.id} -> ${nextStatus}`);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin("manage_retreat");
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Item id is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM retreat_items WHERE id = ?").run(id);
  logAudit(auth.admin.email, "RETREAT_DELETE", id);
  return NextResponse.json({ ok: true });
}
