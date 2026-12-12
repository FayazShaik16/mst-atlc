import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getDb, logAudit } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifyPassword,
  type AdminRole,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (isSupabaseEnabled()) {
      const sb = getSupabaseAdmin();
      // Use a separate disposable client for signInWithPassword so the service_role singleton is never mutated
      const authClient = createClient(
        process.env.SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { persistSession: false, autoRefreshToken: false } }
      );

      // Authenticate directly against Supabase Auth (users created in Supabase Dashboard -> Authentication -> Users)
      const { data: authData, error: authErr } = await authClient.auth.signInWithPassword({
        email,
        password,
      });

      type SupabaseAdminRow = {
        id: string;
        email: string;
        name: string;
        password_hash?: string;
        role: AdminRole;
        is_active: boolean;
      };
      let admin: SupabaseAdminRow | null = null;

      const { data: dbAdmin } = await sb
        .from("admins")
        .select("id, email, name, password_hash, role, is_active")
        .eq("email", email)
        .maybeSingle();

      if (!authErr && authData?.user) {
        if (dbAdmin) {
          if (!dbAdmin.is_active) {
            return NextResponse.json(
              { error: "This administrator account is disabled." },
              { status: 403 }
            );
          }
          admin = dbAdmin as SupabaseAdminRow;
        } else {
          // If admins table has no rows yet, auto-register the first Supabase Auth user as Owner
          const { count } = await sb
            .from("admins")
            .select("id", { count: "exact", head: true });

          if ((count ?? 0) === 0) {
            const newAdmin: SupabaseAdminRow = {
              id: authData.user.id,
              email,
              name:
                (authData.user.user_metadata?.name as string) ||
                email.split("@")[0],
              password_hash: "supabase_auth",
              role: "owner",
              is_active: true,
            };
            const { error: insErr } = await sb.from("admins").insert(newAdmin);
            if (insErr) {
              return NextResponse.json(
                { error: `Admin table error: ${insErr.message}` },
                { status: 500 }
              );
            }
            admin = newAdmin;
          } else {
            return NextResponse.json(
              { error: "Account is not authorised in the MST-ATLC admin roster." },
              { status: 403 }
            );
          }
        }
      } else if (
        dbAdmin &&
        dbAdmin.is_active &&
        dbAdmin.password_hash !== "supabase_auth" &&
        verifyPassword(password, String(dbAdmin.password_hash))
      ) {
        admin = dbAdmin as SupabaseAdminRow;
      }

      if (!admin) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }

      const token = createSessionToken({
        id: String(admin.id),
        email: String(admin.email),
        name: String(admin.name),
        role: admin.role as AdminRole,
      });

      const now = new Date().toISOString();
      await sb.from("admins").update({ last_login_at: now }).eq("id", admin.id);
      await sb.from("audit_logs").insert({
        id: crypto.randomUUID(),
        actor_email: String(admin.email),
        action: "LOGIN",
        target: "Admin session started",
        created_at: now,
      });

      const response = NextResponse.json({
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
        },
      });
      response.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 8,
      });
      return response;
    }

    const db = getDb();
    const admin = db
      .prepare(
        "SELECT id, email, name, password_hash, role, is_active FROM admins WHERE email = ?"
      )
      .get(email) as
      | {
          id: string;
          email: string;
          name: string;
          password_hash: string;
          role: AdminRole;
          is_active: number;
        }
      | undefined;

    if (!admin || admin.is_active !== 1 || !verifyPassword(password, admin.password_hash)) {
      return NextResponse.json(
        { error: "Invalid credentials or inactive account." },
        { status: 401 }
      );
    }

    const token = createSessionToken({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });

    const now = new Date().toISOString();
    db.prepare("UPDATE admins SET last_login_at = ? WHERE id = ?").run(now, admin.id);
    logAudit(admin.email, "LOGIN", "Admin session started");

    const response = NextResponse.json({
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
