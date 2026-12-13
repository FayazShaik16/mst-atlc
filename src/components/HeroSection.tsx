"use client";

import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { HERO_CONTENT } from "@/data/siteContent";
import { useLang } from "@/lib/i18n";

interface HeroSectionProps {
  override?: Record<string, unknown>;
}

export function HeroSection({ override }: HeroSectionProps) {
  const { lang, t } = useLang();

  const mainHeadline =
    lang === "en" && typeof override?.headline === "string" && override.headline.trim()
      ? override.headline
      : t("heroMainHeadline");
  const supportingHeadline =
    lang === "en" && typeof override?.supporting === "string" && override.supporting.trim()
      ? override.supporting
      : t("heroSupportingHeadline");
  const description =
    lang === "en" && typeof override?.description === "string" && override.description.trim()
      ? override.description
      : t("heroSubtitle");
  const closing =
    lang === "en" && typeof override?.closing === "string" && override.closing.trim()
      ? override.closing
      : t("heroClosingStatement");

  const heroCards = [
    {
      id: "venue",
      eyebrow: t("heroCard1Eyebrow"),
      value: t("heroCard1Value"),
      meta: t("heroCard1Meta"),
    },
    {
      id: "dates",
      eyebrow: t("heroCard2Eyebrow"),
      value: t("heroCard2Value"),
      meta: t("heroCard2Meta"),
    },
    {
      id: "states",
      eyebrow: t("heroCard3Eyebrow"),
      value: t("heroCard3Value"),
      meta: t("heroCard3Meta"),
    },
    {
      id: "registration",
      eyebrow: t("heroCard4Eyebrow"),
      value: t("heroCard4Value"),
      meta: t("heroCard4Meta"),
    },
  ];

  return (
    <section id="home" className="bg-[#FFFFFF] p-2 sm:p-4 pt-2 sm:pt-4">
      <div className="relative min-h-[calc(100svh-16px)] sm:min-h-[calc(100svh-32px)] w-full overflow-hidden rounded-[28px] sm:rounded-[36px] aeline-hero-sky pt-24 pb-12 sm:pt-32 sm:pb-16 flex flex-col justify-between">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-cloud-float absolute -top-20 left-1/2 h-[320px] w-[620px] -translate-x-1/2 rounded-full bg-[#65D5F5]/30 blur-[90px]" />

          <svg
            viewBox="0 0 500 320"
            className="animate-cloud-float absolute -left-24 bottom-8 w-[340px] sm:w-[480px] opacity-85"
            style={{ animationDelay: "1s" }}
          >
            <defs>
              <linearGradient id="cloudLeft" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#E6F7FD" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            <g fill="url(#cloudLeft)">
              <circle cx="120" cy="210" r="85" />
              <circle cx="210" cy="175" r="105" />
              <circle cx="315" cy="210" r="90" />
              <circle cx="395" cy="245" r="65" />
              <rect x="40" y="210" width="400" height="110" rx="55" />
            </g>
          </svg>

          <svg
            viewBox="0 0 500 320"
            className="animate-cloud-float absolute -right-24 bottom-10 w-[340px] sm:w-[500px] opacity-85"
            style={{ animationDelay: "3s" }}
          >
            <defs>
              <linearGradient id="cloudRight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#E6F7FD" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            <g fill="url(#cloudRight)">
              <circle cx="110" cy="240" r="70" />
              <circle cx="200" cy="195" r="95" />
              <circle cx="305" cy="168" r="110" />
              <circle cx="400" cy="215" r="85" />
              <rect x="60" y="210" width="410" height="110" rx="55" />
            </g>
          </svg>

          <div className="absolute -bottom-12 inset-x-0 h-44 sm:h-56 bg-gradient-to-t from-[#FFFFFF] via-[#FFFFFF]/75 to-transparent" />
          <div className="absolute -bottom-8 left-1/4 h-40 w-80 rounded-full bg-white/80 blur-2xl" />
          <div className="absolute -bottom-8 right-1/4 h-40 w-80 rounded-full bg-white/80 blur-2xl" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-8 text-center my-auto pt-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/18 px-3.5 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#D5FF63]" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-normal text-white">
              {t("informalStatusBadge")}
            </span>
          </div>

          <p className="mt-5 text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-white/90">
            {supportingHeadline || HERO_CONTENT.supportingHeadline}
          </p>

          <h1 className="mx-auto mt-3 max-w-4xl text-[1.65rem] leading-[1.15] font-light tracking-[-0.02em] text-[#FFFFFF] sm:text-5xl lg:text-[4rem] break-words">
            {mainHeadline || HERO_CONTENT.mainHeadline}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed font-normal text-white/92 sm:text-lg">
            {description || HERO_CONTENT.description}
          </p>

          <p className="mt-3 text-sm sm:text-base font-medium text-[#D5FF63]">
            {closing || HERO_CONTENT.closingStatement}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3">
            <Link
              href="/about"
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-white/45 bg-white/18 px-6 text-sm sm:text-base font-normal text-white backdrop-blur-md transition-colors hover:bg-white/28 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              {t("heroExploreAptlcCta")}
            </Link>

            <Link
              href="/join-us"
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#D5FF63] px-7 text-base font-medium text-[#111111] shadow-lg shadow-[#087FC1]/25 transition-all hover:bg-[#e1ff85] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              {t("heroPrimaryCta")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/leadership"
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-white/45 bg-white/18 px-6 text-sm sm:text-base font-normal text-white backdrop-blur-md transition-colors hover:bg-white/28 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t("heroExploreNetworkCta")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="relative z-10 mx-auto mt-10 w-full max-w-5xl px-3 sm:px-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {heroCards.map((panel, idx) => (
              <div
                key={panel.id}
                className="min-w-0 rounded-2xl border border-white/35 bg-[#065A8C]/85 backdrop-blur-md p-4 text-left text-white shadow-[0_16px_36px_-12px_rgba(6,55,90,0.45)] transition-transform duration-300 hover:-translate-y-0.5"
                style={{
                  transform:
                    idx === 1
                      ? "translateY(-4px)"
                      : idx === 2
                      ? "translateY(4px)"
                      : undefined,
                }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D5FF63]">
                  {panel.eyebrow}
                </p>
                <p className="mt-1 text-base sm:text-lg font-semibold tracking-tight text-[#FFFFFF] break-words">
                  {panel.value}
                </p>
                <p className="mt-0.5 text-xs text-white/90 break-words">{panel.meta}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
