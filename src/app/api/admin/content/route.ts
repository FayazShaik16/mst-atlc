import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";

export async function GET() {
  const auth = await requireAdmin("manage_content");
  if ("error" in auth) return auth.error;

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("site_sections")
      .select("*")
      .order("id", { ascending: true });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const sections = (data || []).map((r) => ({
      ...r,
      draft_json:
        typeof r.draft_json === "string" ? r.draft_json : JSON.stringify(r.draft_json ?? {}),
      published_json:
        r.published_json == null
          ? null
          : typeof r.published_json === "string"
          ? r.published_json
          : JSON.stringify(r.published_json),
    }));
    return NextResponse.json({ sections });
  }

  const db = getDb();
  const rows = db.prepare("SELECT * FROM site_sections ORDER BY id ASC").all();
  return NextResponse.json({ sections: rows });
}

export async function POST(request: Request) {
  const auth = await requireAdmin("manage_content");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    id?: string;
    title?: string;
    draftData?: Record<string, unknown>;
  };
  const id = body.id?.trim().toLowerCase().replace(/[^a-z0-9-_]/g, "");
  if (!id || !body.title || !body.draftData) {
    return NextResponse.json({ error: "id, title, and draftData are required." }, { status: 400 });
  }

  const now = new Date().toISOString();

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("site_sections").insert({
      id,
      title: body.title.trim(),
      draft_json: body.draftData,
      published_json: null,
      status: "draft",
      is_visible: true,
      updated_at: now,
      updated_by: auth.admin.email,
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    await logAudit(auth.admin.email, "CONTENT_CREATE", id);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO site_sections (id, title, draft_json, published_json, status, is_visible, updated_at, updated_by)
     VALUES (?, ?, ?, NULL, 'draft', 1, ?, ?)`
  ).run(id, body.title.trim(), JSON.stringify(body.draftData), now, auth.admin.email);

  await logAudit(auth.admin.email, "CONTENT_CREATE", id);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin("manage_content");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    id?: string;
    title?: string;
    draftData?: Record<string, unknown>;
    action?: "save_draft" | "publish" | "unpublish" | "toggle_visibility";
    isVisible?: boolean;
  };

  if (!body.id) {
    return NextResponse.json({ error: "Section id is required." }, { status: 400 });
  }

  const now = new Date().toISOString();

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb
      .from("site_sections")
      .select("*")
      .eq("id", body.id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Section not found." }, { status: 404 });
    }

    const nextTitle = body.title?.trim() || String(existing.title);
    const nextDraft = body.draftData ?? existing.draft_json;

    if (body.action === "publish") {
      const pubAuth = await requireAdmin("publish_content");
      if ("error" in pubAuth) return pubAuth.error;
      await sb
        .from("site_sections")
        .update({
          title: nextTitle,
          draft_json: nextDraft,
          published_json: nextDraft,
          status: "published",
          updated_at: now,
          updated_by: auth.admin.email,
        })
        .eq("id", body.id);
      await logAudit(auth.admin.email, "CONTENT_PUBLISH", body.id);
    } else if (body.action === "unpublish") {
      const pubAuth = await requireAdmin("publish_content");
      if ("error" in pubAuth) return pubAuth.error;
      await sb
        .from("site_sections")
        .update({
          status: "unpublished",
          is_visible: false,
          updated_at: now,
          updated_by: auth.admin.email,
        })
        .eq("id", body.id);
      await logAudit(auth.admin.email, "CONTENT_UNPUBLISH", body.id);
    } else if (body.action === "toggle_visibility") {
      const vis = Boolean(body.isVisible);
      await sb
        .from("site_sections")
        .update({
          is_visible: vis,
          updated_at: now,
          updated_by: auth.admin.email,
        })
        .eq("id", body.id);
      await logAudit(auth.admin.email, "CONTENT_VISIBILITY", `${body.id}:${vis ? 1 : 0}`);
    } else {
      await sb
        .from("site_sections")
        .update({
          title: nextTitle,
          draft_json: nextDraft,
          status: existing.status === "published" ? "published" : "draft",
          updated_at: now,
          updated_by: auth.admin.email,
        })
        .eq("id", body.id);
      await logAudit(auth.admin.email, "CONTENT_SAVE_DRAFT", body.id);
    }

    return NextResponse.json({ ok: true });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM site_sections WHERE id = ?")
    .get(body.id) as
    | {
        id: string;
        title: string;
        draft_json: string;
        published_json: string | null;
        status: string;
        is_visible: number;
      }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Section not found." }, { status: 404 });
  }

  const nextTitle = body.title?.trim() || existing.title;
  const nextDraft = body.draftData ? JSON.stringify(body.draftData) : existing.draft_json;

  if (body.action === "publish") {
    const pubAuth = await requireAdmin("publish_content");
    if ("error" in pubAuth) return pubAuth.error;

    db.prepare(
      `UPDATE site_sections
       SET title = ?, draft_json = ?, published_json = ?, status = 'published', updated_at = ?, updated_by = ?
       WHERE id = ?`
    ).run(nextTitle, nextDraft, nextDraft, now, auth.admin.email, body.id);
    await logAudit(auth.admin.email, "CONTENT_PUBLISH", body.id);
  } else if (body.action === "unpublish") {
    const pubAuth = await requireAdmin("publish_content");
    if ("error" in pubAuth) return pubAuth.error;

    db.prepare(
      `UPDATE site_sections
       SET status = 'unpublished', is_visible = 0, updated_at = ?, updated_by = ?
       WHERE id = ?`
    ).run(now, auth.admin.email, body.id);
    await logAudit(auth.admin.email, "CONTENT_UNPUBLISH", body.id);
  } else if (body.action === "toggle_visibility") {
    const vis = body.isVisible ? 1 : 0;
    db.prepare(
      `UPDATE site_sections SET is_visible = ?, updated_at = ?, updated_by = ? WHERE id = ?`
    ).run(vis, now, auth.admin.email, body.id);
    await logAudit(auth.admin.email, "CONTENT_VISIBILITY", `${body.id}:${vis}`);
  } else {
    db.prepare(
      `UPDATE site_sections
       SET title = ?, draft_json = ?, status = CASE WHEN status = 'published' THEN 'published' ELSE 'draft' END, updated_at = ?, updated_by = ?
       WHERE id = ?`
    ).run(nextTitle, nextDraft, now, auth.admin.email, body.id);
    await logAudit(auth.admin.email, "CONTENT_SAVE_DRAFT", body.id);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin("publish_content");
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Section id is required." }, { status: 400 });
  }

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    await sb.from("site_sections").delete().eq("id", id);
    await logAudit(auth.admin.email, "CONTENT_DELETE", id);
    return NextResponse.json({ ok: true });
  }

  const db = getDb();
  db.prepare("DELETE FROM site_sections WHERE id = ?").run(id);
  await logAudit(auth.admin.email, "CONTENT_DELETE", id);
  return NextResponse.json({ ok: true });
}
