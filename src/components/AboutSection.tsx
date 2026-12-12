"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Sprout } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

const PRINCIPLE_ICONS = [Sparkles, ShieldCheck, Sprout];

export function AboutSection() {
  const { t } = useLang();

  const principles = [
    { title: t("aboutP1Title"), description: t("aboutP1Desc") },
    { title: t("aboutP2Title"), description: t("aboutP2Desc") },
    { title: t("aboutP3Title"), description: t("aboutP3Desc") },
  ];

  return (
    <section id="about" className="bg-[#FFFFFF] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          <Reveal className="lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
              {t("aboutEyebrow")}
            </p>
            <h2 className="mt-2 text-2xl sm:text-4xl font-normal tracking-tight text-[#111111]">
              {t("aboutHeading")}
            </h2>
            <blockquote className="mt-6 rounded-[24px] border-l-4 border-[#087FC1] bg-[#F8FAFC] p-5 sm:p-6 text-base sm:text-lg font-normal leading-relaxed text-[#111111]">
              &ldquo;{t("aboutQuote")}&rdquo;
            </blockquote>
            <p className="mt-4 text-sm leading-relaxed text-[#595959]">
              {t("aboutNote")}
            </p>
            <div className="mt-6">
              <Link
                href="/join-us"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#D5FF63] px-6 text-sm font-medium text-[#111111] hover:bg-[#e1ff85]"
              >
                {t("aboutCta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            {principles.map((item, idx) => {
              const Icon = PRINCIPLE_ICONS[idx % PRINCIPLE_ICONS.length];
              return (
                <Reveal key={item.title} delay={idx * 0.06}>
                  <div className="flex gap-4 rounded-[22px] bg-[#F1F3F5] p-5 sm:p-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFFFFF] text-[#0569A0] shadow-xs">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-medium text-[#111111]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#595959]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
