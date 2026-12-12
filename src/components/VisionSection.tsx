"use client";

import { Users, MessageSquare, BookOpen, TrendingUp } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

const PILLAR_ICONS = [Users, MessageSquare, BookOpen, TrendingUp];

export function VisionSection() {
  const { t } = useLang();

  const pillars = [
    {
      number: "01",
      title: t("vision1Title"),
      summary: t("vision1Summary"),
      detail: t("vision1Detail"),
    },
    {
      number: "02",
      title: t("vision2Title"),
      summary: t("vision2Summary"),
      detail: t("vision2Detail"),
    },
    {
      number: "03",
      title: t("vision3Title"),
      summary: t("vision3Summary"),
      detail: t("vision3Detail"),
    },
    {
      number: "04",
      title: t("vision4Title"),
      summary: t("vision4Summary"),
      detail: t("vision4Detail"),
    },
  ];

  return (
    <section id="vision" className="bg-[#FFFFFF] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
            {t("visionEyebrow")}
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-normal tracking-tight text-[#111111]">
            {t("visionHeading")}
          </h2>
          <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#595959]">
            {t("visionDesc")}
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
          {pillars.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            const isBlue = idx === 1;
            const isLime = idx === 3;
            const cardClasses = isBlue
              ? "aeline-blue-card text-[#FFFFFF] border-transparent"
              : isLime
              ? "bg-[#D5FF63] text-[#111111] border-transparent"
              : idx === 2
              ? "bg-[#F1F3F5] text-[#111111] border-transparent"
              : "bg-[#FFFFFF] text-[#111111] border-[#111111]/10 shadow-[0_12px_32px_-14px_rgba(17,17,17,0.08)]";

            return (
              <Reveal key={pillar.number} delay={idx * 0.06}>
                <article
                  className={`flex h-full flex-col justify-between rounded-[24px] border p-6 transition-transform duration-300 hover:-translate-y-0.5 ${cardClasses}`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
                          isBlue
                            ? "bg-white/20 text-white"
                            : isLime
                            ? "bg-[#111111]/10 text-[#111111]"
                            : "bg-[#FFFFFF] text-[#0569A0] border border-[#111111]/8"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`text-2xl font-light tracking-tight ${
                          isBlue ? "text-white/75" : "text-[#111111]/35"
                        }`}
                      >
                        {pillar.number}
                      </span>
                    </div>
                    <h3 className="mt-6 text-xl font-medium tracking-tight">
                      {pillar.title}
                    </h3>
                    <p
                      className={`mt-1.5 text-sm font-medium ${
                        isBlue
                          ? "text-white/90"
                          : isLime
                          ? "text-[#111111]/80"
                          : "text-[#0569A0]"
                      }`}
                    >
                      {pillar.summary}
                    </p>
                  </div>

                  <p
                    className={`mt-4 text-sm leading-relaxed ${
                      isBlue
                        ? "text-white/85"
                        : isLime
                        ? "text-[#111111]/80"
                        : "text-[#595959]"
                    }`}
                  >
                    {pillar.detail}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
