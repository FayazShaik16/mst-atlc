"use client";

import { Compass, Layers, Sparkles } from "lucide-react";
import { VISION_CONTENT } from "@/data/siteContent";
import { TE_CONTENT } from "@/data/teContent";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

interface VisionSectionProps {
  override?: Record<string, unknown>;
}

export function VisionSection({ override }: VisionSectionProps) {
  const { lang } = useLang();
  const base = lang === "te" ? TE_CONTENT.vision : VISION_CONTENT;

  const eyebrow = base.eyebrow;
  const heading =
    lang === "en" && typeof override?.heading === "string" && override.heading.trim()
      ? override.heading
      : base.heading;
  const primaryStatement =
    lang === "en" &&
    typeof override?.primaryStatement === "string" &&
    override.primaryStatement.trim()
      ? override.primaryStatement
      : base.primaryStatement;
  const supportingParagraphs =
    lang === "en" && Array.isArray(override?.supportingParagraphs)
      ? (override.supportingParagraphs as string[])
      : base.supportingParagraphs;

  return (
    <section id="vision" className="bg-[#FFFFFF] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start">
          <Reveal className="lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
              {eyebrow}
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]">
              {heading}
            </h2>

            <div className="mt-6 rounded-[28px] aeline-blue-card p-6 sm:p-8 text-[#FFFFFF] shadow-[0_20px_50px_-15px_rgba(8,127,193,0.28)]">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D5FF63] text-[#111111]">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 text-base sm:text-lg leading-relaxed font-normal text-white">
                {primaryStatement}
              </p>
            </div>
          </Reveal>

          <div className="lg:col-span-7 space-y-5 lg:pt-8">
            {supportingParagraphs.map((para, idx) => {
              const Icon = idx === 0 ? Layers : Sparkles;
              return (
                <Reveal key={idx} delay={idx * 0.08}>
                  <article className="rounded-[24px] border border-[#111111]/8 bg-[#F8FAFC] p-6 sm:p-7 flex gap-4 items-start">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFFFFF] text-[#0569A0] border border-[#111111]/8 shadow-xs">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="text-base sm:text-lg leading-relaxed text-[#171717]">
                      {para}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
