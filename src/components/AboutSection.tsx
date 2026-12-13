"use client";

import Link from "next/link";
import { ArrowRight, Building2, MapPin, ShieldCheck, Users } from "lucide-react";
import { ABOUT_CONTENT } from "@/data/siteContent";
import { TE_CONTENT } from "@/data/teContent";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

const LEVEL_ICONS = [ShieldCheck, Building2, MapPin, Users];

interface AboutSectionProps {
  override?: Record<string, unknown>;
}

export function AboutSection({ override }: AboutSectionProps) {
  const { lang, t } = useLang();
  const base = lang === "te" ? TE_CONTENT.about : ABOUT_CONTENT;

  const heading =
    lang === "en" && typeof override?.heading === "string" && override.heading.trim()
      ? override.heading
      : base.heading;
  const paragraphs =
    lang === "en" && Array.isArray(override?.paragraphs)
      ? (override.paragraphs as string[])
      : [...base.paragraphs];
  const beliefHeading =
    lang === "en" && typeof override?.beliefHeading === "string" && override.beliefHeading.trim()
      ? override.beliefHeading
      : base.beliefHeading;
  const beliefStatement =
    lang === "en" &&
    typeof override?.beliefStatement === "string" &&
    override.beliefStatement.trim()
      ? override.beliefStatement
      : base.beliefStatement;
  const commitmentParagraph =
    lang === "en" &&
    typeof override?.commitmentParagraph === "string" &&
    override.commitmentParagraph.trim()
      ? override.commitmentParagraph
      : base.commitmentParagraph;

  return (
    <section id="about" className="bg-[#FFFFFF] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          <Reveal className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
                {base.eyebrow}
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]">
                {heading}
              </h2>
            </div>

            <div className="rounded-[24px] border-l-4 border-[#087FC1] bg-[#F8FAFC] p-5 sm:p-6">
              <p className="text-xs font-medium uppercase tracking-wider text-[#0569A0]">
                {beliefHeading}
              </p>
              <blockquote className="mt-2 text-base sm:text-lg font-medium leading-relaxed text-[#111111]">
                &ldquo;{beliefStatement}&rdquo;
              </blockquote>
            </div>

            {/* 4 Leadership Levels */}
            <div className="grid grid-cols-2 gap-3">
              {base.levels.map((level, idx) => {
                const Icon = LEVEL_ICONS[idx % LEVEL_ICONS.length];
                return (
                  <div
                    key={level}
                    className="rounded-2xl bg-[#F1F3F5] p-3.5 flex items-center gap-2.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#0569A0]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-medium text-[#111111]">{level}</span>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl bg-[#D5FF63] p-5 text-[#111111] space-y-1">
              {base.closingLines.map((line) => (
                <p key={line} className="text-sm sm:text-base font-semibold">
                  {line}
                </p>
              ))}
            </div>

            <div>
              <Link
                href="/join-us"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#087FC1] px-6 text-sm font-medium text-white hover:bg-[#06699F]"
              >
                {t("aboutCta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="lg:col-span-7 space-y-4">
            {paragraphs.map((para, idx) => (
              <Reveal key={idx} delay={idx * 0.04}>
                <div className="rounded-[22px] bg-[#F8FAFC] border border-[#111111]/6 p-5 sm:p-6">
                  <p className="text-sm sm:text-base leading-relaxed text-[#171717]">
                    {para}
                  </p>
                </div>
              </Reveal>
            ))}

            <Reveal delay={0.2}>
              <div className="rounded-[22px] aeline-blue-card p-5 sm:p-6 text-white">
                <p className="text-sm sm:text-base leading-relaxed text-white">
                  {commitmentParagraph}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
