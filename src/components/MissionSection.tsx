"use client";

import {
  Users,
  Handshake,
  Award,
  Globe2,
  Lightbulb,
  ClipboardCheck,
  TrendingUp,
} from "lucide-react";
import { MISSION_CONTENT, type MissionObjective } from "@/data/siteContent";
import { TE_CONTENT } from "@/data/teContent";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

const MISSION_ICONS = [
  Users,
  Handshake,
  Award,
  Globe2,
  Lightbulb,
  ClipboardCheck,
  TrendingUp,
];

interface MissionSectionProps {
  override?: Record<string, unknown>;
}

export function MissionSection({ override }: MissionSectionProps) {
  const { lang } = useLang();
  const base = lang === "te" ? TE_CONTENT.mission : MISSION_CONTENT;

  const eyebrow = base.eyebrow;
  const heading =
    lang === "en" && typeof override?.heading === "string" && override.heading.trim()
      ? override.heading
      : base.heading;
  const intro =
    lang === "en" && typeof override?.intro === "string" && override.intro.trim()
      ? override.intro
      : base.intro;
  const objectives: MissionObjective[] =
    lang === "en" && Array.isArray(override?.objectives)
      ? (override.objectives as MissionObjective[])
      : [...base.objectives];

  return (
    <section id="mission" className="bg-[#F8FAFC] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
            {eyebrow}
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]">
            {heading}
          </h2>
          <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#595959]">
            {intro}
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
          {objectives.map((item, idx) => {
            const Icon = MISSION_ICONS[idx % MISSION_ICONS.length];
            const isBlue = idx === 1;
            const isLime = idx === 6;
            const cardClasses = isBlue
              ? "aeline-blue-card text-[#FFFFFF] border-transparent"
              : isLime
              ? "bg-[#D5FF63] text-[#111111] border-transparent lg:col-span-3"
              : "bg-[#FFFFFF] text-[#111111] border-[#111111]/8 shadow-[0_12px_32px_-14px_rgba(17,17,17,0.06)]";

            return (
              <Reveal
                key={item.number}
                delay={idx * 0.05}
                className={isLime ? "sm:col-span-2 lg:col-span-3" : undefined}
              >
                <article
                  className={`flex h-full flex-col justify-between rounded-[24px] border p-6 transition-transform duration-300 hover:-translate-y-0.5 ${cardClasses}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
                        isBlue
                          ? "bg-white/20 text-white"
                          : isLime
                          ? "bg-[#111111]/10 text-[#111111]"
                          : "bg-[#F8FAFC] text-[#0569A0] border border-[#111111]/8"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span
                      className={`text-xl font-semibold tracking-tight ${
                        isBlue ? "text-white/80" : "text-[#111111]/35"
                      }`}
                    >
                      0{item.number}
                    </span>
                  </div>

                  <div className="mt-5">
                    <h3 className="text-lg sm:text-xl font-medium tracking-tight">
                      {item.number}. {item.title}
                    </h3>
                    <p
                      className={`mt-2 text-sm sm:text-base leading-relaxed ${
                        isBlue
                          ? "text-white/90"
                          : isLime
                          ? "text-[#111111]/85"
                          : "text-[#595959]"
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
