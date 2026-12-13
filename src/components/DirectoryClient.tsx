"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, Search, ExternalLink } from "lucide-react";
import { getLeadershipStats, type GeoDistrictRecord } from "@/lib/geoStats";
import { useLang } from "@/lib/i18n";
import { getMandalLabel } from "@/data/mandalsTe";
import { matchesBilingualGeoQuery } from "@/data/geoLocalisation";
import { DistrictDetailSheet } from "./DistrictDetailSheet";

interface DirectoryClientProps {
  districts: GeoDistrictRecord[];
  initialDistrictQuery?: string;
}

export function DirectoryClient({
  districts,
  initialDistrictQuery = "",
}: DirectoryClientProps) {
  const { lang, setLang, t } = useLang();
  const [searchQuery, setSearchQuery] = useState(initialDistrictQuery);
  const [stateFilter, setStateFilter] = useState<"ALL" | "AP" | "TS">("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "IDENTIFIED" | "PENDING">("ALL");
  const [sortBy, setSortBy] = useState<"NAME" | "MANDALS" | "PROGRESS">("NAME");
  const [selectedDistrict, setSelectedDistrict] = useState<GeoDistrictRecord | null>(null);

  const stats = useMemo(() => getLeadershipStats(districts), [districts]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = districts.filter((d) => {
      if (stateFilter !== "ALL" && d.state !== stateFilter) return false;
      if (statusFilter === "IDENTIFIED" && !d.leaderIdentified) return false;
      if (statusFilter === "PENDING" && d.leaderIdentified) return false;
      if (!q) return true;
      return (
        matchesBilingualGeoQuery(d.name, d.nameTe, q) ||
        d.hq.toLowerCase().includes(q) ||
        d.mandals.some((m) =>
          matchesBilingualGeoQuery(m, getMandalLabel(m, "te"), q)
        )
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "MANDALS") return b.mandals.length - a.mandals.length;
      if (sortBy === "PROGRESS") {
        const pa = a.mandalLeadersIdentified / Math.max(1, a.mandals.length);
        const pb = b.mandalLeadersIdentified / Math.max(1, b.mandals.length);
        return pb - pa;
      }
      return (lang === "te" ? a.nameTe : a.name).localeCompare(
        lang === "te" ? b.nameTe : b.name
      );
    });
  }, [districts, searchQuery, stateFilter, statusFilter, sortBy, lang]);

  const q = searchQuery.trim().toLowerCase();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111111]">
      {/* Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-[#111111]/8 bg-[#FFFFFF]/90 backdrop-blur-md safe-top">
        <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              href="/"
              scroll={true}
              className="inline-flex shrink-0 min-h-[38px] sm:min-h-[40px] items-center gap-1.5 rounded-full bg-[#F1F3F5] px-3 sm:px-3.5 text-xs font-medium text-[#111111] hover:bg-[#e5e8eb]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {t("navHome")}
            </Link>
            <span className="hidden sm:inline truncate text-sm font-semibold text-[#111111]">
              {t("directoryHeading")}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "te" : "en")}
              className="min-h-[38px] sm:min-h-[40px] rounded-full bg-[#F1F3F5] px-3 sm:px-3.5 text-xs font-medium text-[#111111]"
            >
              {t("langSwitchLabel")}
            </button>
            <Link
              href="/maps"
              className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 rounded-full bg-[#D5FF63] px-3 sm:px-4 text-xs font-semibold text-[#111111]"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t("exploreMapsCta")}</span>
              <span className="sm:hidden">{t("navMaps")}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Live Derived Summary */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-[#FFFFFF] border border-[#111111]/8 p-4">
            <p className="text-xs text-[#595959]">{t("districts")}</p>
            <p className="mt-1 text-2xl font-semibold">{stats.totalDistricts}</p>
            <p className="text-[11px] text-[#0569A0]">
              AP {stats.apDistricts} • TG {stats.tsDistricts}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFFFFF] border border-[#111111]/8 p-4">
            <p className="text-xs text-[#595959]">{t("mandals")}</p>
            <p className="mt-1 text-2xl font-semibold">{stats.totalMandals}</p>
            <p className="text-[11px] text-[#0569A0]">
              AP {stats.apMandals} • TG {stats.tsMandals}
            </p>
          </div>
          <div className="rounded-2xl bg-[#D5FF63] p-4">
            <p className="text-xs text-[#111111]/75">{t("districtLeader")}</p>
            <p className="mt-1 text-2xl font-semibold">
              {stats.totalDistIdentified} / {stats.totalDistricts}
            </p>
            <p className="text-[11px] text-[#111111]/80">{t("identified")}</p>
          </div>
          <div className="rounded-2xl bg-[#FFFFFF] border border-[#111111]/8 p-4">
            <p className="text-xs text-[#595959]">{t("mandalLeadersId")}</p>
            <p className="mt-1 text-2xl font-semibold">
              {stats.totalMandalIdentified} / {stats.totalMandals}
            </p>
            <p className="text-[11px] text-[#595959]">
              {stats.totalMandalPending} {t("pending")}
            </p>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="rounded-[24px] border border-[#111111]/8 bg-[#FFFFFF] p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#595959]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="w-full min-h-[46px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] pl-10 pr-4 text-base sm:text-sm"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "ALL" | "IDENTIFIED" | "PENDING")
              }
              aria-label="Filter by leadership status"
              className="md:col-span-3 min-h-[46px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
            >
              <option value="ALL">{t("dirStatusAll")}</option>
              <option value="IDENTIFIED">{t("dirStatusIdentified")}</option>
              <option value="PENDING">{t("dirStatusPending")}</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "NAME" | "MANDALS" | "PROGRESS")
              }
              aria-label="Sort districts"
              className="md:col-span-3 min-h-[46px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
            >
              <option value="NAME">{t("dirSortName")}</option>
              <option value="MANDALS">{t("dirSortMandals")}</option>
              <option value="PROGRESS">{t("dirSortProgress")}</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStateFilter("ALL");
                setStatusFilter("ALL");
                setSortBy("NAME");
              }}
              className="md:col-span-1 min-h-[46px] rounded-xl bg-[#F1F3F5] px-3 text-xs font-medium text-[#111111] hover:bg-[#e5e8eb]"
            >
              {t("dirClearFilters")}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["ALL", "AP", "TS"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setStateFilter(code)}
                className={`min-h-[40px] rounded-full px-4 text-xs font-medium ${
                  stateFilter === code
                    ? "bg-[#D5FF63] text-[#111111]"
                    : "bg-[#F1F3F5] text-[#595959]"
                }`}
              >
                {code === "ALL"
                  ? `${t("allStates")} (${stats.totalDistricts})`
                  : code === "AP"
                  ? `${t("stateAP")} (${stats.apDistricts})`
                  : `${t("stateTS")} (${stats.tsDistricts})`}
              </button>
            ))}
          </div>
        </div>

        {/* Directory Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-[#FFFFFF] border border-[#111111]/8 p-10 text-center">
            <p className="text-base font-medium text-[#111111]">{t("noMatches")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((d) => {
              const pct = Math.round(
                (d.mandalLeadersIdentified / Math.max(1, d.mandals.length)) * 100
              );
              return (
                <article
                  key={d.id}
                  className="rounded-[24px] border border-[#111111]/8 bg-[#FFFFFF] p-5 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-medium text-[#0569A0]">
                          {d.state === "AP" ? t("stateAP") : t("stateTS")} •{" "}
                          {lang === "te" ? d.zoneTe : d.zone}
                        </span>
                        <h2 className="mt-0.5 text-lg font-semibold text-[#111111]">
                          {lang === "te" ? d.nameTe : d.name}
                        </h2>
                        <p className="text-xs text-[#595959]">
                          {lang === "te" ? "కేంద్రం" : "HQ"}:{" "}
                          {getMandalLabel(d.hq, lang)}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          d.leaderIdentified
                            ? "bg-[#D5FF63] text-[#111111]"
                            : "bg-[#F1F3F5] text-[#595959]"
                        }`}
                      >
                        {d.leaderIdentified ? t("identified") : t("pending")}
                      </span>
                    </div>

                    {/* Progress */}
                    <div className="mt-3">
                      <div className="flex justify-between text-[11px] text-[#595959] mb-1">
                        <span>
                          {d.mandalLeadersIdentified}/{d.mandals.length} {t("mandals")}
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#F1F3F5] overflow-hidden">
                        <div
                          className="h-full bg-[#087FC1]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Mandal Chips Preview */}
                    <div className="mt-3 flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                      {d.mandals.map((m) => {
                        const label = getMandalLabel(m, lang);
                        const match =
                          q &&
                          (m.toLowerCase().includes(q) ||
                            label.toLowerCase().includes(q));
                        return (
                          <span
                            key={m}
                            className={`rounded-md px-2 py-0.5 text-[11px] ${
                              match
                                ? "bg-[#D5FF63] font-semibold text-[#111111]"
                                : "bg-[#F8FAFC] text-[#595959]"
                            }`}
                          >
                            {label}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cross-Links: View Mandals + Open on Map */}
                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#F1F3F5]">
                    <button
                      type="button"
                      onClick={() => setSelectedDistrict(d)}
                      className="min-h-[40px] rounded-full bg-[#F1F3F5] px-3 text-xs font-medium text-[#111111] hover:bg-[#e5e8eb]"
                    >
                      {t("mapsViewMandals")}
                    </button>
                    <Link
                      href={`/maps?district=${encodeURIComponent(d.name)}`}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-full bg-[#087FC1] px-3 text-xs font-medium text-white hover:bg-[#079FE0]"
                    >
                      <span>{t("mapsOpenOnMap")}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <DistrictDetailSheet
        district={selectedDistrict}
        searchQuery={searchQuery}
        onClose={() => setSelectedDistrict(null)}
      />
    </div>
  );
}
