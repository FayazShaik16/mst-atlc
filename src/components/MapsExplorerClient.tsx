"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Search } from "lucide-react";
import apGeoJson from "@/data/geo/ap-districts.json";
import tgGeoJson from "@/data/geo/tg-districts.json";
import geoManifest from "@/data/geo/geo-manifest.json";
import { getLeadershipStats, type GeoDistrictRecord } from "@/lib/geoStats";
import { useLang } from "@/lib/i18n";
import { getMandalLabel } from "@/data/mandalsTe";
import { matchesBilingualGeoQuery } from "@/data/geoLocalisation";
import { GeoStateMap } from "./GeoStateMap";
import { DistrictDetailSheet } from "./DistrictDetailSheet";

interface MapsExplorerClientProps {
  districts: GeoDistrictRecord[];
  initialDistrictQuery?: string;
}

export function MapsExplorerClient({
  districts,
  initialDistrictQuery = "",
}: MapsExplorerClientProps) {
  const { lang, setLang, t } = useLang();
  const [stateScope, setStateScope] = useState<"BOTH" | "TS" | "AP">("BOTH");
  const [searchQuery, setSearchQuery] = useState("");

  const initialMatch = useMemo(() => {
    if (!initialDistrictQuery) return null;
    const q = initialDistrictQuery.trim().toLowerCase();
    return (
      districts.find(
        (d) => d.id.toLowerCase() === q || d.name.toLowerCase() === q
      ) || null
    );
  }, [districts, initialDistrictQuery]);

  const [selectedDistrict, setSelectedDistrict] = useState<GeoDistrictRecord | null>(
    initialMatch
  );

  const stats = useMemo(() => getLeadershipStats(districts), [districts]);
  const apDistricts = useMemo(
    () => districts.filter((d) => d.state === "AP"),
    [districts]
  );
  const tsDistricts = useMemo(
    () => districts.filter((d) => d.state === "TS"),
    [districts]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return districts
      .filter(
        (d) =>
          matchesBilingualGeoQuery(d.name, d.nameTe, q) ||
          d.hq.toLowerCase().includes(q) ||
          d.mandals.some((m) =>
            matchesBilingualGeoQuery(m, getMandalLabel(m, "te"), q)
          )
      )
      .slice(0, 8);
  }, [districts, searchQuery]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111111]">
      <header className="sticky top-0 z-30 border-b border-[#111111]/8 bg-[#FFFFFF]/90 backdrop-blur-md safe-top">
        <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between px-3 sm:px-6 gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/"
              scroll={true}
              className="inline-flex shrink-0 min-h-[38px] sm:min-h-[40px] items-center gap-1.5 rounded-full bg-[#F1F3F5] px-3 sm:px-3.5 text-xs font-medium text-[#111111] hover:bg-[#e5e8eb]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {t("navHome")}
            </Link>
            <span className="hidden sm:inline text-sm font-semibold text-[#111111] truncate">
              {t("mapsTitle")}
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
              href="/directory"
              className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 rounded-full bg-[#D5FF63] px-3 sm:px-4 text-xs font-semibold text-[#111111]"
            >
              <span>{t("navDirectory")}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 sm:px-6 py-6 sm:py-10 space-y-6">
        {/* Controls: State Scope + Search */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-1.5 rounded-2xl sm:rounded-full bg-[#FFFFFF] border border-[#111111]/10 p-1 w-full md:w-auto">
            {(["BOTH", "TS", "AP"] as const).map((scope) => (
              <button
                key={scope}
                type="button"
                onClick={() => setStateScope(scope)}
                className={`flex-1 sm:flex-initial min-h-[38px] rounded-full px-3 sm:px-4 text-xs font-medium transition-colors text-center ${
                  stateScope === scope
                    ? "bg-[#087FC1] text-white"
                    : "text-[#595959] hover:text-[#111111]"
                }`}
              >
                {scope === "BOTH"
                  ? `${t("mapsBothStates")} (${stats.totalDistricts})`
                  : scope === "TS"
                  ? `${t("stateTS")} (${stats.tsDistricts})`
                  : `${t("stateAP")} (${stats.apDistricts})`}
              </button>
            ))}
          </div>

          <div className="relative md:w-80">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#595959]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
              className="w-full min-h-[44px] rounded-full border border-[#111111]/12 bg-[#FFFFFF] pl-10 pr-4 text-base sm:text-sm"
            />

            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-12 z-40 rounded-2xl bg-[#FFFFFF] p-2 shadow-xl border border-[#111111]/10 max-h-64 overflow-y-auto">
                {searchResults.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setSelectedDistrict(d);
                      setSearchQuery("");
                    }}
                    className="w-full text-left rounded-xl px-3 py-2 text-xs hover:bg-[#F1F3F5] flex items-center justify-between gap-2"
                  >
                    <span className="font-medium text-[#111111]">
                      {lang === "te" ? d.nameTe : d.name}
                    </span>
                    <span className="text-[11px] text-[#0569A0]">
                      {d.state === "AP" ? t("stateAP") : t("stateTS")}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Clean Dual-State Maps with Actual District Names */}
        <div
          className={`grid grid-cols-1 gap-6 ${
            stateScope === "BOTH" ? "lg:grid-cols-2" : "max-w-3xl mx-auto"
          }`}
        >
          {(stateScope === "BOTH" || stateScope === "TS") && (
            <GeoStateMap
              stateCode="TS"
              geoJson={tgGeoJson as never}
              districts={tsDistricts}
              selectedId={selectedDistrict?.id || null}
              onSelectDistrict={(d) => setSelectedDistrict(d)}
            />
          )}
          {(stateScope === "BOTH" || stateScope === "AP") && (
            <GeoStateMap
              stateCode="AP"
              geoJson={apGeoJson as never}
              districts={apDistricts}
              selectedId={selectedDistrict?.id || null}
              onSelectDistrict={(d) => setSelectedDistrict(d)}
            />
          )}
        </div>

        <p className="text-xs text-[#595959] text-center">
          {lang === "te"
            ? `జియో డేటాసెట్: ${geoManifest.version}`
            : `${geoManifest.source} • ${geoManifest.version}`}
        </p>
      </main>

      <DistrictDetailSheet
        district={selectedDistrict}
        searchQuery={searchQuery}
        onClose={() => setSelectedDistrict(null)}
      />
    </div>
  );
}
