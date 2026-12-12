import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";

export async function GET() {
  const auth = await requireAdmin("manage_content");
  if ("error" in auth) return auth.error;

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

  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO site_sections (id, title, draft_json, published_json, status, is_visible, updated_at, updated_by)
     VALUES (?, ?, ?, NULL, 'draft', 1, ?, ?)`
  ).run(id, body.title.trim(), JSON.stringify(body.draftData), now, auth.admin.email);

  logAudit(auth.admin.email, "CONTENT_CREATE", id);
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

  const now = new Date().toISOString();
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
    logAudit(auth.admin.email, "CONTENT_PUBLISH", body.id);
  } else if (body.action === "unpublish") {
    const pubAuth = await requireAdmin("publish_content");
    if ("error" in pubAuth) return pubAuth.error;

    db.prepare(
      `UPDATE site_sections
       SET status = 'unpublished', is_visible = 0, updated_at = ?, updated_by = ?
       WHERE id = ?`
    ).run(now, auth.admin.email, body.id);
    logAudit(auth.admin.email, "CONTENT_UNPUBLISH", body.id);
  } else if (body.action === "toggle_visibility") {
    const vis = body.isVisible ? 1 : 0;
    db.prepare(
      `UPDATE site_sections SET is_visible = ?, updated_at = ?, updated_by = ? WHERE id = ?`
    ).run(vis, now, auth.admin.email, body.id);
    logAudit(auth.admin.email, "CONTENT_VISIBILITY", `${body.id}:${vis}`);
  } else {
    db.prepare(
      `UPDATE site_sections
       SET title = ?, draft_json = ?, status = CASE WHEN status = 'published' THEN 'published' ELSE 'draft' END, updated_at = ?, updated_by = ?
       WHERE id = ?`
    ).run(nextTitle, nextDraft, now, auth.admin.email, body.id);
    logAudit(auth.admin.email, "CONTENT_SAVE_DRAFT", body.id);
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

  const db = getDb();
  db.prepare("DELETE FROM site_sections WHERE id = ?").run(id);
  logAudit(auth.admin.email, "CONTENT_DELETE", id);
  return NextResponse.json({ ok: true });
}
