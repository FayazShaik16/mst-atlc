import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";

const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

export async function GET() {
  const auth = await requireAdmin("manage_media");
  if ("error" in auth) return auth.error;

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ assets: data || [] });
  }

  const db = getDb();
  const assets = db
    .prepare("SELECT * FROM media_assets ORDER BY created_at DESC")
    .all();
  return NextResponse.json({ assets });
}

export async function POST(request: Request) {
  const auth = await requireAdmin("manage_media");
  if ("error" in auth) return auth.error;

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const title = String(formData.get("title") || "").trim();
    const altText = String(formData.get("altText") || "").trim();
    const category = String(formData.get("category") || "gallery");
    const hasPermission = formData.get("hasPermission") === "true";

    if (!file || !title || !altText) {
      return NextResponse.json(
        { error: "File, title, and accessible alt text are required." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported image format. Allowed: PNG, JPG, WebP, SVG." },
        { status: 400 }
      );
    }

    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size exceeds 4MB limit." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const buffer = Buffer.from(await file.arrayBuffer());
    if (ext === "svg") {
      const svgText = buffer.toString("utf8");
      if (/<script|on\w+\s*=|javascript:/i.test(svgText)) {
        return NextResponse.json(
          { error: "SVG rejected: active scripts or event handlers are not allowed." },
          { status: 400 }
        );
      }
    }

    const validCat = ["logo", "gallery", "banner"].includes(category)
      ? category
      : "gallery";
    const now = new Date().toISOString();

    if (isSupabaseEnabled()) {
      const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
      const sb = getSupabaseAdmin();
      const { error } = await sb.from("media_assets").insert({
        id,
        title,
        alt_text: altText,
        category: validCat,
        file_url: dataUrl,
        has_permission: hasPermission,
        status: "draft",
        uploaded_by: auth.admin.email,
        created_at: now,
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      await logAudit(auth.admin.email, "MEDIA_UPLOAD", `${title} (${validCat})`);
      return NextResponse.json({ ok: true, id, fileUrl: dataUrl }, { status: 201 });
    }

    const filename = `${id}.${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, filename), buffer);

    const db = getDb();
    db.prepare(
      `INSERT INTO media_assets (id, title, alt_text, category, file_url, has_permission, status, uploaded_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'draft', ?, ?)`
    ).run(
      id,
      title,
      altText,
      validCat,
      `/uploads/${filename}`,
      hasPermission ? 1 : 0,
      auth.admin.email,
      now
    );

    await logAudit(auth.admin.email, "MEDIA_UPLOAD", `${title} (${validCat})`);
    return NextResponse.json({ ok: true, id, fileUrl: `/uploads/${filename}` }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin("manage_media");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    id?: string;
    altText?: string;
    hasPermission?: boolean;
    status?: "draft" | "published";
  };

  if (!body.id) {
    return NextResponse.json({ error: "Asset id is required." }, { status: 400 });
  }

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb
      .from("media_assets")
      .select("alt_text, has_permission, status")
      .eq("id", body.id)
      .maybeSingle();
    if (!existing) {
      return NextResponse.json({ error: "Asset not found." }, { status: 404 });
    }
    const nextPerm =
      typeof body.hasPermission === "boolean"
        ? body.hasPermission
        : Boolean(existing.has_permission);

    if (body.status === "published" && !nextPerm) {
      return NextResponse.json(
        { error: "Cannot publish media without confirmed usage permission." },
        { status: 400 }
      );
    }

    const { error } = await sb
      .from("media_assets")
      .update({
        alt_text: body.altText?.trim() || existing.alt_text,
        has_permission: nextPerm,
        status: body.status || existing.status,
      })
      .eq("id", body.id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    await logAudit(auth.admin.email, "MEDIA_UPDATE", `${body.id} -> ${body.status || existing.status}`);
    return NextResponse.json({ ok: true });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM media_assets WHERE id = ?")
    .get(body.id) as
    | { alt_text: string; has_permission: number; status: string }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  }

  const nextPerm =
    typeof body.hasPermission === "boolean"
      ? body.hasPermission
        ? 1
        : 0
      : existing.has_permission;

  if (body.status === "published" && nextPerm !== 1) {
    return NextResponse.json(
      { error: "Cannot publish media without confirmed usage permission." },
      { status: 400 }
    );
  }

  db.prepare(
    `UPDATE media_assets SET alt_text = ?, has_permission = ?, status = ? WHERE id = ?`
  ).run(
    body.altText?.trim() || existing.alt_text,
    nextPerm,
    body.status || existing.status,
    body.id
  );

  await logAudit(auth.admin.email, "MEDIA_UPDATE", `${body.id} -> ${body.status || existing.status}`);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin("manage_media");
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Asset id is required." }, { status: 400 });
  }

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    await sb.from("media_assets").delete().eq("id", id);
    await logAudit(auth.admin.email, "MEDIA_DELETE", id);
    return NextResponse.json({ ok: true });
  }

  const db = getDb();
  const asset = db
    .prepare("SELECT file_url FROM media_assets WHERE id = ?")
    .get(id) as { file_url: string } | undefined;

  if (asset?.file_url?.startsWith("/uploads/")) {
    const filePath = path.join(process.cwd(), "public", asset.file_url);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  db.prepare("DELETE FROM media_assets WHERE id = ?").run(id);
  await logAudit(auth.admin.email, "MEDIA_DELETE", id);
  return NextResponse.json({ ok: true });
}
