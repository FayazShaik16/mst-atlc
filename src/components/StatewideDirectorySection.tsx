"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Presentation, Info, ExternalLink } from "lucide-react";
import apGeoJson from "@/data/geo/ap-districts.json";
import tgGeoJson from "@/data/geo/tg-districts.json";
import geoManifest from "@/data/geo/geo-manifest.json";
import { getLeadershipStats, type GeoDistrictRecord } from "@/lib/geoStats";
import { useLang } from "@/lib/i18n";
import { getMandalLabel } from "@/data/mandalsTe";
import { GeoStateMap } from "./GeoStateMap";
import { DistrictDetailSheet } from "./DistrictDetailSheet";
import { OverviewPresentationModal } from "./OverviewPresentationModal";

interface StatewideDirectorySectionProps {
  districts: GeoDistrictRecord[];
}

export function StatewideDirectorySection({
  districts,
}: StatewideDirectorySectionProps) {
  const { lang, t } = useLang();
  const [mobileStateTab, setMobileStateTab] = useState<"TS" | "AP">("TS");
  const [selectedDistrict, setSelectedDistrict] = useState<GeoDistrictRecord | null>(null);
  const [stateFilter, setStateFilter] = useState<"ALL" | "AP" | "TS">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [deckOpen, setDeckOpen] = useState(false);

  const stats = useMemo(() => getLeadershipStats(districts), [districts]);
  const apDistricts = useMemo(
    () => districts.filter((d) => d.state === "AP"),
    [districts]
  );
  const tsDistricts = useMemo(
    () => districts.filter((d) => d.state === "TS"),
    [districts]
  );

  const filteredDistricts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return districts.filter((d) => {
      if (stateFilter !== "ALL" && d.state !== stateFilter) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.nameTe.includes(q) ||
        d.hq.toLowerCase().includes(q) ||
        d.mandals.some(
          (m) =>
            m.toLowerCase().includes(q) ||
            getMandalLabel(m, "te").includes(q)
        )
      );
    });
  }, [districts, stateFilter, searchQuery]);

  const q = searchQuery.trim().toLowerCase();

  return (
    <section id="region" className="bg-[#F8FAFC] py-16 sm:py-24 border-y border-[#F1F3F5]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
        {/* Header & Controls */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
              {t("geoEyebrow")}
            </p>
            <h2 className="mt-2 text-2xl sm:text-4xl font-normal tracking-tight text-[#111111]">
              {t("geoHeading")}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#595959]">
              {t("geoDesc")}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 self-start">
            <button
              type="button"
              onClick={() => setDeckOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#111111]/12 px-5 text-sm font-medium text-[#111111] hover:bg-[#F1F3F5]"
            >
              <Presentation className="h-4 w-4 text-[#0569A0]" aria-hidden="true" />
              {t("presentationMode")}
            </button>
            <Link
              href="/directory"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#D5FF63] px-5 text-sm font-medium text-[#111111] hover:bg-[#e1ff85]"
            >
              <span>{t("openDirectoryCta")}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Live Derived Statistics */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-[#FFFFFF] border border-[#111111]/8 p-4">
            <p className="text-xs text-[#595959]">{t("districts")}</p>
            <p className="mt-1 text-2xl font-semibold text-[#111111]">
              {stats.totalDistricts}
            </p>
            <p className="text-[11px] text-[#0569A0]">
              {t("stateAP")} {stats.apDistricts} • {t("stateTS")} {stats.tsDistricts}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFFFFF] border border-[#111111]/8 p-4">
            <p className="text-xs text-[#595959]">{t("mandals")}</p>
            <p className="mt-1 text-2xl font-semibold text-[#111111]">
              {stats.totalMandals}
            </p>
            <p className="text-[11px] text-[#0569A0]">
              {t("stateAP")} {stats.apMandals} • {t("stateTS")} {stats.tsMandals}
            </p>
          </div>
          <div className="rounded-2xl bg-[#D5FF63] p-4">
            <p className="text-xs text-[#111111]/75">{t("districtLeader")}</p>
            <p className="mt-1 text-2xl font-semibold text-[#111111]">
              {stats.totalDistIdentified} / {stats.totalDistricts}
            </p>
            <p className="text-[11px] text-[#111111]/80">{t("identified")}</p>
          </div>
          <div className="rounded-2xl bg-[#FFFFFF] border border-[#111111]/8 p-4">
            <p className="text-xs text-[#595959]">{t("mandalLeadersId")}</p>
            <p className="mt-1 text-2xl font-semibold text-[#111111]">
              {stats.totalMandalIdentified} / {stats.totalMandals}
            </p>
            <p className="text-[11px] text-[#595959]">
              {stats.totalMandalPending} {t("pending")}
            </p>
          </div>
        </div>

        {/* Mobile Segmented State Switcher + Quick District Picker */}
        <div className="space-y-3 lg:hidden">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F1F3F5] p-1">
            <button
              type="button"
              onClick={() => setMobileStateTab("TS")}
              className={`min-h-[44px] rounded-xl px-2 text-xs sm:text-sm font-medium transition-colors truncate ${
                mobileStateTab === "TS"
                  ? "bg-[#FFFFFF] text-[#111111] shadow-xs"
                  : "text-[#595959]"
              }`}
            >
              {t("stateTS")} ({stats.tsDistricts})
            </button>
            <button
              type="button"
              onClick={() => setMobileStateTab("AP")}
              className={`min-h-[44px] rounded-xl px-2 text-xs sm:text-sm font-medium transition-colors truncate ${
                mobileStateTab === "AP"
                  ? "bg-[#FFFFFF] text-[#111111] shadow-xs"
                  : "text-[#595959]"
              }`}
            >
              {t("stateAP")} ({stats.apDistricts})
            </button>
          </div>

          <select
            aria-label={t("selectDistrictDropdown")}
            value={selectedDistrict?.id || ""}
            onChange={(e) => {
              const found = districts.find((d) => d.id === e.target.value);
              if (found) setSelectedDistrict(found);
            }}
            className="w-full min-h-[48px] rounded-2xl border border-[#111111]/12 bg-[#FFFFFF] px-4 text-base text-[#111111]"
          >
            <option value="">{t("selectDistrictDropdown")}</option>
            {(mobileStateTab === "TS" ? tsDistricts : apDistricts).map((d) => (
              <option key={d.id} value={d.id}>
                {lang === "te" ? d.nameTe : d.name} ({d.mandals.length} {t("mandals")})
              </option>
            ))}
          </select>
        </div>

        {/* Clean Dual GeoJSON Maps with Actual District Names */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className={mobileStateTab === "TS" ? "block" : "hidden lg:block"}>
            <GeoStateMap
              stateCode="TS"
              geoJson={tgGeoJson as never}
              districts={tsDistricts}
              selectedId={selectedDistrict?.id || null}
              onSelectDistrict={(d) => setSelectedDistrict(d)}
            />
          </div>
          <div className={mobileStateTab === "AP" ? "block" : "hidden lg:block"}>
            <GeoStateMap
              stateCode="AP"
              geoJson={apGeoJson as never}
              districts={apDistricts}
              selectedId={selectedDistrict?.id || null}
              onSelectDistrict={(d) => setSelectedDistrict(d)}
            />
          </div>
        </div>

        {/* Searchable Statewide Directory */}
        <div className="rounded-[28px] border border-[#111111]/8 bg-[#FFFFFF] p-5 sm:p-7 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-xl font-medium text-[#111111]">
              {t("directoryHeading")}
            </h3>

            <div className="flex flex-wrap gap-2">
              {(["ALL", "AP", "TS"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setStateFilter(code)}
                  className={`min-h-[40px] rounded-full px-4 text-xs font-medium transition-colors ${
                    stateFilter === code
                      ? "bg-[#D5FF63] text-[#111111]"
                      : "bg-[#F1F3F5] text-[#595959] hover:text-[#111111]"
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

          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#595959]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
              className="w-full min-h-[48px] rounded-2xl border border-[#111111]/12 bg-[#F8FAFC] pl-11 pr-4 text-base text-[#111111] placeholder:text-[#595959]"
            />
          </div>

          {filteredDistricts.length === 0 ? (
            <div className="rounded-2xl bg-[#F8FAFC] p-8 text-center">
              <p className="text-sm font-medium text-[#111111]">{t("noMatches")}</p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-3 min-h-[40px] rounded-full bg-[#087FC1] px-5 text-xs font-medium text-white"
              >
                {t("resetSearch")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredDistricts.slice(0, searchQuery ? 61 : 12).map((d) => (
                <article
                  key={d.id}
                  className="rounded-2xl border border-[#111111]/8 bg-[#F8FAFC] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-medium text-[#0569A0]">
                          {d.state === "AP" ? t("stateAP") : t("stateTS")} •{" "}
                          {lang === "te" ? d.zoneTe : d.zone}
                        </span>
                        <h4 className="mt-0.5 text-base font-semibold text-[#111111]">
                          {lang === "te" ? d.nameTe : d.name}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedDistrict(d)}
                        className="shrink-0 rounded-full bg-[#FFFFFF] border border-[#111111]/10 px-3 py-1 text-xs font-medium text-[#111111] hover:bg-[#D5FF63]"
                      >
                        {d.mandals.length} {t("mandals")}
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1 max-h-28 overflow-y-auto">
                      {d.mandals.map((m) => {
                        const label = getMandalLabel(m, lang);
                        const isMatch =
                          q &&
                          (m.toLowerCase().includes(q) ||
                            label.toLowerCase().includes(q));
                        return (
                          <span
                            key={m}
                            className={`rounded-md px-2 py-0.5 text-[11px] ${
                              isMatch
                                ? "bg-[#D5FF63] font-semibold text-[#111111]"
                                : "bg-[#FFFFFF] text-[#595959]"
                            }`}
                          >
                            {label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl bg-[#F1F3F5] p-4 text-xs text-[#595959]">
          <Info className="h-4 w-4 shrink-0 text-[#0569A0] mt-0.5" aria-hidden="true" />
          <span>
            {lang === "te"
              ? `జియో డేటాసెట్: ${geoManifest.version}`
              : `${geoManifest.source} (${geoManifest.version})`}
          </span>
        </div>
      </div>

      <DistrictDetailSheet
        district={selectedDistrict}
        searchQuery={searchQuery}
        onClose={() => setSelectedDistrict(null)}
      />

      <OverviewPresentationModal
        open={deckOpen}
        onClose={() => setDeckOpen(false)}
        districts={districts}
        onJumpToMap={() => {
          document.getElementById("region")?.scrollIntoView({ behavior: "smooth" });
        }}
      />
    </section>
  );
}
