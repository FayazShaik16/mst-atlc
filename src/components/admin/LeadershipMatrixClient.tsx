"use client";

import { useEffect, useMemo, useState } from "react";
import { getLeadershipStats, type GeoDistrictRecord } from "@/lib/geoStats";
import { useLang } from "@/lib/i18n";

export function LeadershipMatrixClient() {
  const { ta } = useLang();
  const [districts, setDistricts] = useState<GeoDistrictRecord[]>([]);
  const [stateFilter, setStateFilter] = useState<"ALL" | "AP" | "TS">("ALL");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return districts.filter((d) => {
      if (stateFilter !== "ALL" && d.state !== stateFilter) return false;
      if (!q) return true;
      return d.name.toLowerCase().includes(q) || d.hq.toLowerCase().includes(q);
    });
  }, [districts, stateFilter, query]);

  async function updateDistrict(
    d: GeoDistrictRecord,
    patch: Partial<
      Pick<
        GeoDistrictRecord,
        "leaderIdentified" | "mandalLeadersIdentified" | "approvalStatus"
      >
    >
  ) {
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
        leaderIdentified: next.leaderIdentified,
        mandalLeadersIdentified: next.mandalLeadersIdentified,
        approvalStatus: next.approvalStatus,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Update failed.");
      return;
    }

    setDistricts((prev) => prev.map((item) => (item.id === next.id ? next : item)));
    setMessage(`Saved ${next.name} (${next.approvalStatus}).`);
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

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#111111]/8">
                <span className="text-xs text-[#595959]">
                  Mandals: {d.mandalLeadersIdentified}/{req} (Pend {pend})
                </span>
                <div className="flex items-center gap-1.5">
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
                    <p className="font-medium text-[#111111]">{d.name}</p>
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
    </div>
  );
}
