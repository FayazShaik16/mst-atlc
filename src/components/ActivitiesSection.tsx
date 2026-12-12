"use client";

import { Sparkles, Coffee, Lightbulb, MessageCircle, Calendar } from "lucide-react";
import { ACTIVITIES_LIST } from "@/data/siteContent";
import { TE_CONTENT } from "@/data/teContent";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

const ACTIVITY_ICONS = [Sparkles, Coffee, Lightbulb, MessageCircle, Calendar];

export function ActivitiesSection() {
  const { lang, t } = useLang();
  const list = lang === "te" ? TE_CONTENT.activities : ACTIVITIES_LIST;

  return (
    <section id="activities" className="bg-[#F8FAFC] py-16 sm:py-24 border-y border-[#F1F3F5]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
            {t("activitiesEyebrow")}
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-normal tracking-tight text-[#111111]">
            {t("activitiesHeading")}
          </h2>
          <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#595959]">
            {t("activitiesDesc")}
          </p>
        </Reveal>

        {/* Mobile: Horizontal snap-scroll; Tablet/Desktop: 3+2 Bento Grid */}
        <div className="mt-10 flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory md:grid md:grid-cols-6 md:overflow-visible md:pb-0">
          {list.map((item, idx) => {
            const Icon = ACTIVITY_ICONS[idx % ACTIVITY_ICONS.length];
            const spanClass = idx < 3 ? "md:col-span-2" : "md:col-span-3";
            const isLime = idx === 2;
            const isBlue = idx === 4;

            const cardStyle = isBlue
              ? "aeline-blue-card text-white border-transparent"
              : isLime
              ? "bg-[#D5FF63] text-[#111111] border-transparent"
              : "bg-[#FFFFFF] text-[#111111] border-[#111111]/8";

            return (
              <Reveal
                key={item.id}
                delay={idx * 0.05}
                className={`min-w-[82%] sm:min-w-[60%] md:min-w-0 snap-start ${spanClass}`}
              >
                <article className={`flex h-full flex-col rounded-[24px] border p-6 ${cardStyle}`}>
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
                        isBlue
                          ? "bg-white/20 text-white"
                          : isLime
                          ? "bg-[#111111]/10 text-[#111111]"
                          : "bg-[#F1F3F5] text-[#0569A0]"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p
                        className={`text-[11px] font-medium uppercase tracking-wider ${
                          isBlue
                            ? "text-white/80"
                            : isLime
                            ? "text-[#111111]/70"
                            : "text-[#0569A0]"
                        }`}
                      >
                        {item.subtitle}
                      </p>
                      <h3 className="text-lg font-medium">{item.title}</h3>
                    </div>
                  </div>
                  <p
                    className={`mt-4 text-sm leading-relaxed ${
                      isBlue
                        ? "text-white/90"
                        : isLime
                        ? "text-[#111111]/80"
                        : "text-[#595959]"
                    }`}
                  >
                    {item.description}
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
