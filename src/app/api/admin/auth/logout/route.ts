import { NextResponse } from "next/server";
import { getCurrentAdmin, SESSION_COOKIE_NAME } from "@/lib/auth";
import { logAudit } from "@/lib/db";

export async function POST() {
  const admin = await getCurrentAdmin();
  if (admin) {
    logAudit(admin.email, "LOGOUT", "Admin session ended");
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
