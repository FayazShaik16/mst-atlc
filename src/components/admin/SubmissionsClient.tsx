"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Download, Search, Trash2, XCircle } from "lucide-react";
import type { AdminRole } from "@/lib/auth";
import { useLang } from "@/lib/i18n";

interface SubmissionRow {
  id: string;
  full_name: string;
  phone: string;
  email?: string;
  city: string;
  state: string;
  district?: string;
  mandal?: string;
  preferred_language?: string;
  mst_rank: string;
  contribution_areas: string;
  motivation: string;
  consent_timestamp: string;
  status: "New" | "Under Review" | "Contacted" | "Closed";
  admin_notes: string;
  created_at: string;
}

export function SubmissionsClient({ role }: { role: AdminRole }) {
  const { ta } = useLang();
  const detailRef = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState<SubmissionRow[]>([]);
  const [selected, setSelected] = useState<SubmissionRow | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [stateFilter, setStateFilter] = useState("All");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<SubmissionRow["status"]>("New");
  const [roleType, setRoleType] = useState<"district" | "mandal">("district");
  const [coordinatorPosition, setCoordinatorPosition] = useState("District Coordinator");
  const [villageName, setVillageName] = useState("");
  const [reportingAuthority, setReportingAuthority] = useState("Community Head, APTLC");
  const [rejectionReason, setRejectionReason] = useState("");
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [decisionTab, setDecisionTab] = useState<"approve" | "reject">("approve");
  const [approveFeedback, setApproveFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function load() {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (stateFilter !== "All") params.set("state", stateFilter);

    const res = await fetch(`/api/admin/submissions?${params.toString()}`);
    if (res.ok) {
      const data = (await res.json()) as { submissions: SubmissionRow[] };
      setRows(data.submissions);
    }
  }

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (stateFilter !== "All") params.set("state", stateFilter);

    fetch(`/api/admin/submissions?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { submissions: SubmissionRow[] } | null) => {
        if (active && d) setRows(d.submissions);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, stateFilter]);

  function formatAppId(id: string) {
    return `APTLC-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
  }

  function openRow(row: SubmissionRow) {
    setSelected(row);
    setNotes(row.admin_notes || "");
    setStatus(row.status);
    setVillageName(row.city && row.city !== row.mandal ? row.city : "");
    setRejectionReason("");
    setApproveFeedback(null);
    setDecisionTab("approve");
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  async function approveAndSyncSelected() {
    if (!selected) return;
    setApproving(true);
    setApproveFeedback(null);
    try {
      const res = await fetch("/api/admin/submissions/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: selected.id,
          roleType,
          coordinatorPosition,
          villageName: villageName.trim(),
          reportingAuthority: reportingAuthority.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        districtName?: string;
        appointmentId?: string;
        emailSent?: boolean;
        emailTo?: string;
        emailReason?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setApproveFeedback({
          type: "error",
          message: data.error || "Failed to approve and sync submission.",
        });
      } else {
        setStatus("Contacted");
        await load();
        const emailNote = data.emailSent
          ? ` Appointment email (${data.appointmentId}) sent to ${data.emailTo}.`
          : ` (Email not sent: ${data.emailReason || "no email address"})`;
        setApproveFeedback({
          type: "success",
          message: `Approved and synced ${selected.full_name} to ${data.districtName} on the public map.${emailNote}`,
        });
      }
    } catch {
      setApproveFeedback({
        type: "error",
        message: "Network error while approving submission.",
      });
    } finally {
      setApproving(false);
    }
  }

  async function rejectAndNotifySelected() {
    if (!selected) return;
    setRejecting(true);
    setApproveFeedback(null);
    try {
      const res = await fetch("/api/admin/submissions/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: selected.id,
          coordinatorPosition,
          villageName: villageName.trim(),
          rejectionReason: rejectionReason.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        applicationId?: string;
        emailSent?: boolean;
        emailTo?: string;
        emailReason?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setApproveFeedback({
          type: "error",
          message: data.error || "Failed to mark submission as not approved.",
        });
      } else {
        setStatus("Closed");
        await load();
        const emailNote = data.emailSent
          ? ` Rejection email (${data.applicationId}) sent to ${data.emailTo}.`
          : ` (Email not sent: ${data.emailReason || "no email address"})`;
        setApproveFeedback({
          type: "success",
          message: `Application ${data.applicationId} marked Not Approved.${emailNote}`,
        });
      }
    } catch {
      setApproveFeedback({
        type: "error",
        message: "Network error while sending rejection notification.",
      });
    } finally {
      setRejecting(false);
    }
  }

  async function saveSelected() {
    if (!selected) return;
    await fetch("/api/admin/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selected.id, status, adminNotes: notes }),
    });
    await load();
    setSelected({ ...selected, status, admin_notes: notes });
  }

  async function deleteSelected(id: string) {
    await fetch(`/api/admin/submissions?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setSelected(null);
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#111111]">{ta("adminSubmissionsHeading")}</h1>
          <p className="mt-1 text-sm text-[#595959]">
            Private participant enquiries. Expressing interest does not imply membership or
            appointment.
          </p>
        </div>

        {role === "owner" && (
          <a
            href="/api/admin/submissions?export=csv"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#171717] px-5 text-xs font-medium text-white self-start"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </a>
        )}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4">
        <div className="sm:col-span-2 flex gap-2">
          <input
            type="search"
            placeholder="Search name, city, or phone..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3.5 text-base"
          />
          <button
            type="button"
            onClick={load}
            aria-label="Search submissions"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#087FC1] text-white"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
        >
          <option value="All">All Statuses</option>
          <option value="New">New</option>
          <option value="Under Review">Under Review</option>
          <option value="Contacted">Contacted</option>
          <option value="Closed">Closed</option>
        </select>

        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
        >
          <option value="All">AP &amp; Telangana</option>
          <option value="Andhra Pradesh">Andhra Pradesh</option>
          <option value="Telangana">Telangana</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Responsive Cards (Mobile) + List */}
        <div className="lg:col-span-7 space-y-3">
          {rows.length === 0 ? (
            <div className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-6 text-sm text-[#595959]">
              No submissions found matching the current filters.
            </div>
          ) : (
            rows.map((row) => (
              <button
                key={row.id}
                type="button"
                onClick={() => openRow(row)}
                className={`w-full text-left rounded-2xl border p-4 transition-colors ${
                  selected?.id === row.id
                    ? "border-[#087FC1] bg-[#FFFFFF]"
                    : "border-[#111111]/8 bg-[#FFFFFF] hover:bg-[#F8FAFC]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#111111]">
                    {row.full_name}
                  </span>
                  <span className="rounded-full bg-[#F1F3F5] px-2.5 py-0.5 text-xs font-medium text-[#111111]">
                    {row.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#595959]">
                  {row.mandal || row.city}
                  {row.district ? `, ${row.district}` : ""}, {row.state} • {row.phone}
                </p>
                <p className="mt-1 text-[11px] text-[#595959]">
                  Submitted {new Date(row.created_at).toLocaleString()}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Detail Drawer */}
        <div
          ref={detailRef}
          className="scroll-mt-16 lg:col-span-5 rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-5 space-y-4"
        >
          {selected ? (
            <>
              <div className="flex items-start justify-between gap-2 border-b border-[#111111]/8 pb-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#087FC1]">
                    Application ID: {formatAppId(selected.id)}
                  </p>
                  <h2 className="text-lg font-semibold text-[#111111]">
                    {selected.full_name}
                  </h2>
                  <p className="text-xs text-[#595959]">
                    {selected.mandal || selected.city}
                    {selected.district ? `, ${selected.district}` : ""}, {selected.state}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteSelected(selected.id)}
                  aria-label="Delete submission"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F3F5] text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-xs text-[#595959]">Phone / WhatsApp</dt>
                  <dd className="font-medium text-[#111111]">{selected.phone}</dd>
                </div>
                {selected.email && (
                  <div>
                    <dt className="text-xs text-[#595959]">Email</dt>
                    <dd className="text-[#111111]">{selected.email}</dd>
                  </div>
                )}
                {selected.contribution_areas && (
                  <div>
                    <dt className="text-xs text-[#595959]">Areas of Interest</dt>
                    <dd className="text-[#111111]">{selected.contribution_areas}</dd>
                  </div>
                )}
                {selected.mst_rank && (
                  <div>
                    <dt className="text-xs text-[#595959]">APTLC Rank (Optional)</dt>
                    <dd className="text-[#111111]">{selected.mst_rank}</dd>
                  </div>
                )}
                {selected.motivation && (
                  <div>
                    <dt className="text-xs text-[#595959]">Motivation</dt>
                    <dd className="text-[#111111]">{selected.motivation}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs text-[#595959]">Consent Recorded</dt>
                  <dd className="text-xs text-[#0569A0]">
                    {new Date(selected.consent_timestamp).toLocaleString()}
                  </dd>
                </div>
              </dl>

              <div className="space-y-4 pt-3 border-t border-[#111111]/8">
                {/* Decision Panel (Approve vs Not Approved) */}
                <div className="rounded-xl border border-[#111111]/10 bg-[#F8FAFC] p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#111111]">
                      Application Decision &amp; Email
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDecisionTab("approve")}
                      className={`min-h-[44px] rounded-xl px-3 text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors ${
                        decisionTab === "approve"
                          ? "bg-[#087FC1] text-white border-[#087FC1] shadow-xs"
                          : "bg-white text-[#111111] border-[#111111]/12 hover:bg-[#F1F3F5]"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDecisionTab("reject")}
                      className={`min-h-[44px] rounded-xl px-3 text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors ${
                        decisionTab === "reject"
                          ? "bg-red-600 text-white border-red-600 shadow-xs"
                          : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                      }`}
                    >
                      <XCircle className="h-4 w-4 shrink-0" />
                      <span>Not Approved</span>
                    </button>
                  </div>

                  {decisionTab === "approve" ? (
                    <div className="space-y-2.5 pt-1">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRoleType("district");
                            setCoordinatorPosition("District Coordinator");
                            setReportingAuthority("Community Head, APTLC");
                          }}
                          className={`min-h-[40px] rounded-lg px-3 text-xs font-medium border transition-colors ${
                            roleType === "district"
                              ? "bg-[#087FC1]/10 text-[#0569A0] border-[#087FC1]"
                              : "bg-white text-[#171717] border-[#111111]/12"
                          }`}
                        >
                          District Leader
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRoleType("mandal");
                            setCoordinatorPosition("Mandal Coordinator");
                            setReportingAuthority("District Coordinator & Community Head, APTLC");
                          }}
                          className={`min-h-[40px] rounded-lg px-3 text-xs font-medium border transition-colors ${
                            roleType === "mandal"
                              ? "bg-[#087FC1]/10 text-[#0569A0] border-[#087FC1]"
                              : "bg-white text-[#171717] border-[#111111]/12"
                          }`}
                        >
                          Mandal Leader
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={coordinatorPosition}
                          onChange={(e) => setCoordinatorPosition(e.target.value)}
                          placeholder="Coordinator Position"
                          className="min-h-[40px] rounded-lg border border-[#111111]/12 bg-white px-3 text-xs"
                        />
                        <input
                          type="text"
                          value={villageName}
                          onChange={(e) => setVillageName(e.target.value)}
                          placeholder="Village (optional)"
                          className="min-h-[40px] rounded-lg border border-[#111111]/12 bg-white px-3 text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        value={reportingAuthority}
                        onChange={(e) => setReportingAuthority(e.target.value)}
                        placeholder="Reporting Authority"
                        className="w-full min-h-[40px] rounded-lg border border-[#111111]/12 bg-white px-3 text-xs"
                      />

                      <button
                        type="button"
                        disabled={approving || rejecting}
                        onClick={approveAndSyncSelected}
                        className="w-full min-h-[46px] rounded-full bg-[#087FC1] px-5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 hover:bg-[#06699F] disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {approving
                          ? "Approving & Sending Mail..."
                          : "Accept, Sync to Map & Send Approval Mail"}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5 pt-1">
                      <label
                        htmlFor="rejection-reason"
                        className="block text-xs font-medium text-red-800"
                      >
                        Reason for Decision (sent in the Not Approved email)
                      </label>
                      <textarea
                        id="rejection-reason"
                        rows={3}
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="e.g., Current regional leadership positions are already filled..."
                        className="w-full rounded-lg border border-red-200 bg-white p-3 text-xs text-[#111111] outline-none focus:border-red-500"
                      />
                      <button
                        type="button"
                        disabled={approving || rejecting}
                        onClick={rejectAndNotifySelected}
                        className="w-full min-h-[46px] rounded-full bg-red-600 px-5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 hover:bg-red-700 disabled:opacity-60"
                      >
                        <XCircle className="h-4 w-4" />
                        {rejecting
                          ? "Sending Not Approved Mail..."
                          : "Mark Not Approved & Send Rejection Mail"}
                      </button>
                    </div>
                  )}

                  {approveFeedback && (
                    <p
                      className={`text-xs font-medium ${
                        approveFeedback.type === "success"
                          ? "text-[#087A61]"
                          : "text-red-700"
                      }`}
                    >
                      {approveFeedback.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#595959]">
                    Follow-up Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as SubmissionRow["status"])}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
                  >
                    <option value="New">New</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#595959]">
                    Private Administrative Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#111111]/12 bg-[#F8FAFC] p-3 text-base"
                  />
                </div>

                <button
                  type="button"
                  onClick={saveSelected}
                  className="w-full min-h-[46px] rounded-full bg-[#D5FF63] px-5 text-sm font-semibold text-[#111111]"
                >
                  Save Status &amp; Notes
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#595959]">
              Select a submission to inspect details and update follow-up status.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
