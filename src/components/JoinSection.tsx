"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

export function JoinSection() {
  const { t } = useLang();

  return (
    <section id="join" className="bg-[#F8FAFC] py-16 sm:py-24 border-t border-[#F1F3F5]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="rounded-[28px] bg-[#FFFFFF] border border-[#111111]/10 p-8 sm:p-12 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between shadow-xs">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
                {t("joinBannerEyebrow")}
              </p>
              <h2 className="mt-2 text-2xl sm:text-4xl font-normal tracking-tight text-[#111111]">
                {t("joinBannerHeading")}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#595959]">
                {t("joinBannerDesc")}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/join-us"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#D5FF63] px-7 text-base font-medium text-[#111111] transition-colors hover:bg-[#e1ff85]"
              >
                {t("joinBannerCta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
