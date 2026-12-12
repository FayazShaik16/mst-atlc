import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";

export async function GET() {
  const auth = await requireAdmin("manage_regions");
  if ("error" in auth) return auth.error;

  const db = getDb();
  const cities = db
    .prepare("SELECT * FROM region_cities ORDER BY state ASC, name ASC")
    .all();
  return NextResponse.json({ cities });
}

export async function POST(request: Request) {
  const auth = await requireAdmin("manage_regions");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    name?: string;
    state?: "Andhra Pradesh" | "Telangana";
    x?: number;
    y?: number;
    note?: string;
  };

  if (!body.name || !body.state || !body.note) {
    return NextResponse.json(
      { error: "Name, state, and note are required." },
      { status: 400 }
    );
  }

  const id = body.name.trim().toLowerCase().replace(/[^a-z0-9]/g, "-");
  const db = getDb();
  db.prepare(
    `INSERT INTO region_cities (id, name, state, x, y, note, is_visible, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
  ).run(
    id,
    body.name.trim(),
    body.state,
    Number(body.x ?? 200),
    Number(body.y ?? 200),
    body.note.trim(),
    new Date().toISOString()
  );

  logAudit(auth.admin.email, "REGION_CREATE", body.name);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin("manage_regions");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    id?: string;
    name?: string;
    note?: string;
    isVisible?: boolean;
  };

  if (!body.id) {
    return NextResponse.json({ error: "City id is required." }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM region_cities WHERE id = ?")
    .get(body.id) as
    | { name: string; note: string; is_visible: number }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: "City not found." }, { status: 404 });
  }

  const nextVis =
    typeof body.isVisible === "boolean" ? (body.isVisible ? 1 : 0) : existing.is_visible;

  db.prepare(
    `UPDATE region_cities SET name = ?, note = ?, is_visible = ?, updated_at = ? WHERE id = ?`
  ).run(
    body.name?.trim() || existing.name,
    body.note?.trim() || existing.note,
    nextVis,
    new Date().toISOString(),
    body.id
  );

  logAudit(auth.admin.email, "REGION_UPDATE", body.id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin("manage_regions");
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "City id is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM region_cities WHERE id = ?").run(id);
  logAudit(auth.admin.email, "REGION_DELETE", id);
  return NextResponse.json({ ok: true });
}
