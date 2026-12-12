import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";

export async function GET() {
  const auth = await requireAdmin("manage_settings");
  if ("error" in auth) return auth.error;

  const db = getDb();
  const rows = db.prepare("SELECT key, value, updated_at FROM site_settings").all() as Array<{
    key: string;
    value: string;
    updated_at: string;
  }>;
  const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin("manage_settings");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as Record<string, string>;
  const allowedKeys = [
    "eoi_enabled",
    "verified_email",
    "verified_phone",
    "verified_whatsapp",
    "retention_days",
  ];

  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(
    `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  );

  for (const key of allowedKeys) {
    if (typeof body[key] === "string") {
      stmt.run(key, body[key].trim(), now);
    }
  }

  logAudit(auth.admin.email, "SETTINGS_UPDATE", "Updated site settings");
  return NextResponse.json({ ok: true });
}
