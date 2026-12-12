import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action: "request" | "confirm";
      email?: string;
      token?: string;
      newPassword?: string;
    };

    const db = getDb();
    const now = new Date();

    if (body.action === "request") {
      const email = body.email?.trim().toLowerCase();
      if (!email) {
        return NextResponse.json({ error: "Email is required." }, { status: 400 });
      }

      const admin = db
        .prepare("SELECT id, email, is_active FROM admins WHERE email = ?")
        .get(email) as { id: string; email: string; is_active: number } | undefined;

      if (admin && admin.is_active === 1) {
        const rawToken = crypto.randomBytes(24).toString("hex");
        const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
        const expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString();

        db.prepare(
          `INSERT INTO password_reset_tokens (id, admin_id, token_hash, expires_at)
           VALUES (?, ?, ?, ?)`
        ).run(crypto.randomUUID(), admin.id, tokenHash, expiresAt);

        logAudit(admin.email, "PASSWORD_RESET_REQUEST", "Reset token generated");

        if (process.env.SMTP_WEBHOOK_URL) {
          await fetch(process.env.SMTP_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              to: admin.email,
              subject: "MST-ATLC Admin Password Reset",
              resetToken: rawToken,
              expiresAt,
            }),
          }).catch(() => null);
        } else if (process.env.NODE_ENV !== "production") {
          console.info(`[DEV PASSWORD RESET] Email: ${admin.email} Token: ${rawToken}`);
        }
      }

      // Generic response prevents email enumeration
      return NextResponse.json({
        message:
          "If an active administrator account exists for that email, a reset instruction has been dispatched.",
      });
    }

    if (body.action === "confirm") {
      const rawToken = body.token?.trim();
      const newPassword = body.newPassword;
      if (!rawToken || !newPassword || newPassword.length < 10) {
        return NextResponse.json(
          { error: "Valid token and password (minimum 10 characters) are required." },
          { status: 400 }
        );
      }

      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const record = db
        .prepare(
          `SELECT prt.id, prt.admin_id, prt.expires_at, prt.used_at, a.email
           FROM password_reset_tokens prt
           JOIN admins a ON a.id = prt.admin_id
           WHERE prt.token_hash = ?`
        )
        .get(tokenHash) as
        | {
            id: string;
            admin_id: string;
            expires_at: string;
            used_at: string | null;
            email: string;
          }
        | undefined;

      if (!record || record.used_at || new Date(record.expires_at) < now) {
        return NextResponse.json(
          { error: "Invalid or expired reset token." },
          { status: 400 }
        );
      }

      db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(
        hashPassword(newPassword),
        record.admin_id
      );
      db.prepare("UPDATE password_reset_tokens SET used_at = ? WHERE id = ?").run(
        now.toISOString(),
        record.id
      );
      logAudit(record.email, "PASSWORD_RESET_COMPLETE", "Password updated");

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Password reset error." }, { status: 500 });
  }
}
