"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { GeoDistrictRecord } from "@/lib/geoStats";
import { getLeadershipStats } from "@/lib/geoStats";
import { useLang } from "@/lib/i18n";

interface OverviewPresentationModalProps {
  open: boolean;
  onClose: () => void;
  districts: GeoDistrictRecord[];
  onJumpToMap: () => void;
}

export function OverviewPresentationModal({
  open,
  onClose,
  districts,
  onJumpToMap,
}: OverviewPresentationModalProps) {
  const { lang, t } = useLang();
  const [slide, setSlide] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const stats = getLeadershipStats(districts);

  const slides = [
    {
      eyebrow: "MST-ATLC Statewide Overview",
      title: lang === "te" ? "ఒకే కుటుంబం. ఒకే దృష్టి." : "One Family. One Vision.",
      body: `Connecting ${stats.totalStates} states, ${stats.totalDistricts} districts, and ${stats.totalMandals} mandals across Andhra Pradesh and Telangana.`,
    },
    {
      eyebrow: t("stateAP"),
      title: `${stats.apDistricts} ${t("districts")} • ${stats.apMandals} ${t("mandals")}`,
      body: `${t("districtLeader")}: ${stats.apDistIdentified} ${t("identified")} / ${stats.apDistVacant} ${t("vacant")}. ${t("mandalLeadersPend")}: ${stats.apMandalPending}.`,
    },
    {
      eyebrow: t("stateTS"),
      title: `${stats.tsDistricts} ${t("districts")} • ${stats.tsMandals} ${t("mandals")}`,
      body: `${t("districtLeader")}: ${stats.tsDistIdentified} ${t("identified")} / ${stats.tsDistVacant} ${t("vacant")}. ${t("mandalLeadersPend")}: ${stats.tsMandalPending}.`,
    },
    {
      eyebrow: "Combined Live Totals",
      title: `${stats.totalDistricts} ${t("districts")} • ${stats.totalMandals} ${t("mandals")}`,
      body: `Derived directly from the central dataset. Explore the interactive GeoJSON maps or searchable directory to inspect any district.`,
    },
  ];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setSlide((s) => Math.min(slides.length - 1, s + 1));
      if (e.key === "ArrowLeft") setSlide((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, slides.length]);

  if (!open) return null;

  const current = slides[slide];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Statewide Overview Presentation"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/75 backdrop-blur-md p-4"
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX === null) return;
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (diff < -50) setSlide((s) => Math.min(slides.length - 1, s + 1));
        if (diff > 50) setSlide((s) => Math.max(0, s - 1));
        setTouchStartX(null);
      }}
    >
      <div className="w-full max-w-3xl rounded-[28px] aeline-blue-card p-6 sm:p-10 text-white shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
            {slide + 1} / {slides.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!document.fullscreenElement) {
                  document.documentElement.requestFullscreen?.().catch(() => null);
                } else {
                  document.exitFullscreen?.().catch(() => null);
                }
              }}
              aria-label="Toggle fullscreen"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/20 hover:bg-white/30"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close overview deck"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/20 hover:bg-white/30"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full bg-[#D5FF63] transition-all duration-300"
            style={{ width: `${((slide + 1) / slides.length) * 100}%` }}
          />
        </div>

        <div className="my-10 sm:my-14">
          <p className="text-xs font-medium uppercase tracking-widest text-[#D5FF63]">
            {current.eyebrow}
          </p>
          <h3 className="mt-3 text-3xl sm:text-4xl font-light tracking-tight text-white">
            {current.title}
          </h3>
          <p className="mt-4 text-base sm:text-lg text-white/90 leading-relaxed">
            {current.body}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={slide === 0}
              onClick={() => setSlide((s) => Math.max(0, s - 1))}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-white/20 px-4 text-sm disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              {t("prev")}
            </button>
            <button
              type="button"
              disabled={slide === slides.length - 1}
              onClick={() => setSlide((s) => Math.min(slides.length - 1, s + 1))}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[#D5FF63] px-5 text-sm font-medium text-[#111111] disabled:opacity-40"
            >
              {t("next")}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onJumpToMap();
            }}
            className="min-h-[44px] rounded-full border border-white/40 px-4 text-xs font-medium text-white hover:bg-white/15"
          >
            Jump to Interactive Maps
          </button>
        </div>
      </div>
    </div>
  );
}
