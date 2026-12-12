import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";

export async function GET() {
  const auth = await requireAdmin("manage_regions");
  if ("error" in auth) return auth.error;

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("region_cities")
      .select("*")
      .order("state", { ascending: true })
      .order("name", { ascending: true });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ cities: data || [] });
  }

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
  const now = new Date().toISOString();

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("region_cities").insert({
      id,
      name: body.name.trim(),
      state: body.state,
      x: Number(body.x ?? 200),
      y: Number(body.y ?? 200),
      note: body.note.trim(),
      is_visible: true,
      updated_at: now,
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    await logAudit(auth.admin.email, "REGION_CREATE", body.name);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  }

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
    now
  );

  await logAudit(auth.admin.email, "REGION_CREATE", body.name);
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

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb
      .from("region_cities")
      .select("*")
      .eq("id", body.id)
      .maybeSingle();
    if (!existing) {
      return NextResponse.json({ error: "City not found." }, { status: 404 });
    }
    const nextVis =
      typeof body.isVisible === "boolean" ? body.isVisible : Boolean(existing.is_visible);
    const { error } = await sb
      .from("region_cities")
      .update({
        name: body.name?.trim() || existing.name,
        note: body.note?.trim() || existing.note,
        is_visible: nextVis,
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    await logAudit(auth.admin.email, "REGION_UPDATE", body.id);
    return NextResponse.json({ ok: true });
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

  await logAudit(auth.admin.email, "REGION_UPDATE", body.id);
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

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    await sb.from("region_cities").delete().eq("id", id);
    await logAudit(auth.admin.email, "REGION_DELETE", id);
    return NextResponse.json({ ok: true });
  }

  const db = getDb();
  db.prepare("DELETE FROM region_cities WHERE id = ?").run(id);
  await logAudit(auth.admin.email, "REGION_DELETE", id);
  return NextResponse.json({ ok: true });
}
