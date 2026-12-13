"use client";

import {
  Calendar,
  CheckCircle2,
  IndianRupee,
  Lock,
  Mail,
  MapPin,
  Users,
} from "lucide-react";
import {
  RETREAT_CONFIRMED,
  RETREAT_EVENT_DETAILS,
  type RetreatFact,
} from "@/data/siteContent";
import { TE_CONTENT } from "@/data/teContent";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

interface RetreatSectionProps {
  confirmed?: RetreatFact[];
  pending?: RetreatFact[];
  contactEmail?: string;
}

export function RetreatSection({
  confirmed = RETREAT_CONFIRMED,
  pending = [],
  contactEmail = RETREAT_EVENT_DETAILS.contactEmail,
}: RetreatSectionProps) {
  const { lang, t } = useLang();
  const shownConfirmed = lang === "te" ? TE_CONTENT.retreatConfirmed : confirmed;
  const shownPending = lang === "te" ? TE_CONTENT.retreatPending : pending;
  const email = contactEmail || RETREAT_EVENT_DETAILS.contactEmail;

  return (
    <section id="retreat" className="bg-[#FFFFFF] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
              {t("retreatEyebrow")}
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]">
              {t("retreatHeading")}
            </h2>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#595959]">
              {t("retreatDesc")}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full bg-[#171717] px-4 py-2 text-xs font-semibold text-white">
            <Lock className="h-3.5 w-3.5 text-[#D5FF63]" aria-hidden="true" />
            {t("retreatRegClosedBadge")}
          </div>
        </Reveal>

        {/* Highlight Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Reveal>
            <div className="h-full rounded-[24px] aeline-blue-card p-5 text-white">
              <Calendar className="h-5 w-5 text-[#D5FF63]" aria-hidden="true" />
              <p className="mt-3 text-xs uppercase tracking-wider text-white/80">
                {t("retreatDatesLabel")}
              </p>
              <p className="mt-1 text-lg font-semibold">{t("retreatDatesValue")}</p>
              <p className="mt-0.5 text-xs text-white/85">{t("retreatDurationValue")}</p>
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="h-full rounded-[24px] border border-[#111111]/10 bg-[#F8FAFC] p-5 text-[#111111]">
              <MapPin className="h-5 w-5 text-[#087FC1]" aria-hidden="true" />
              <p className="mt-3 text-xs uppercase tracking-wider text-[#595959]">
                {t("retreatVenueLabel")}
              </p>
              <p className="mt-1 text-lg font-semibold">RB Resorts</p>
              <p className="mt-0.5 text-xs text-[#595959]">{t("retreatLocationValue")}</p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="h-full rounded-[24px] bg-[#D5FF63] p-5 text-[#111111]">
              <IndianRupee className="h-5 w-5 text-[#111111]" aria-hidden="true" />
              <p className="mt-3 text-xs uppercase tracking-wider text-[#111111]/75">
                {t("retreatContributionLabel")}
              </p>
              <p className="mt-1 text-lg font-semibold">{t("retreatContributionValue")}</p>
              <p className="mt-0.5 text-xs text-[#111111]/80">{t("retreatPerPersonNote")}</p>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="h-full rounded-[24px] border border-[#111111]/10 bg-[#F1F3F5] p-5 text-[#111111]">
              <Users className="h-5 w-5 text-[#087FC1]" aria-hidden="true" />
              <p className="mt-3 text-xs uppercase tracking-wider text-[#595959]">
                {t("retreatParticipationLabel")}
              </p>
              <p className="mt-1 text-lg font-semibold">{t("retreatParticipationValue")}</p>
              <p className="mt-0.5 text-xs text-[#595959]">{t("retreatExpectedNote")}</p>
            </div>
          </Reveal>
        </div>

        {/* Authoritative Event Details + Registration Closed & Location Card */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="h-full rounded-[28px] border border-[#111111]/10 bg-[#F8FAFC] p-6 sm:p-8 text-[#111111]">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#087FC1]/20 px-3.5 py-1 text-xs font-medium text-[#0569A0]">
                <CheckCircle2 className="h-4 w-4 text-[#087FC1]" aria-hidden="true" />
                {t("retreatConfirmedBadge")}
              </div>

              <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {shownConfirmed.map((fact) => (
                  <div
                    key={fact.label}
                    className="rounded-2xl bg-[#FFFFFF] border border-[#111111]/8 p-4"
                  >
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-[#595959]">
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-sm sm:text-base font-medium text-[#111111] break-words">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {shownPending.length > 0 && (
                <div className="mt-5 rounded-2xl bg-[#F1F3F5] p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#595959]">
                    {t("retreatPendingBadge")}
                  </p>
                  {shownPending.map((item) => (
                    <p key={item.label} className="text-xs text-[#595959]">
                      <strong className="text-[#111111]">{item.label}:</strong> {item.value}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="h-full rounded-[28px] aeline-blue-card p-6 sm:p-8 text-white flex flex-col justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-3.5 py-1.5 text-xs font-semibold text-white">
                  <Lock className="h-3.5 w-3.5 text-[#D5FF63]" aria-hidden="true" />
                  {t("retreatRegClosedBadge")}
                </div>

                <h3 className="mt-4 text-xl sm:text-2xl font-medium tracking-tight text-white">
                  {t("retreatRegClosedTitle")}
                </h3>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-white/90">
                  {t("retreatRegClosedBody")}
                </p>
              </div>

              {/* Illustrative Location Preview (Chirala, Andhra Pradesh) */}
              <div className="rounded-2xl bg-white/15 border border-white/25 p-4 backdrop-blur-md space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D5FF63]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    RB Resorts • Chirala, AP
                  </span>
                  <span className="text-[11px] text-white/80">
                    {t("retreatIllustrativeTag")}
                  </span>
                </div>
                <p className="text-xs text-white/85 leading-relaxed">
                  {t("retreatVenueNote")}
                </p>
              </div>

              <div className="rounded-2xl bg-[#FFFFFF] p-4 text-[#111111]">
                <p className="text-xs font-medium uppercase tracking-wider text-[#595959]">
                  {t("retreatEnquiryLabel")}
                </p>
                <a
                  href={`mailto:${email}`}
                  className="mt-1.5 inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-[#087FC1] hover:underline break-all"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {email}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
