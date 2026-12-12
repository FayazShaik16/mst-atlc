"use client";

import { CheckCircle2, Clock } from "lucide-react";
import { RETREAT_CONFIRMED, RETREAT_PENDING, type RetreatFact } from "@/data/siteContent";
import { TE_CONTENT } from "@/data/teContent";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

interface RetreatSectionProps {
  confirmed?: RetreatFact[];
  pending?: RetreatFact[];
}

export function RetreatSection({
  confirmed = RETREAT_CONFIRMED,
  pending = RETREAT_PENDING,
}: RetreatSectionProps) {
  const { lang, t } = useLang();
  const shownConfirmed = lang === "te" ? TE_CONTENT.retreatConfirmed : confirmed;
  const shownPending = lang === "te" ? TE_CONTENT.retreatPending : pending;

  return (
    <section id="retreat" className="bg-[#FFFFFF] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
            {t("retreatEyebrow")}
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-normal tracking-tight text-[#111111]">
            {t("retreatHeading")}
          </h2>
          <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#595959]">
            {t("retreatDesc")}
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-[28px] aeline-blue-card p-6 sm:p-8 text-[#FFFFFF] shadow-[0_20px_50px_-15px_rgba(8,127,193,0.3)]">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#D5FF63] px-3.5 py-1 text-xs font-medium text-[#111111]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {t("retreatConfirmedBadge")}
              </div>

              <dl className="mt-6 space-y-4">
                {shownConfirmed.map((fact) => (
                  <div
                    key={fact.label}
                    className="border-b border-white/20 pb-3.5 last:border-none last:pb-0"
                  >
                    <dt className="text-xs font-medium uppercase tracking-wider text-white/75">
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-sm sm:text-base font-medium text-white">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="h-full rounded-[28px] bg-[#F1F3F5] p-6 sm:p-8 text-[#111111] flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-3.5 py-1 text-xs font-medium text-[#111111] border border-[#111111]/10">
                  <Clock className="h-4 w-4 text-[#0569A0]" aria-hidden="true" />
                  {t("retreatPendingBadge")}
                </div>

                <dl className="mt-6 space-y-4">
                  {shownPending.map((fact) => (
                    <div
                      key={fact.label}
                      className="border-b border-[#111111]/10 pb-3.5 last:border-none last:pb-0"
                    >
                      <dt className="text-xs font-medium uppercase tracking-wider text-[#595959]">
                        {fact.label}
                      </dt>
                      <dd className="mt-1 text-sm sm:text-base font-normal text-[#111111]">
                        {fact.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <p className="mt-6 rounded-2xl bg-[#FFFFFF] p-4 text-xs leading-relaxed text-[#595959]">
                {t("retreatPendingNote")}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
