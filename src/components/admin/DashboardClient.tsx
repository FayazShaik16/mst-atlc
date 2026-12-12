"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { AdminRole } from "@/lib/auth";
import { useLang } from "@/lib/i18n";

interface DashboardData {
  submissions: { total: number; newCount: number; pendingFollowup: number } | null;
  content: { total: number; publishedCount: number; draftCount: number };
  retreat: { confirmedCount: number; pendingCount: number };
  recentActivity: Array<{
    id: string;
    actor_email: string;
    action: string;
    target: string;
    created_at: string;
  }>;
}

export function DashboardClient({ role }: { role: AdminRole }) {
  const { ta } = useLang();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load dashboard");
        return r.json();
      })
      .then((d: DashboardData) => setData(d))
      .catch(() => setError("Unable to load dashboard metrics."));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
        {error}
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-[#595959]">Loading live backend metrics...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111111]">
          {ta("adminDashHeading")}
        </h1>
        <p className="mt-1 text-sm text-[#595959]">
          {ta("adminDashSub")}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {data.submissions ? (
          <>
            <div className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4 sm:p-5">
              <p className="text-xs font-medium text-[#595959]">Total Submissions</p>
              <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#111111]">
                {data.submissions.total}
              </p>
              <p className="mt-1 text-xs text-[#0569A0]">
                {data.submissions.newCount} new
              </p>
            </div>
            <div className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4 sm:p-5">
              <p className="text-xs font-medium text-[#595959]">Pending Follow-ups</p>
              <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#111111]">
                {data.submissions.pendingFollowup}
              </p>
              <Link
                href="/admin/submissions"
                className="mt-1 inline-block text-xs font-medium text-[#0569A0] hover:underline"
              >
                Review queue →
              </Link>
            </div>
          </>
        ) : (
          <div className="col-span-2 rounded-2xl border border-[#111111]/8 bg-[#F1F3F5] p-4 sm:p-5">
            <p className="text-xs font-medium text-[#595959]">Submissions Access</p>
            <p className="mt-2 text-sm font-medium text-[#111111]">
              Restricted to Submission Administrators &amp; Owner
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#595959]">Website Sections</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#111111]">
            {data.content.publishedCount}/{data.content.total}
          </p>
          <p className="mt-1 text-xs text-[#595959]">
            {data.content.draftCount} draft(s)
          </p>
        </div>

        <div className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#595959]">Retreat Facts</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#111111]">
            {data.retreat.confirmedCount} Confirmed
          </p>
          <p className="mt-1 text-xs text-[#595959]">
            {data.retreat.pendingCount} pending confirmation
          </p>
        </div>
      </div>

      {/* Quick Links & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-5">
          <h2 className="text-base font-semibold text-[#111111]">Quick Actions</h2>
          <div className="mt-4 space-y-2.5">
            {(role === "owner" || role === "content_admin") && (
              <>
                <Link
                  href="/admin/content"
                  className="flex min-h-[44px] items-center justify-between rounded-xl bg-[#F8FAFC] px-4 text-sm font-medium text-[#111111] hover:bg-[#F1F3F5]"
                >
                  <span>Manage Website Content</span>
                  <span className="text-[#0569A0]">→</span>
                </Link>
                <Link
                  href="/admin/retreat"
                  className="flex min-h-[44px] items-center justify-between rounded-xl bg-[#F8FAFC] px-4 text-sm font-medium text-[#111111] hover:bg-[#F1F3F5]"
                >
                  <span>Update Retreat Confirmations</span>
                  <span className="text-[#0569A0]">→</span>
                </Link>
              </>
            )}
            {(role === "owner" || role === "submission_admin") && (
              <Link
                href="/admin/submissions"
                className="flex min-h-[44px] items-center justify-between rounded-xl bg-[#D5FF63] px-4 text-sm font-medium text-[#111111]"
              >
                <span>Open Submissions Queue</span>
                <span>→</span>
              </Link>
            )}
            {role === "owner" && (
              <Link
                href="/admin/settings"
                className="flex min-h-[44px] items-center justify-between rounded-xl bg-[#F8FAFC] px-4 text-sm font-medium text-[#111111] hover:bg-[#F1F3F5]"
              >
                <span>Settings &amp; EOI Activation</span>
                <span className="text-[#0569A0]">→</span>
              </Link>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-5">
          <h2 className="text-base font-semibold text-[#111111]">
            Recent Administrative Activity
          </h2>
          {data.recentActivity.length === 0 ? (
            <p className="mt-4 text-sm text-[#595959]">
              No administrative actions recorded yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#111111]/8">
              {data.recentActivity.map((log) => (
                <li key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <div>
                    <span className="text-xs font-semibold text-[#0569A0]">{log.action}</span>{" "}
                    <span className="text-sm text-[#111111]">— {log.target}</span>
                    <p className="text-xs text-[#595959]">{log.actor_email}</p>
                  </div>
                  <span className="text-xs text-[#595959]">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
