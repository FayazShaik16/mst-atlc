"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Network } from "lucide-react";
import {
  LEADERSHIP_NETWORK_GROUPS,
  type NetworkGroup,
} from "@/data/siteContent";
import { TE_CONTENT } from "@/data/teContent";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

export function LeadershipNetworkSection() {
  const { lang, t } = useLang();
  const groups = (
    lang === "te" ? TE_CONTENT.networkGroups : LEADERSHIP_NETWORK_GROUPS
  ) as unknown as NetworkGroup[];
  const [selectedId, setSelectedId] = useState<string>(LEADERSHIP_NETWORK_GROUPS[0].id);
  const activeGroup = groups.find((g) => g.id === selectedId) ?? groups[0];

  return (
    <section id="network" className="bg-[#F8FAFC] py-16 sm:py-24 border-y border-[#F1F3F5]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#D5FF63] px-3.5 py-1 text-xs font-medium text-[#111111]">
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            {t("networkBadge")}
          </div>
          <h2 className="mt-3 text-2xl sm:text-4xl font-normal tracking-tight text-[#111111]">
            {t("networkHeading")}
          </h2>
          <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#595959]">
            {t("networkDesc")}
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Interactive Conceptual Node Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {groups.map((group) => {
              const isSelected = activeGroup.id === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setSelectedId(group.id)}
                  aria-pressed={isSelected}
                  className={`text-left rounded-[22px] p-5 transition-all min-h-[96px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087FC1] ${
                    group.id === "wider" ? "sm:col-span-2" : ""
                  } ${
                    isSelected
                      ? "aeline-blue-card text-white shadow-[0_18px_36px_-14px_rgba(8,127,193,0.45)]"
                      : "border border-[#111111]/8 bg-[#FFFFFF] text-[#111111] hover:bg-[#F1F3F5]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-medium uppercase tracking-wider ${
                        isSelected ? "text-[#D5FF63]" : "text-[#0569A0]"
                      }`}
                    >
                      {lang === "te" ? group.roleType : `${group.roleType} • Conceptual`}
                    </span>
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        isSelected ? "bg-[#D5FF63]" : "bg-[#111111]/15"
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2 text-base sm:text-lg font-medium">
                    {group.title}
                  </h3>
                  <p
                    className={`mt-1 text-xs sm:text-sm line-clamp-2 ${
                      isSelected ? "text-white/85" : "text-[#595959]"
                    }`}
                  >
                    {group.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Node Inspection Panel (Clean White Card) */}
          <div className="lg:col-span-5 rounded-[24px] border border-[#111111]/10 bg-[#FFFFFF] p-6 shadow-xs">
            <p className="text-xs font-medium uppercase tracking-widest text-[#0569A0]">
              {t("networkSelectedLabel")}
            </p>
            <h3 className="mt-2 text-xl sm:text-2xl font-medium tracking-tight text-[#111111]">
              {activeGroup.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#595959]">
              {activeGroup.description}
            </p>

            <div className="mt-5 space-y-2.5">
              {activeGroup.items.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-xl bg-[#F1F3F5] px-4 py-3 text-sm font-medium text-[#111111]"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#087FC1]" aria-hidden="true" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mandatory Verbatim PRD Disclaimer (Sparing Charcoal Contrast Strip) */}
        <div
          role="note"
          aria-label="Conceptual Structure Disclaimer"
          className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#171717] p-4 sm:p-5 text-sm text-[#FFFFFF]"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-[#D5FF63] mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong className="font-medium text-[#D5FF63]">
                {t("networkDisclaimerLabel")}
              </strong>{" "}
              {t("networkDisclaimerText")}
            </p>
          </div>
          <Link
            href="/join-us"
            className="inline-flex shrink-0 min-h-[44px] items-center gap-1.5 rounded-full bg-[#D5FF63] px-5 text-xs font-semibold text-[#111111] hover:bg-[#e1ff85]"
          >
            {t("networkCta")}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
