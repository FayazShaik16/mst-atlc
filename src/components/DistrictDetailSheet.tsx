"use client";

import { useEffect } from "react";
import { ArrowLeft, X, MapPin } from "lucide-react";
import type { GeoDistrictRecord } from "@/lib/geoStats";
import { useLang } from "@/lib/i18n";
import { getHqLabel, getMandalLabel } from "@/data/mandalsTe";

interface DistrictDetailSheetProps {
  district: GeoDistrictRecord | null;
  searchQuery?: string;
  onClose: () => void;
}

export function DistrictDetailSheet({
  district,
  searchQuery = "",
  onClose,
}: DistrictDetailSheetProps) {
  const { lang, t } = useLang();

  useEffect(() => {
    if (!district) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [district, onClose]);

  if (!district) return null;

  const req = district.mandals.length;
  const idCount = district.mandalLeadersIdentified;
  const pend = Math.max(0, req - idCount);
  const q = searchQuery.trim().toLowerCase();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${district.name} District Details`}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-[#171717]/45 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[92svh] sm:max-h-[86vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[#FFFFFF] shadow-2xl overflow-hidden safe-bottom">
        {/* Header */}
        <div className="aeline-blue-card p-5 sm:p-6 text-white shrink-0">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white/20 px-3.5 text-xs font-medium text-white hover:bg-white/30"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {t("backToOverview")}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close district details"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-[#D5FF63] px-3 py-0.5 font-medium text-[#111111]">
              {district.state === "AP" ? t("stateAP") : t("stateTS")}
            </span>
            <span className="rounded-full bg-white/20 px-3 py-0.5 text-white">
              {lang === "te" ? district.zoneTe : district.zone}
            </span>
          </div>

          <h3 className="mt-2 text-2xl sm:text-3xl font-normal tracking-tight text-white">
            {lang === "te" ? `${district.nameTe} (${district.name})` : district.name}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs sm:text-sm text-white/85">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {lang === "te" ? "కేంద్రం:" : "HQ:"} {getHqLabel(district.hq, lang)} •{" "}
              {district.mandals.length} {t("mandals")}
            </span>
          </p>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Approved Leadership Snapshot */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#111111]/8 p-3.5">
              <p className="text-[11px] font-medium text-[#595959]">
                {t("districtLeader")}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#111111]">
                {district.approvedLeaderName
                  ? district.approvedLeaderName
                  : district.leaderIdentified
                  ? t("identified")
                  : t("vacant")}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#111111]/8 p-3.5">
              <p className="text-[11px] font-medium text-[#595959]">
                {t("mandalLeadersReq")}
              </p>
              <p className="mt-1 text-lg font-semibold text-[#0569A0]">{req}</p>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#111111]/8 p-3.5">
              <p className="text-[11px] font-medium text-[#595959]">
                {t("mandalLeadersId")}
              </p>
              <p className="mt-1 text-lg font-semibold text-[#111111]">{idCount}</p>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#111111]/8 p-3.5">
              <p className="text-[11px] font-medium text-[#595959]">
                {t("mandalLeadersPend")}
              </p>
              <p className="mt-1 text-lg font-semibold text-[#111111]">{pend}</p>
            </div>
          </div>

          {district.approvedLeaders && district.approvedLeaders.length > 0 && (
            <div className="rounded-2xl border border-[#087A61]/20 bg-[#F8FAFC] p-4 space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#087A61]">
                {lang === "te" ? "ఆమోదించబడిన నాయకులు" : "Approved Leaders"}
              </h4>
              <div className="flex flex-wrap gap-2">
                {district.approvedLeaders.map((leader, idx) => (
                  <span
                    key={`${leader.name}-${leader.mandal}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#111111]/10 px-3 py-1 text-xs font-medium text-[#111111]"
                  >
                    <span>{leader.name}</span>
                    {leader.mandal && (
                      <span className="text-[#595959]">• {leader.mandal}</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Complete Mandal Roster */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h4 className="text-sm font-semibold text-[#111111]">
                {t("completeMandalRoster")} ({district.mandals.length})
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {district.mandals.map((mandal, idx) => {
                const label = getMandalLabel(mandal, lang);
                const matched =
                  q &&
                  (mandal.toLowerCase().includes(q) ||
                    label.toLowerCase().includes(q));
                return (
                  <div
                    key={mandal}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs sm:text-sm ${
                      matched
                        ? "bg-[#D5FF63] text-[#111111] font-medium"
                        : "bg-[#F1F3F5] text-[#111111]"
                    }`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FFFFFF] text-[11px] font-semibold text-[#0569A0]">
                      {idx + 1}
                    </span>
                    <span className="truncate">{label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
