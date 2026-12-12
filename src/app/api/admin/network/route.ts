import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";

export async function GET() {
  const auth = await requireAdmin("manage_network");
  if ("error" in auth) return auth.error;

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("leadership_nodes")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const nodes = (data || []).map((r) => ({
      ...r,
      items_json:
        typeof r.items_json === "string" ? r.items_json : JSON.stringify(r.items_json ?? []),
    }));
    return NextResponse.json({ nodes });
  }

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

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("leadership_nodes").insert({
      id,
      title: body.title.trim(),
      role_type: body.roleType.trim(),
      description: body.description.trim(),
      items_json: body.items || [],
      sort_order: 99,
      updated_at: now,
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    await logAudit(auth.admin.email, "NETWORK_CREATE", body.title);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO leadership_nodes (id, title, role_type, description, items_json, sort_order, updated_at)
     VALUES (?, ?, ?, ?, ?, 99, ?)`
  ).run(
    id,
    body.title.trim(),
    body.roleType.trim(),
    body.description.trim(),
    JSON.stringify(body.items || []),
    now
  );

  await logAudit(auth.admin.email, "NETWORK_CREATE", body.title);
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

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb
      .from("leadership_nodes")
      .select("*")
      .eq("id", body.id)
      .maybeSingle();
    if (!existing) {
      return NextResponse.json({ error: "Node not found." }, { status: 404 });
    }
    const { error } = await sb
      .from("leadership_nodes")
      .update({
        title: body.title?.trim() || existing.title,
        role_type: body.roleType?.trim() || existing.role_type,
        description: body.description?.trim() || existing.description,
        items_json: body.items ?? existing.items_json,
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    await logAudit(auth.admin.email, "NETWORK_UPDATE", body.id);
    return NextResponse.json({ ok: true });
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

  await logAudit(auth.admin.email, "NETWORK_UPDATE", body.id);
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

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    await sb.from("leadership_nodes").delete().eq("id", id);
    await logAudit(auth.admin.email, "NETWORK_DELETE", id);
    return NextResponse.json({ ok: true });
  }

  const db = getDb();
  db.prepare("DELETE FROM leadership_nodes WHERE id = ?").run(id);
  await logAudit(auth.admin.email, "NETWORK_DELETE", id);
  return NextResponse.json({ ok: true });
}
