"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ASPIRATION_CONTENT } from "@/data/siteContent";
import { TE_CONTENT } from "@/data/teContent";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

interface AspirationSectionProps {
  override?: Record<string, unknown>;
}

export function AspirationSection({ override }: AspirationSectionProps) {
  const { lang } = useLang();
  const base = lang === "te" ? TE_CONTENT.aspiration : ASPIRATION_CONTENT;

  const eyebrow = base.eyebrow;
  const heading =
    lang === "en" && typeof override?.heading === "string" && override.heading.trim()
      ? override.heading
      : base.heading;
  const intro =
    lang === "en" && typeof override?.intro === "string" && override.intro.trim()
      ? override.intro
      : base.intro;
  const aspirations =
    lang === "en" && Array.isArray(override?.aspirations)
      ? (override.aspirations as string[])
      : [...base.aspirations];
  const concludingStatement =
    lang === "en" &&
    typeof override?.concludingStatement === "string" &&
    override.concludingStatement.trim()
      ? override.concludingStatement
      : base.concludingStatement;

  return (
    <section id="aspiration" className="bg-[#FFFFFF] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
              {eyebrow}
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]">
              {heading}
            </h2>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#595959]">
              {intro}
            </p>
          </div>

          <div
            aria-label="Organisational Structure"
            className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#F8FAFC] border border-[#111111]/8 px-4 py-3"
          >
            {base.levels.map((level, idx) => (
              <span key={level} className="inline-flex items-center gap-2">
                <span className="rounded-full bg-[#FFFFFF] border border-[#087FC1]/20 px-3 py-1 text-xs font-semibold text-[#0569A0]">
                  {level}
                </span>
                {idx < base.levels.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-[#858585]" aria-hidden="true" />
                )}
              </span>
            ))}
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {aspirations.map((item, idx) => (
            <Reveal key={idx} delay={idx * 0.05}>
              <div className="flex h-full items-start gap-3.5 rounded-[22px] bg-[#F1F3F5] p-5 sm:p-6">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D5FF63] text-[#111111]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="text-sm sm:text-base leading-relaxed font-medium text-[#111111]">
                  {item}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.12} className="mt-8">
          <div className="rounded-[28px] aeline-blue-card p-6 sm:p-8 text-center text-white shadow-[0_20px_50px_-15px_rgba(8,127,193,0.28)]">
            <p className="mx-auto max-w-3xl text-base sm:text-xl leading-relaxed font-normal text-white">
              {concludingStatement}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
