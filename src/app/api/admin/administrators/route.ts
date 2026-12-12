import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { hashPassword, requireAdmin, type AdminRole } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";

const VALID_ROLES: AdminRole[] = ["owner", "content_admin", "submission_admin"];

export async function GET() {
  const auth = await requireAdmin("manage_admins");
  if ("error" in auth) return auth.error;

  const db = getDb();
  const admins = db
    .prepare(
      "SELECT id, email, name, role, is_active, created_at, last_login_at FROM admins ORDER BY created_at ASC"
    )
    .all();
  return NextResponse.json({ admins });
}

export async function POST(request: Request) {
  const auth = await requireAdmin("manage_admins");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    email?: string;
    name?: string;
    password?: string;
    role?: AdminRole;
  };

  const email = body.email?.trim().toLowerCase();
  if (!email || !body.name || !body.password || body.password.length < 10) {
    return NextResponse.json(
      { error: "Email, name, and password (min 10 chars) are required." },
      { status: 400 }
    );
  }

  const role = VALID_ROLES.includes(body.role as AdminRole)
    ? (body.role as AdminRole)
    : "content_admin";

  const db = getDb();
  const exists = db.prepare("SELECT id FROM admins WHERE email = ?").get(email);
  if (exists) {
    return NextResponse.json(
      { error: "An administrator with that email already exists." },
      { status: 409 }
    );
  }

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO admins (id, email, name, password_hash, role, is_active, created_at)
     VALUES (?, ?, ?, ?, ?, 1, ?)`
  ).run(
    id,
    email,
    body.name.trim(),
    hashPassword(body.password),
    role,
    new Date().toISOString()
  );

  logAudit(auth.admin.email, "ADMIN_CREATE", `${email} (${role})`);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin("manage_admins");
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as {
    id?: string;
    role?: AdminRole;
    isActive?: boolean;
  };

  if (!body.id) {
    return NextResponse.json({ error: "Admin id is required." }, { status: 400 });
  }

  if (body.id === auth.admin.id && body.isActive === false) {
    return NextResponse.json(
      { error: "You cannot deactivate your own active owner session." },
      { status: 400 }
    );
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id, email, role, is_active FROM admins WHERE id = ?")
    .get(body.id) as
    | { id: string; email: string; role: AdminRole; is_active: number }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Administrator not found." }, { status: 404 });
  }

  const nextRole =
    body.role && VALID_ROLES.includes(body.role) ? body.role : existing.role;
  const nextActive =
    typeof body.isActive === "boolean" ? (body.isActive ? 1 : 0) : existing.is_active;

  db.prepare("UPDATE admins SET role = ?, is_active = ? WHERE id = ?").run(
    nextRole,
    nextActive,
    body.id
  );

  logAudit(auth.admin.email, "ADMIN_UPDATE", `${existing.email} (${nextRole}, active=${nextActive})`);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin("manage_admins");
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Admin id is required." }, { status: 400 });
  }
  if (id === auth.admin.id) {
    return NextResponse.json(
      { error: "Cannot delete your own active owner account." },
      { status: 400 }
    );
  }

  const db = getDb();
  db.prepare("DELETE FROM admins WHERE id = ?").run(id);
  logAudit(auth.admin.email, "ADMIN_DELETE", id);
  return NextResponse.json({ ok: true });
}
