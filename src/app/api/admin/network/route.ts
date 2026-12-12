import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";

export async function GET() {
  const auth = await requireAdmin("manage_network");
  if ("error" in auth) return auth.error;

  const db = getDb();
  const nodes = db
    .prepare("SELECT * FROM leadership_nodes ORDER BY sort_order ASC")
    .all();
  return NextResponse.json({ nodes });
}

export async function POST(request: Request) {
  const auth = await requireAdmin("manage_network");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    title?: string;
    roleType?: string;
    description?: string;
    items?: string[];
  };

  if (!body.title || !body.roleType || !body.description) {
    return NextResponse.json(
      { error: "Title, roleType, and description are required." },
      { status: 400 }
    );
  }

  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO leadership_nodes (id, title, role_type, description, items_json, sort_order, updated_at)
     VALUES (?, ?, ?, ?, ?, 99, ?)`
  ).run(
    id,
    body.title.trim(),
    body.roleType.trim(),
    body.description.trim(),
    JSON.stringify(body.items || []),
    new Date().toISOString()
  );

  logAudit(auth.admin.email, "NETWORK_CREATE", body.title);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin("manage_network");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    id?: string;
    title?: string;
    roleType?: string;
    description?: string;
    items?: string[];
  };

  if (!body.id) {
    return NextResponse.json({ error: "Node id is required." }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM leadership_nodes WHERE id = ?")
    .get(body.id) as
    | { title: string; role_type: string; description: string; items_json: string }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Node not found." }, { status: 404 });
  }

  db.prepare(
    `UPDATE leadership_nodes SET title = ?, role_type = ?, description = ?, items_json = ?, updated_at = ? WHERE id = ?`
  ).run(
    body.title?.trim() || existing.title,
    body.roleType?.trim() || existing.role_type,
    body.description?.trim() || existing.description,
    body.items ? JSON.stringify(body.items) : existing.items_json,
    new Date().toISOString(),
    body.id
  );

  logAudit(auth.admin.email, "NETWORK_UPDATE", body.id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin("manage_network");
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Node id is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM leadership_nodes WHERE id = ?").run(id);
  logAudit(auth.admin.email, "NETWORK_DELETE", id);
  return NextResponse.json({ ok: true });
}
