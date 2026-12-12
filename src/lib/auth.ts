import crypto from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { getDb } from "./db";
import { getSupabaseAdmin, isSupabaseEnabled } from "./supabase";

export type AdminRole = "owner" | "content_admin" | "submission_admin";

export type AdminCapability =
  | "view_dashboard"
  | "manage_content"
  | "publish_content"
  | "manage_retreat"
  | "manage_submissions"
  | "export_submissions"
  | "manage_network"
  | "manage_regions"
  | "manage_media"
  | "manage_admins"
  | "manage_settings";

const ROLE_PERMISSIONS: Record<AdminRole, AdminCapability[]> = {
  owner: [
    "view_dashboard",
    "manage_content",
    "publish_content",
    "manage_retreat",
    "manage_submissions",
    "export_submissions",
    "manage_network",
    "manage_regions",
    "manage_media",
    "manage_admins",
    "manage_settings",
  ],
  content_admin: [
    "view_dashboard",
    "manage_content",
    "publish_content",
    "manage_retreat",
    "manage_network",
    "manage_regions",
    "manage_media",
  ],
  submission_admin: ["view_dashboard", "manage_submissions"],
};

export const SESSION_COOKIE_NAME = "mst_atlc_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

function getAuthSecret(): string {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    return process.env.AUTH_SECRET;
  }
  // Ephemeral fallback for local dev only when AUTH_SECRET is not set
  if (!(globalThis as Record<string, unknown>).__mstDevSecret) {
    (globalThis as Record<string, unknown>).__mstDevSecret = crypto
      .randomBytes(32)
      .toString("hex");
  }
  return (globalThis as Record<string, unknown>).__mstDevSecret as string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(hash, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export interface AdminSession {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

export function createSessionToken(admin: {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}): string {
  const payload: AdminSession = {
    ...admin,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): AdminSession | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSession;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function hasPermission(
  role: AdminRole,
  capability: AdminCapability
): boolean {
  return ROLE_PERMISSIONS[role]?.includes(capability) ?? false;
}

export async function getCurrentAdmin(): Promise<AdminSession | null> {
  await connection();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = verifySessionToken(token);
  if (!session) return null;

  // Verify admin is still active in DB
  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const { data: row } = await sb
      .from("admins")
      .select("id, email, name, role, is_active")
      .eq("id", session.id)
      .maybeSingle();

    if (!row || !row.is_active) return null;
    return {
      id: String(row.id),
      email: String(row.email),
      name: String(row.name),
      role: row.role as AdminRole,
      exp: session.exp,
    };
  }

  const db = getDb();
  const row = db
    .prepare("SELECT id, email, name, role, is_active FROM admins WHERE id = ?")
    .get(session.id) as
    | { id: string; email: string; name: string; role: AdminRole; is_active: number }
    | undefined;

  if (!row || row.is_active !== 1) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    exp: session.exp,
  };
}

export async function requireAdmin(
  capability?: AdminCapability
): Promise<{ admin: AdminSession } | { error: Response }> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      error: Response.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (capability && !hasPermission(admin.role, capability)) {
    return {
      error: Response.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { admin };
}
