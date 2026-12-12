import { NextResponse } from "next/server";
import { requireAdmin, hasPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getSupabaseAdmin, isSupabaseEnabled } from "@/lib/supabase";

export async function GET() {
  const auth = await requireAdmin("view_dashboard");
  if ("error" in auth) return auth.error;

  const canViewSubmissions = hasPermission(auth.admin.role, "manage_submissions");

  if (isSupabaseEnabled()) {
    const sb = getSupabaseAdmin();
    const [subsRes, secRes, retRes, logsRes] = await Promise.all([
      canViewSubmissions
        ? sb.from("interest_submissions").select("status")
        : Promise.resolve({ data: null }),
      sb.from("site_sections").select("status,is_visible"),
      sb.from("retreat_items").select("status"),
      sb
        .from("audit_logs")
        .select("id,actor_email,action,target,created_at")
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

    const subs = (subsRes.data || []) as Array<{ status: string }>;
    const secs = (secRes.data || []) as Array<{ status: string; is_visible: boolean }>;
    const rets = (retRes.data || []) as Array<{ status: string }>;

    return NextResponse.json({
      submissions: canViewSubmissions
        ? {
            total: subs.length,
            newCount: subs.filter((s) => s.status === "New").length,
            pendingFollowup: subs.filter(
              (s) => s.status === "New" || s.status === "Under Review"
            ).length,
          }
        : null,
      content: {
        total: secs.length,
        publishedCount: secs.filter((s) => s.status === "published" && s.is_visible).length,
        draftCount: secs.filter((s) => s.status === "draft").length,
      },
      retreat: {
        confirmedCount: rets.filter((r) => r.status === "confirmed").length,
        pendingCount: rets.filter((r) => r.status === "pending").length,
      },
      recentActivity: logsRes.data || [],
    });
  }

  const db = getDb();

  const submissionStats = canViewSubmissions
    ? (db
        .prepare(
          `SELECT
            COUNT(*) as total,
            SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as newCount,
            SUM(CASE WHEN status IN ('New', 'Under Review') THEN 1 ELSE 0 END) as pendingFollowup
           FROM interest_submissions`
        )
        .get() as { total: number; newCount: number | null; pendingFollowup: number | null })
    : null;

  const contentStats = db
    .prepare(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'published' AND is_visible = 1 THEN 1 ELSE 0 END) as publishedCount,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draftCount
       FROM site_sections`
    )
    .get() as { total: number; publishedCount: number | null; draftCount: number | null };

  const retreatStats = db
    .prepare(
      `SELECT
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmedCount,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pendingCount
       FROM retreat_items`
    )
    .get() as { confirmedCount: number | null; pendingCount: number | null };

  const recentActivity = db
    .prepare(
      `SELECT id, actor_email, action, target, created_at
       FROM audit_logs
       ORDER BY created_at DESC
       LIMIT 10`
    )
    .all();

  return NextResponse.json({
    submissions: submissionStats
      ? {
          total: submissionStats.total,
          newCount: submissionStats.newCount ?? 0,
          pendingFollowup: submissionStats.pendingFollowup ?? 0,
        }
      : null,
    content: {
      total: contentStats.total,
      publishedCount: contentStats.publishedCount ?? 0,
      draftCount: contentStats.draftCount ?? 0,
    },
    retreat: {
      confirmedCount: retreatStats.confirmedCount ?? 0,
      pendingCount: retreatStats.pendingCount ?? 0,
    },
    recentActivity,
  });
}
