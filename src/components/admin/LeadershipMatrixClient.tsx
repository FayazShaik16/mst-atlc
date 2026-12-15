"use client";

import { useEffect, useMemo, useState } from "react";
import { Trash2, UserPlus, X } from "lucide-react";
import { getLeadershipStats, type GeoDistrictRecord } from "@/lib/geoStats";
import {
  getDistrictPortalUrl,
  getGeoVerificationSummary,
} from "@/data/geoLocalisation";
import { useLang } from "@/lib/i18n";

export function LeadershipMatrixClient() {
  const { ta } = useLang();
  const [districts, setDistricts] = useState<GeoDistrictRecord[]>([]);
  const [stateFilter, setStateFilter] = useState<"ALL" | "AP" | "TS">("ALL");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameTeInput, setNameTeInput] = useState("");
  const [districtLeaderInput, setDistrictLeaderInput] = useState("");
  const [newLeaderName, setNewLeaderName] = useState("");
  const [newLeaderMandal, setNewLeaderMandal] = useState("");
  const [savingLeaders, setSavingLeaders] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/leadership-matrix")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { districts: GeoDistrictRecord[] } | null) => {
        if (active && d) setDistricts(d.districts);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => getLeadershipStats(districts), [districts]);
  const geoAudit = useMemo(() => getGeoVerificationSummary(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return districts.filter((d) => {
      if (stateFilter !== "ALL" && d.state !== stateFilter) return false;
      if (!q) return true;
      return d.name.toLowerCase().includes(q) || d.hq.toLowerCase().includes(q);
    });
  }, [districts, stateFilter, query]);

  const editingDistrict = useMemo(
    () => districts.find((d) => d.id === editingId) || null,
    [districts, editingId]
  );

  function openLeadersModal(d: GeoDistrictRecord) {
    setEditingId(d.id);
    setNameTeInput(d.nameTe || "");
    setDistrictLeaderInput(d.approvedLeaderName || "");
    setNewLeaderName("");
    setNewLeaderMandal(d.mandals[0] || "");
    setError("");
    setMessage("");
  }

  async function updateDistrict(
    d: GeoDistrictRecord,
    patch: Partial<
      Pick<
        GeoDistrictRecord,
        | "nameTe"
        | "leaderIdentified"
        | "mandalLeadersIdentified"
        | "approvalStatus"
        | "approvedLeaderName"
        | "approvedLeaders"
      >
    >
  ): Promise<boolean> {
    setError("");
    setMessage("");
    const next: GeoDistrictRecord = { ...d, ...patch };
    next.mandalLeadersIdentified = Math.max(
      0,
      Math.min(next.mandals.length, next.mandalLeadersIdentified)
    );

    const res = await fetch("/api/admin/leadership-matrix", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: next.id,
        nameTe: next.nameTe,
        leaderIdentified: next.leaderIdentified,
        mandalLeadersIdentified: next.mandalLeadersIdentified,
        approvedLeaderName: next.approvedLeaderName,
        approvedLeaders: next.approvedLeaders,
        approvalStatus: next.approvalStatus,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Update failed.");
      return false;
    }

    setDistricts((prev) => prev.map((item) => (item.id === next.id ? next : item)));
    setMessage(`Saved ${next.name} (${next.approvalStatus}).`);
    return true;
  }

  async function saveDistrictLeader(clear = false) {
    if (!editingDistrict) return;
    setSavingLeaders(true);
    const trimmed = clear ? "" : districtLeaderInput.trim();
    const ok = await updateDistrict(editingDistrict, {
      approvedLeaderName: trimmed,
      leaderIdentified: trimmed.length > 0,
    });
    if (ok && clear) setDistrictLeaderInput("");
    setSavingLeaders(false);
  }

  async function addPlaceLeader(e: React.FormEvent) {
    e.preventDefault();
    if (!editingDistrict) return;
    const cleanName = newLeaderName.trim();
    if (!cleanName) return;
    setSavingLeaders(true);
    const existing = editingDistrict.approvedLeaders || [];
    const mandalVal = newLeaderMandal.trim();
    const alreadyExists = existing.some(
      (item) =>
        item.name.trim().toLowerCase() === cleanName.toLowerCase() &&
        item.mandal.trim().toLowerCase() === mandalVal.toLowerCase()
    );
    const nextList = alreadyExists
      ? existing
      : [...existing, { name: cleanName, mandal: mandalVal }];
    const nextMandalCount = Math.min(
      editingDistrict.mandals.length,
      Math.max(editingDistrict.mandalLeadersIdentified, nextList.length)
    );
    const ok = await updateDistrict(editingDistrict, {
      approvedLeaders: nextList,
      mandalLeadersIdentified: nextMandalCount,
    });
    if (ok) setNewLeaderName("");
    setSavingLeaders(false);
  }

  async function removePlaceLeader(idx: number) {
    if (!editingDistrict) return;
    setSavingLeaders(true);
    const existing = editingDistrict.approvedLeaders || [];
    const nextList = existing.filter((_, i) => i !== idx);
    const nextMandalCount = Math.max(
      0,
      Math.min(
        editingDistrict.mandalLeadersIdentified,
        nextList.length
      )
    );
    await updateDistrict(editingDistrict, {
      approvedLeaders: nextList,
      mandalLeadersIdentified: nextMandalCount,
    });
    setSavingLeaders(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#111111]">
          {ta("adminMatrixHeading")}
        </h1>
        <p className="mt-1 text-sm text-[#595959]">
          Manage district and mandal leadership counts across all 61 districts. Changes are
          persisted in SQLite; only approved records appear publicly.
        </p>
      </div>

      {/* Live Derived Aggregates */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#595959]">Andhra Pradesh ({stats.apDistricts})</p>
          <p className="mt-1 text-lg font-semibold text-[#111111]">
            {stats.apDistIdentified} Dist • {stats.apMandalIdentified}/{stats.apMandals} Mandals
          </p>
        </div>
        <div className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#595959]">Telangana ({stats.tsDistricts})</p>
          <p className="mt-1 text-lg font-semibold text-[#111111]">
            {stats.tsDistIdentified} Dist • {stats.tsMandalIdentified}/{stats.tsMandals} Mandals
          </p>
        </div>
        <div className="rounded-2xl bg-[#D5FF63] p-4">
          <p className="text-xs text-[#111111]/75">Combined Identified</p>
          <p className="mt-1 text-lg font-semibold text-[#111111]">
            {stats.totalDistIdentified}/{stats.totalDistricts} Dist •{" "}
            {stats.totalMandalIdentified} Mandals
          </p>
        </div>
        <div className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#595959]">Combined Pending</p>
          <p className="mt-1 text-lg font-semibold text-[#111111]">
            {stats.totalDistVacant} Dist • {stats.totalMandalPending} Mandals
          </p>
        </div>
      </div>

      {/* Telugu Geographical Verification Status */}
      <div className="rounded-2xl border border-[#087FC1]/20 bg-[#F8FAFC] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
        <div>
          <span className="font-semibold text-[#0569A0]">
            Telugu Localisation Quality:
          </span>{" "}
          <span className="text-[#111111]">
            {geoAudit.verifiedDistricts}/{geoAudit.totalDistricts} Districts Verified •{" "}
            {geoAudit.verifiedMandals}/{geoAudit.totalMandals} Mandals Government-Verified
          </span>
        </div>
        <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 font-medium text-amber-900 self-start sm:self-auto">
          {geoAudit.needsReviewMandals} Mandals Flagged for Gazette Review
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-[#087FC1]/25 bg-[#FFFFFF] p-3 text-sm text-[#0569A0]">
          {message}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4">
        <div className="flex gap-2">
          {(["ALL", "AP", "TS"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setStateFilter(code)}
              className={`min-h-[42px] rounded-full px-4 text-xs font-medium ${
                stateFilter === code
                  ? "bg-[#D5FF63] text-[#111111]"
                  : "bg-[#F1F3F5] text-[#595959]"
              }`}
            >
              {code === "ALL" ? "All (61)" : code === "AP" ? "AP (28)" : "TS (33)"}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter district name or HQ..."
          className="flex-1 min-h-[42px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3.5 text-base"
        />
      </div>

      {/* Responsive Matrix Cards (Mobile) & Table (Desktop) */}
      <div className="space-y-3 md:hidden">
        {filtered.map((d) => {
          const req = d.mandals.length;
          const pend = req - d.mandalLeadersIdentified;
          return (
            <div
              key={d.id}
              className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-[#0569A0]">
                    {d.state} • {d.zone}
                  </p>
                  <p className="text-base font-semibold text-[#111111]">{d.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDistrict(d, { leaderIdentified: !d.leaderIdentified })
                  }
                  className={`min-h-[40px] rounded-full px-3 text-xs font-medium ${
                    d.leaderIdentified
                      ? "bg-[#D5FF63] text-[#111111]"
                      : "bg-[#F1F3F5] text-[#595959]"
                  }`}
                >
                  {d.leaderIdentified ? "✓ Identified" : "○ Vacant"}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#111111]/8">
                <div className="text-xs text-[#595959] min-w-0">
                  <p>
                    Mandals: {d.mandalLeadersIdentified}/{req} (Pend {pend})
                  </p>
                  {d.approvedLeaderName && (
                    <p className="text-[#087A61] font-medium truncate">
                      Leader: {d.approvedLeaderName}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openLeadersModal(d)}
                    className="min-h-[44px] rounded-xl bg-[#F1F3F5] px-3 text-xs font-medium text-[#111111] inline-flex items-center gap-1"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Leaders ({(d.approvedLeaders || []).length})
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateDistrict(d, {
                        mandalLeadersIdentified: d.mandalLeadersIdentified - 1,
                      })
                    }
                    className="h-11 w-11 rounded-xl bg-[#F1F3F5] font-semibold"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateDistrict(d, {
                        mandalLeadersIdentified: d.mandalLeadersIdentified + 1,
                      })
                    }
                    className="h-11 w-11 rounded-xl bg-[#087FC1] text-white font-semibold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#111111]/8 bg-[#FFFFFF]">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-[#F1F3F5] text-xs uppercase text-[#595959]">
            <tr>
              <th className="py-3 px-4">District</th>
              <th className="py-3 px-4 text-center">Mandals</th>
              <th className="py-3 px-4 text-center">District Leader</th>
              <th className="py-3 px-4 text-center">Mandal Identified</th>
              <th className="py-3 px-4 text-center">Pending</th>
              <th className="py-3 px-4 text-center">Place Leaders</th>
              <th className="py-3 px-4 text-center">Visibility Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111111]/8">
            {filtered.map((d) => {
              const req = d.mandals.length;
              const pend = req - d.mandalLeadersIdentified;
              return (
                <tr key={d.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#111111]">
                      {d.name} <span className="text-xs font-normal text-[#0569A0]">({d.nameTe})</span>
                    </p>
                    <p className="text-xs text-[#595959]">
                      {d.state} • {d.zone}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-center font-medium">{req}</td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        updateDistrict(d, { leaderIdentified: !d.leaderIdentified })
                      }
                      className={`min-h-[36px] rounded-full px-3 text-xs font-medium ${
                        d.leaderIdentified
                          ? "bg-[#D5FF63] text-[#111111]"
                          : "bg-[#F1F3F5] text-[#595959]"
                      }`}
                    >
                      {d.leaderIdentified ? "✓ Identified" : "○ Vacant"}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateDistrict(d, {
                            mandalLeadersIdentified: d.mandalLeadersIdentified - 1,
                          })
                        }
                        aria-label={`Decrease mandal leaders for ${d.name}`}
                        className="h-8 w-8 rounded-lg bg-[#F1F3F5] font-semibold hover:bg-[#e5e8eb]"
                      >
                        -
                      </button>
                      <span className="w-8 font-semibold text-[#111111]">
                        {d.mandalLeadersIdentified}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDistrict(d, {
                            mandalLeadersIdentified: d.mandalLeadersIdentified + 1,
                          })
                        }
                        aria-label={`Increase mandal leaders for ${d.name}`}
                        className="h-8 w-8 rounded-lg bg-[#087FC1] text-white font-semibold"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center font-medium text-[#595959]">
                    {pend}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => openLeadersModal(d)}
                      className="min-h-[34px] rounded-full bg-[#F1F3F5] hover:bg-[#e5e8eb] px-3 text-xs font-medium text-[#111111] inline-flex items-center gap-1.5"
                    >
                      <UserPlus className="h-3.5 w-3.5 text-[#087FC1]" />
                      {d.approvedLeaderName
                        ? `${d.approvedLeaderName}${(d.approvedLeaders || []).length > 0 ? ` (+${(d.approvedLeaders || []).length})` : ""}`
                        : `Manage (${(d.approvedLeaders || []).length})`}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        updateDistrict(d, {
                          approvalStatus:
                            d.approvalStatus === "approved" ? "draft" : "approved",
                        })
                      }
                      className={`min-h-[34px] rounded-full px-3 text-xs font-medium ${
                        d.approvalStatus === "approved"
                          ? "bg-[#087FC1]/12 text-[#0569A0]"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {d.approvalStatus}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Manage Place Leaders Modal */}
      {editingDistrict && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#111111]/45 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Manage leaders for ${editingDistrict.name}`}
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFFFF] p-5 sm:p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-[#111111]/8 pb-3">
              <div>
                <p className="text-xs font-medium text-[#087FC1]">
                  {editingDistrict.state} • {editingDistrict.zone}
                </p>
                <h2 className="text-lg font-semibold text-[#111111]">
                  Manage Leaders — {editingDistrict.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                aria-label="Close modal"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F3F5] text-[#111111]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Verified Telugu Display Name */}
            <div className="rounded-2xl border border-[#111111]/8 bg-[#F8FAFC] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#595959]">
                  Verified Telugu District Name (Map &amp; Directory)
                </p>
                <a
                  href={getDistrictPortalUrl(editingDistrict.state, editingDistrict.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-[#087FC1] hover:underline"
                >
                  Official Portal ↗
                </a>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={nameTeInput}
                  onChange={(e) => setNameTeInput(e.target.value)}
                  placeholder="Verified Telugu district name..."
                  className="flex-1 min-h-[44px] rounded-xl border border-[#111111]/12 bg-white px-3.5 text-sm"
                />
                <button
                  type="button"
                  disabled={savingLeaders || !nameTeInput.trim()}
                  onClick={async () => {
                    if (!editingDistrict) return;
                    setSavingLeaders(true);
                    await updateDistrict(editingDistrict, { nameTe: nameTeInput.trim() });
                    setSavingLeaders(false);
                  }}
                  className="min-h-[44px] rounded-full bg-[#D5FF63] px-4 text-xs font-semibold text-[#111111] disabled:opacity-60"
                >
                  Save Telugu Name
                </button>
              </div>
            </div>

            {/* District Leader Assignment */}
            <div className="rounded-2xl border border-[#111111]/8 bg-[#F8FAFC] p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#595959]">
                District Leader (Shown on Map Hover)
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={districtLeaderInput}
                  onChange={(e) => setDistrictLeaderInput(e.target.value)}
                  placeholder="Enter District Leader full name..."
                  className="flex-1 min-h-[44px] rounded-xl border border-[#111111]/12 bg-white px-3.5 text-sm"
                />
                <button
                  type="button"
                  disabled={savingLeaders}
                  onClick={() => saveDistrictLeader(false)}
                  className="min-h-[44px] rounded-full bg-[#087FC1] px-4 text-xs font-semibold text-white hover:bg-[#06699F] disabled:opacity-60"
                >
                  Save Leader
                </button>
                {editingDistrict.approvedLeaderName && (
                  <button
                    type="button"
                    disabled={savingLeaders}
                    onClick={() => saveDistrictLeader(true)}
                    className="min-h-[44px] rounded-full bg-red-50 border border-red-200 px-3.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            {/* Add Mandal / Place Leader */}
            <form
              onSubmit={addPlaceLeader}
              className="rounded-2xl border border-[#111111]/8 bg-[#F8FAFC] p-4 space-y-3"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#595959]">
                Add Mandal / Place Leader
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={newLeaderName}
                  onChange={(e) => setNewLeaderName(e.target.value)}
                  placeholder="Leader full name"
                  className="min-h-[44px] rounded-xl border border-[#111111]/12 bg-white px-3.5 text-sm"
                />
                <select
                  value={newLeaderMandal}
                  onChange={(e) => setNewLeaderMandal(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#111111]/12 bg-white px-3 text-sm"
                >
                  {editingDistrict.mandals.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                  <option value="">General / District-wide</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={savingLeaders || !newLeaderName.trim()}
                className="w-full min-h-[44px] rounded-full bg-[#D5FF63] px-5 text-sm font-semibold text-[#111111] inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" />
                Add Leader to {editingDistrict.name}
              </button>
            </form>

            {/* Existing Place Leaders List */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#595959]">
                Assigned Place Leaders ({(editingDistrict.approvedLeaders || []).length})
              </p>
              {(editingDistrict.approvedLeaders || []).length === 0 ? (
                <p className="rounded-xl bg-[#F8FAFC] p-3.5 text-xs text-[#595959]">
                  No place leaders added for this district yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {(editingDistrict.approvedLeaders || []).map((leader, idx) => (
                    <div
                      key={`${leader.name}-${leader.mandal}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#111111]/8 bg-white px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#111111] truncate">
                          {leader.name}
                        </p>
                        <p className="text-xs text-[#595959] truncate">
                          {leader.mandal || "District-wide"}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={savingLeaders}
                        onClick={() => removePlaceLeader(idx)}
                        aria-label={`Delete ${leader.name}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-60"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
