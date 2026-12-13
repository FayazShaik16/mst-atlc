"use client";

import { useMemo, useState } from "react";
import { geoMercator, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import type { GeoDistrictRecord } from "@/lib/geoStats";
import { getDistrictMapLabel, getHqLabel } from "@/data/mandalsTe";
import { useLang } from "@/lib/i18n";

interface GeoFeature {
  type: "Feature";
  properties: { id: string };
  geometry: {
    type: "Polygon";
    coordinates: number[][][];
  };
}

interface GeoCollection {
  type: "FeatureCollection";
  features: GeoFeature[];
}

interface GeoStateMapProps {
  stateCode: "AP" | "TS";
  geoJson: GeoCollection;
  districts: GeoDistrictRecord[];
  selectedId: string | null;
  onSelectDistrict: (district: GeoDistrictRecord) => void;
}

export function GeoStateMap({
  stateCode,
  geoJson,
  districts,
  selectedId,
  onSelectDistrict,
}: GeoStateMapProps) {
  const { lang, t } = useLang();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const districtMap = useMemo(
    () => new Map(districts.map((d) => [d.id, d])),
    [districts]
  );

  const { paths, centroids } = useMemo(() => {
    const projection = geoMercator().fitExtent(
      [
        [14, 14],
        [446, 396],
      ],
      geoJson as unknown as GeoPermissibleObjects
    );
    const pathGen = geoPath(projection).digits(2);

    const computedPaths = geoJson.features.map((f) => ({
      id: f.properties.id,
      d: pathGen(f as unknown as GeoPermissibleObjects) || "",
    }));

    const computedCentroids = new Map<string, [number, number]>();
    for (const f of geoJson.features) {
      const c = pathGen.centroid(f as unknown as GeoPermissibleObjects);
      if (Array.isArray(c) && !Number.isNaN(c[0]) && !Number.isNaN(c[1])) {
        computedCentroids.set(f.properties.id, [
          Number(c[0].toFixed(2)),
          Number(c[1].toFixed(2)),
        ]);
      }
    }

    return { paths: computedPaths, centroids: computedCentroids };
  }, [geoJson]);

  const activeDistrict = hoveredId
    ? districtMap.get(hoveredId)
    : selectedId
    ? districtMap.get(selectedId)
    : null;

  return (
    <div className="relative rounded-[24px] border border-[#111111]/10 bg-[#FFFFFF] p-4 sm:p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F1F3F5]">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#0569A0]">
            {stateCode === "TS" ? "State 01" : "State 02"}
          </p>
          <h3 className="text-lg font-medium text-[#111111]">
            {stateCode === "TS" ? t("stateTS") : t("stateAP")}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.2).toFixed(1))))}
            aria-label="Zoom in map"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F3F5] text-[#111111] hover:bg-[#e5e9ee]"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.2).toFixed(1))))}
            aria-label="Zoom out map"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F3F5] text-[#111111] hover:bg-[#e5e9ee]"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset map zoom"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F3F5] text-[#111111] hover:bg-[#e5e9ee]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* GeoJSON SVG Map Viewport */}
      <div className="relative mt-3 overflow-auto rounded-2xl bg-[#F8FAFC] border border-[#111111]/6">
        <svg
          viewBox="0 0 460 410"
          role="img"
          aria-label={`${stateCode === "TS" ? "Telangana" : "Andhra Pradesh"} interactive district map`}
          style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
          className="w-full h-auto transition-transform duration-200 select-none"
        >
          {paths.map(({ id, d }) => {
            const dist = districtMap.get(id);
            if (!dist) return null;
            const isSelected = selectedId === id;
            const isHovered = hoveredId === id;

            const fill = isSelected
              ? "#D5FF63"
              : isHovered
              ? "#079FE0"
              : dist.leaderIdentified
              ? "#087FC1"
              : "#65D5F5";

            return (
              <g
                key={id}
                role="button"
                tabIndex={0}
                aria-label={`${lang === "te" ? dist.nameTe : dist.name} (${dist.mandals.length} ${t("mandals")})`}
                onClick={() => onSelectDistrict(dist)}
                onMouseEnter={() => setHoveredId(id)}
                onMouseLeave={() => setHoveredId(null)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectDistrict(dist);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <path
                  d={d}
                  fill={fill}
                  fillOpacity={isSelected || isHovered ? 0.95 : 0.72}
                  stroke={isSelected ? "#111111" : "#FFFFFF"}
                  strokeWidth={isSelected ? 2 : 1.2}
                  className="transition-colors duration-150"
                />
              </g>
            );
          })}

          {/* Actual District Names on Centroids (Never AP01/TS01 codes) */}
          {paths.map(({ id }) => {
            const dist = districtMap.get(id);
            const c = centroids.get(id);
            if (!dist || !c) return null;
            const isSelected = selectedId === id;
            const isHovered = hoveredId === id;
            const shortName = getDistrictMapLabel(id, dist.name, dist.nameTe, lang);
            return (
              <text
                key={`lbl-${id}`}
                x={c[0]}
                y={c[1]}
                textAnchor="middle"
                dominantBaseline="central"
                pointerEvents="none"
                style={{
                  paintOrder: "stroke",
                  stroke: isHovered ? "#079FE0" : "#FFFFFF",
                  strokeWidth: "2.2px",
                  strokeLinejoin: "round",
                }}
                className={`text-[6.2px] font-semibold ${
                  isSelected
                    ? "fill-[#111111]"
                    : isHovered
                    ? "fill-[#FFFFFF]"
                    : "fill-[#111111]"
                }`}
              >
                {shortName}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Live Hover / Selection Info Bar */}
      <div className="mt-3 min-h-[52px] rounded-xl bg-[#F1F3F5] px-3.5 py-2.5 flex items-center justify-between gap-2">
        {activeDistrict ? (
          <>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#111111] truncate">
                {lang === "te" ? activeDistrict.nameTe : activeDistrict.name}
              </p>
              <p className="text-xs text-[#595959] truncate">
                {lang === "te" ? activeDistrict.zoneTe : activeDistrict.zone} •{" "}
                {lang === "te" ? "కేంద్రం:" : "HQ:"}{" "}
                {getHqLabel(activeDistrict.hq, lang)}
              </p>
              {(activeDistrict.approvedLeaderName ||
                (activeDistrict.approvedLeaders &&
                  activeDistrict.approvedLeaders.length > 0)) && (
                <p className="mt-0.5 text-xs font-medium text-[#087A61] truncate">
                  {lang === "te" ? "నాయకుడు: " : "Leader: "}
                  {activeDistrict.approvedLeaderName ||
                    `${activeDistrict.approvedLeaders![0].name}${
                      activeDistrict.approvedLeaders![0].mandal
                        ? ` (${activeDistrict.approvedLeaders![0].mandal})`
                        : ""
                    }`}
                  {activeDistrict.approvedLeaders &&
                  activeDistrict.approvedLeaders.length > 1
                    ? ` +${activeDistrict.approvedLeaders.length - 1}`
                    : ""}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onSelectDistrict(activeDistrict)}
              className="shrink-0 rounded-full bg-[#D5FF63] px-3.5 py-1.5 text-xs font-medium text-[#111111]"
            >
              {activeDistrict.mandals.length} {t("mandals")}
            </button>
          </>
        ) : (
          <p className="text-xs text-[#595959]">{t("tapDistrictHint")}</p>
        )}
      </div>
    </div>
  );
}
