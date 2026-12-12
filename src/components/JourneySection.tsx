"use client";

import { JOURNEY_STAGES } from "@/data/siteContent";
import { TE_CONTENT } from "@/data/teContent";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

export function JourneySection() {
  const { lang, t } = useLang();
  const stages = lang === "te" ? TE_CONTENT.journeyStages : JOURNEY_STAGES;

  return (
    <section id="journey" className="bg-[#FFFFFF] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
            {t("journeyEyebrow")}
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-normal tracking-tight text-[#111111]">
            {t("journeyHeading")}
          </h2>
          <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#595959]">
            {t("journeyDesc")}
          </p>
        </Reveal>

        {/* Mobile: Vertical Left-Rail Timeline; Desktop: 4-Stage Horizontal Track */}
        <div className="mt-10 relative border-l-2 border-[#087FC1]/25 pl-6 space-y-6 lg:border-l-0 lg:pl-0 lg:space-y-0 lg:grid lg:grid-cols-4 lg:gap-5">
          {stages.map((stage, idx) => (
            <Reveal key={stage.stage} delay={idx * 0.07}>
              <div
                className={`relative h-full rounded-[24px] p-6 ${
                  idx === 3
                    ? "bg-[#171717] text-[#FFFFFF]"
                    : "bg-[#F1F3F5] text-[#111111]"
                }`}
              >
                {/* Mobile timeline dot */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-7 h-3.5 w-3.5 rounded-full border-2 border-[#FFFFFF] bg-[#087FC1] lg:hidden"
                />
                <p
                  className={`text-xs font-medium uppercase tracking-widest ${
                    idx === 3 ? "text-[#D5FF63]" : "text-[#0569A0]"
                  }`}
                >
                  {stage.stage}
                </p>
                <h3 className="mt-2 text-xl font-medium tracking-tight">
                  {stage.title}
                </h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    idx === 3 ? "text-white/80" : "text-[#595959]"
                  }`}
                >
                  {stage.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
