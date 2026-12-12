"use client";

import { useLang } from "@/lib/i18n";

export function TrustStrip() {
  const { t } = useLang();

  const items = [
    { label: t("trust1Label"), value: t("trust1Value") },
    { label: t("trust2Label"), value: t("trust2Value") },
    { label: t("trust3Label"), value: t("trust3Value") },
    { label: t("trust4Label"), value: t("trust4Value") },
  ];

  return (
    <section
      id="trust-strip"
      aria-label="Initiative Baseline Summary"
      className="bg-[#FFFFFF] py-8 sm:py-10 border-b border-[#F1F3F5]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map((item, idx) => (
            <div
              key={item.label}
              className={`rounded-2xl p-4 sm:p-5 ${
                idx === 0
                  ? "bg-[#D5FF63] text-[#111111]"
                  : "bg-[#F1F3F5] text-[#111111]"
              }`}
            >
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#111111]/60">
                {item.label}
              </p>
              <p className="mt-1 text-sm sm:text-base font-medium text-[#111111]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
