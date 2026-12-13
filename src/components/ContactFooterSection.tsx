"use client";

import Link from "next/link";
import { Mail, ShieldAlert } from "lucide-react";
import { PRIVACY_SUMMARY, SITE_META } from "@/data/siteContent";
import { TE_CONTENT } from "@/data/teContent";
import { useLang } from "@/lib/i18n";

interface ContactFooterProps {
  verifiedEmail?: string;
  verifiedPhone?: string;
}

export function ContactFooterSection({
  verifiedEmail = SITE_META.officialEmail,
  verifiedPhone = "",
}: ContactFooterProps) {
  const { lang, t } = useLang();
  const displayEmail = verifiedEmail || SITE_META.officialEmail;
  const hasVerified = Boolean(displayEmail || verifiedPhone);
  const privacyPoints =
    lang === "te" ? TE_CONTENT.privacyPoints : PRIVACY_SUMMARY.points;

  return (
    <>
      <section id="contact" className="bg-[#FFFFFF] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-[28px] aeline-blue-card p-6 sm:p-10 text-[#FFFFFF] flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#D5FF63]">
                {t("contactEyebrow")}
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-normal tracking-tight text-white">
                {t("contactHeading")}
              </h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-white/90">
                {t("contactDesc")}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFFFF] p-5 text-[#111111] sm:min-w-[290px]">
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#111111]">
                <Mail className="h-4 w-4 text-[#0569A0]" aria-hidden="true" />
                <span>
                  {hasVerified ? t("contactVerifiedTitle") : t("contactPendingTitle")}
                </span>
              </div>
              {hasVerified ? (
                <div className="mt-2 space-y-1.5 text-xs sm:text-sm text-[#111111]">
                  {displayEmail && (
                    <p>
                      {t("contactEmailLabel")}{" "}
                      <a
                        href={`mailto:${displayEmail}`}
                        className="font-semibold text-[#087FC1] hover:underline break-all"
                      >
                        {displayEmail}
                      </a>
                    </p>
                  )}
                  {verifiedPhone && <p>Phone / WhatsApp: {verifiedPhone}</p>}
                </div>
              ) : (
                <p className="mt-1.5 text-xs leading-relaxed text-[#595959]">
                  {t("contactPendingBody")}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer id="privacy" className="bg-[#F1F3F5] pt-14 pb-10 safe-bottom text-[#111111]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 pb-10 border-b border-[#111111]/10">
            <div className="md:col-span-5">
              <p className="text-sm font-semibold tracking-tight text-[#111111]">
                {t("heroInitiativeFull")}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#0569A0]">
                {t("joinHeroTagline")}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#595959]">
                {t("aboutQuote")}
              </p>
              <div className="mt-4">
                <Link
                  href="/join-us"
                  className="inline-flex min-h-[40px] items-center rounded-full bg-[#D5FF63] px-4 text-xs font-medium text-[#111111] hover:bg-[#e1ff85]"
                >
                  {t("joinHeroCta")} →
                </Link>
              </div>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-medium uppercase tracking-wider text-[#111111]">
                {t("footerExplore")}
              </h3>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-[#595959]">
                {[
                  { href: "/", label: t("navHome") },
                  { href: "/about", label: t("navAbout") },
                  { href: "/leadership", label: t("navNetwork") },
                  { href: "/retreat", label: t("navRetreat") },
                  { href: "/maps", label: t("navMaps") },
                  { href: "/directory", label: t("navDirectory") },
                  { href: "/join-us", label: t("joinInitiative") },
                  { href: "/contact", label: t("navContact") },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      scroll={true}
                      className="inline-block py-1 hover:text-[#111111] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-medium uppercase tracking-wider text-[#111111]">
                {t("footerPrivacyTitle")}
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#595959]">
                {privacyPoints.map((point) => (
                  <li key={point}>• {point}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[#595959]">
            <p className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-[#0569A0]" aria-hidden="true" />
              <span>{t("networkDisclaimerText")}</span>
            </p>
            <p className="shrink-0 font-medium text-[#111111]">
              {lang === "te"
                ? `${t("brandName")} • ${t("joinHeroBadge")}`
                : `${SITE_META.abbreviation} • ${SITE_META.programmeIdentity}`}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
