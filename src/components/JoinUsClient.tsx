"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
  Users,
  MessageSquare,
  BookOpen,
  TrendingUp,
  Search,
  Lock,
} from "lucide-react";
import type { GeoDistrictRecord } from "@/lib/geoStats";
import { useLang } from "@/lib/i18n";
import { getMandalLabel } from "@/data/mandalsTe";
import { TE_CONTENT } from "@/data/teContent";

interface JoinUsClientProps {
  districts: GeoDistrictRecord[];
  eoiEnabled: boolean;
}

const CONTRIBUTION_EN = [
  "Events & Operations",
  "Education & Knowledge",
  "Growth & Strategy",
  "Communication & Documentation",
  "Regional Coordination",
] as const;

export function JoinUsClient({ districts, eoiEnabled }: JoinUsClientProps) {
  const { lang, setLang, t } = useLang();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<"en" | "te">("en");

  const [stateName, setStateName] = useState<"Andhra Pradesh" | "Telangana" | "">("");
  const [districtSearch, setDistrictSearch] = useState("");
  const [districtName, setDistrictName] = useState("");
  const [mandalSearch, setMandalSearch] = useState("");
  const [mandalName, setMandalName] = useState("");
  const [villageName, setVillageName] = useState("");
  const [coordinatorPosition, setCoordinatorPosition] = useState<
    "District Coordinator" | "Mandal Coordinator" | "Village Coordinator"
  >("Mandal Coordinator");

  const [mstRank, setMstRank] = useState("");
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [motivation, setMotivation] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<{
    referenceId: string;
    message: string;
  } | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const stateRef = useRef<HTMLSelectElement>(null);
  const districtRef = useRef<HTMLSelectElement>(null);
  const mandalRef = useRef<HTMLSelectElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const availableDistricts = useMemo(() => {
    if (!stateName) return [];
    const code = stateName === "Andhra Pradesh" ? "AP" : "TS";
    const q = districtSearch.trim().toLowerCase();
    return districts
      .filter(
        (d) =>
          d.state === code &&
          (!q || d.name.toLowerCase().includes(q) || d.nameTe.includes(q))
      )
      .sort((a, b) =>
        lang === "te"
          ? a.nameTe.localeCompare(b.nameTe, "te")
          : a.name.localeCompare(b.name, "en")
      );
  }, [districts, stateName, districtSearch, lang]);

  const selectedDistrictObj = useMemo(
    () => districts.find((d) => d.name === districtName) || null,
    [districts, districtName]
  );

  const availableMandals = useMemo(() => {
    if (!selectedDistrictObj) return [];
    const q = mandalSearch.trim().toLowerCase();
    return selectedDistrictObj.mandals
      .filter(
        (m) =>
          !q ||
          m.toLowerCase().includes(q) ||
          getMandalLabel(m, "te").includes(q)
      )
      .sort((a, b) =>
        lang === "te"
          ? getMandalLabel(a, "te").localeCompare(getMandalLabel(b, "te"), "te")
          : a.localeCompare(b, "en")
      );
  }, [selectedDistrictObj, mandalSearch, lang]);

  function toggleArea(area: string) {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  }

  function validateStep(targetStep: number): boolean {
    const errs: Record<string, string> = {};

    if (targetStep === 1) {
      if (!fullName.trim() || fullName.trim().length < 2) {
        errs.fullName = t("errName");
      }
      const cleanPhone = phone.trim().replace(/\s+/g, "");
      if (!cleanPhone || !/^[+]?[\d-]{10,16}$/.test(cleanPhone)) {
        errs.phone = t("errPhone");
      }
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errs.email = t("errEmail");
      }
      setFieldErrors(errs);
      if (errs.fullName) nameRef.current?.focus();
      else if (errs.phone) phoneRef.current?.focus();
      else if (errs.email) emailRef.current?.focus();
      return Object.keys(errs).length === 0;
    }

    if (targetStep === 2) {
      if (!stateName) errs.state = t("errState");
      if (!districtName) errs.district = t("errDistrict");
      if (!mandalName) errs.mandal = t("errMandal");
      setFieldErrors(errs);
      if (errs.state) stateRef.current?.focus();
      else if (errs.district) districtRef.current?.focus();
      else if (errs.mandal) mandalRef.current?.focus();
      return Object.keys(errs).length === 0;
    }

    if (targetStep === 4) {
      if (!consent) errs.consent = t("errConsent");
      setFieldErrors(errs);
      if (errs.consent) consentRef.current?.focus();
      return Object.keys(errs).length === 0;
    }

    setFieldErrors({});
    return true;
  }

  function handleNext() {
    if (validateStep(step)) {
      setStep((s) => Math.min(5, s + 1) as 1 | 2 | 3 | 4 | 5);
      document.getElementById("eoi-form")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  async function handleSubmit() {
    if (!eoiEnabled || submitting) return;
    if (!validateStep(1) || !validateStep(2) || !validateStep(4)) return;

    setSubmitError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          preferredLanguage,
          state: stateName,
          district: districtName,
          mandal: mandalName,
          village: villageName.trim(),
          coordinatorPosition,
          mstRank: mstRank.trim(),
          contributionAreas: selectedAreas.join(", "),
          motivation: motivation.trim(),
          consent,
          website,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        referenceId?: string;
        message?: string;
      };
      if (!res.ok) {
        setSubmitError(data.error || "Unable to submit expression of interest.");
      } else {
        setSuccessData({
          referenceId: data.referenceId || "",
          message:
            lang === "te"
              ? "మీ వివరాలు విజయవంతంగా నమోదు చేయబడ్డాయి. మా బృందం త్వరలో మిమ్మల్ని సంప్రదిస్తుంది."
              : data.message || "Your expression of interest has been successfully received.",
        });
      }
    } catch {
      setSubmitError(
        lang === "te"
          ? "నెట్‌వర్క్ లోపం. దయచేసి మళ్లీ ప్రయత్నించండి."
          : "Network error. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const stepTitles = [
    t("step1Title"),
    t("step2Title"),
    t("step3Title"),
    t("step4Title"),
    t("step5Title"),
  ];

  const areaOptions = CONTRIBUTION_EN.map((en, idx) => ({
    value: en,
    label: lang === "te" ? TE_CONTENT.contributionOptions[idx] : en,
  }));

  const whyCards = [
    {
      title: t("vision1Title"),
      desc: t("vision1Summary"),
      icon: Users,
      style: "bg-[#FFFFFF] border border-[#111111]/10",
    },
    {
      title: t("vision2Title"),
      desc: t("vision2Summary"),
      icon: MessageSquare,
      style: "aeline-blue-card text-white",
    },
    {
      title: t("vision3Title"),
      desc: t("vision3Summary"),
      icon: BookOpen,
      style: "bg-[#F1F3F5]",
    },
    {
      title: t("vision4Title"),
      desc: t("vision4Summary"),
      icon: TrendingUp,
      style: "bg-[#D5FF63]",
    },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FFFFFF] text-[#111111]">
      <header className="sticky top-0 z-40 border-b border-[#F1F3F5] bg-[#FFFFFF]/90 backdrop-blur-md safe-top">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" scroll={true} className="flex items-center gap-2.5">
            <span className="flex h-9 min-w-[38px] px-1.5 items-center justify-center rounded-full bg-[#087FC1] text-[9px] font-bold text-white">
              APTLC
            </span>
            <span className="text-sm font-semibold text-[#111111]">{t("brandName")}</span>
          </Link>

          <nav aria-label="Join Page Navigation" className="hidden lg:flex items-center gap-5 text-sm text-[#595959]">
            <Link href="/" scroll={true} className="hover:text-[#111111]">{t("navHome")}</Link>
            <Link href="/maps" className="hover:text-[#111111]">{t("navMaps")}</Link>
            <Link href="/directory" className="hover:text-[#111111]">{t("navDirectory")}</Link>
            <Link href="/#about" className="hover:text-[#111111]">{t("navAbout")}</Link>
            <Link href="/#contact" className="hover:text-[#111111]">{t("navContact")}</Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "te" : "en")}
              aria-label="Toggle English or Telugu"
              className="min-h-[40px] rounded-full bg-[#F1F3F5] px-3.5 text-xs font-medium text-[#111111]"
            >
              {t("langSwitchLabel")}
            </button>
            <Link
              href="/"
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#111111]/12 px-4 text-xs font-medium text-[#111111] hover:bg-[#F8FAFC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {t("backToWebsite")}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F3F5] text-[#111111] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#F1F3F5] bg-[#FFFFFF] px-4 py-4 space-y-2 lg:hidden">
            <Link href="/" scroll={true} onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-medium text-[#111111]">{t("navHome")}</Link>
            <Link href="/maps" className="block py-2 text-sm text-[#595959]">{t("navMaps")}</Link>
            <Link href="/directory" className="block py-2 text-sm text-[#595959]">{t("navDirectory")}</Link>
            <Link href="/#about" className="block py-2 text-sm text-[#595959]">{t("navAbout")}</Link>
            <Link href="/#contact" className="block py-2 text-sm text-[#595959]">{t("navContact")}</Link>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="p-2 sm:p-4 bg-[#FFFFFF]">
        <div className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] aeline-hero-sky px-5 py-16 sm:py-24 text-center text-white">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -bottom-10 inset-x-0 h-32 bg-gradient-to-t from-[#FFFFFF]/65 to-transparent" />
          </div>

          <div className="relative z-10 mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/18 px-3.5 py-1 text-xs font-medium backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#D5FF63]" />
              {t("joinHeroBadge")}
            </span>

            <h1 className="mt-4 text-3xl sm:text-5xl font-light tracking-tight text-white">
              {t("joinHeroTitle")}
            </h1>
            <p className="mt-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-[#D5FF63]">
              {t("joinHeroTagline")}
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-white/90 leading-relaxed">
              {t("joinHeroDesc")}
            </p>

            <div className="mt-8">
              <a
                href="#eoi-form"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#D5FF63] px-7 text-base font-medium text-[#111111] shadow-lg transition-transform hover:bg-[#e1ff85] active:scale-[0.98]"
              >
                {t("joinHeroCta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Why Join */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
              {t("whyJoinEyebrow")}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-normal text-[#111111]">
              {t("whyJoinHeading")}
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {whyCards.map((card) => {
              const Icon = card.icon;
              const isBlue = card.style.includes("aeline-blue-card");
              return (
                <div key={card.title} className={`rounded-[22px] p-6 ${card.style}`}>
                  <Icon
                    className={`h-5 w-5 ${isBlue ? "text-white" : "text-[#0569A0]"}`}
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 text-lg font-medium">{card.title}</h3>
                  <p
                    className={`mt-1.5 text-sm leading-relaxed ${
                      isBlue ? "text-white/90" : "text-[#595959]"
                    }`}
                  >
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5-Step Form */}
      <section id="eoi-form" className="bg-[#F8FAFC] py-14 sm:py-24 border-t border-[#F1F3F5]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl sm:text-4xl font-normal tracking-tight text-[#111111]">
              {t("formHeading")}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#595959]">{t("formDesc")}</p>
          </div>

          {!eoiEnabled ? (
            <div className="mt-8 rounded-[24px] border border-[#111111]/10 bg-[#FFFFFF] p-6 sm:p-8 flex items-start gap-3">
              <Lock className="h-5 w-5 shrink-0 text-[#0569A0] mt-0.5" aria-hidden="true" />
              <div className="text-sm text-[#595959]">
                <p className="font-semibold text-[#111111]">
                  {lang === "te" ? "సబ్మిషన్స్ తాత్కాలికంగా నిలిపివేయబడ్డాయి" : "Submissions Currently Paused"}
                </p>
              </div>
            </div>
          ) : successData ? (
            <div
              role="status"
              className="mt-8 rounded-[28px] border border-[#111111]/10 bg-[#FFFFFF] p-8 sm:p-10 text-center shadow-sm"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#D5FF63] text-[#111111]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-2xl sm:text-3xl font-medium text-[#111111]">
                {t("successHeading")}
              </h3>
              <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-[#595959] leading-relaxed">
                {successData.message}
              </p>

              {successData.referenceId && (
                <div className="mt-6 inline-block rounded-2xl bg-[#F1F3F5] px-5 py-3">
                  <p className="text-[11px] uppercase tracking-wider text-[#595959]">
                    {t("successRefLabel")}
                  </p>
                  <p className="mt-0.5 text-lg font-semibold text-[#0569A0]">
                    {successData.referenceId}
                  </p>
                </div>
              )}

              <p className="mt-5 text-xs text-[#595959]">{t("successNote")}</p>

              <div className="mt-8">
                <Link
                  href="/"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#D5FF63] px-7 text-sm font-medium text-[#111111]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {t("btnReturnHome")}
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-[28px] border border-[#111111]/10 bg-[#FFFFFF] p-5 sm:p-8 shadow-xs">
              <div aria-label="Form Progress" className="mb-8">
                <div className="flex items-center justify-between text-xs text-[#595959] mb-2">
                  <span className="font-medium text-[#0569A0]">
                    {t("stepOf")} {step} {t("ofSteps")}
                  </span>
                  <span>{stepTitles[step - 1]}</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <div
                      key={num}
                      className={`h-2 rounded-full transition-colors ${
                        num <= step ? "bg-[#087FC1]" : "bg-[#F1F3F5]"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                >
                  {submitError}
                </div>
              )}

              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              {step === 1 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-[#111111]">{t("step1Title")}</h3>

                  <div>
                    <label htmlFor="j-name" className="block text-sm font-medium text-[#111111]">
                      {t("lblFullName")} <span className="text-red-600">*</span>
                    </label>
                    <input
                      ref={nameRef}
                      id="j-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t("phFullName")}
                      className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                    />
                    {fieldErrors.fullName && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="j-phone" className="block text-sm font-medium text-[#111111]">
                      {t("lblPhone")} <span className="text-red-600">*</span>
                    </label>
                    <input
                      ref={phoneRef}
                      id="j-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t("phPhone")}
                      className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="j-email" className="block text-sm font-medium text-[#111111]">
                        {t("lblEmail")} <span className="text-red-600">*</span>
                      </label>
                      <input
                        ref={emailRef}
                        id="j-email"
                        type="email"
                        inputMode="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t("phEmail")}
                        className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="j-lang" className="block text-sm font-medium text-[#111111]">
                        {t("lblPreferredLang")}
                      </label>
                      <select
                        id="j-lang"
                        value={preferredLanguage}
                        onChange={(e) =>
                          setPreferredLanguage(e.target.value as "en" | "te")
                        }
                        className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                      >
                        <option value="en">English</option>
                        <option value="te">తెలుగు</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-[#111111]">{t("step2Title")}</h3>

                  <div>
                    <label htmlFor="j-state" className="block text-sm font-medium text-[#111111]">
                      {t("lblState")} <span className="text-red-600">*</span>
                    </label>
                    <select
                      ref={stateRef}
                      id="j-state"
                      value={stateName}
                      onChange={(e) => {
                        setStateName(
                          e.target.value as "Andhra Pradesh" | "Telangana" | ""
                        );
                        setDistrictName("");
                        setMandalName("");
                        setDistrictSearch("");
                        setMandalSearch("");
                      }}
                      className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                    >
                      <option value="">{t("phSelectState")}</option>
                      <option value="Andhra Pradesh">{t("stateAP")}</option>
                      <option value="Telangana">{t("stateTS")}</option>
                    </select>
                    {fieldErrors.state && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.state}</p>
                    )}
                  </div>

                  {stateName && (
                    <div className="space-y-2">
                      <label htmlFor="j-dist" className="block text-sm font-medium text-[#111111]">
                        {t("lblDistrict")} <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#595959]" />
                        <input
                          type="search"
                          value={districtSearch}
                          onChange={(e) => setDistrictSearch(e.target.value)}
                          placeholder={t("phFilterDistricts")}
                          aria-label={t("phFilterDistricts")}
                          className="w-full min-h-[44px] rounded-xl border border-[#111111]/10 bg-[#FFFFFF] pl-10 pr-3 text-base"
                        />
                      </div>
                      <select
                        ref={districtRef}
                        id="j-dist"
                        value={districtName}
                        onChange={(e) => {
                          setDistrictName(e.target.value);
                          setMandalName("");
                          setMandalSearch("");
                        }}
                        className="w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                      >
                        <option value="">
                          {availableDistricts.length === 0 ? t("noMatches") : t("phSelectDistrict")}
                        </option>
                        {availableDistricts.map((d) => (
                          <option key={d.id} value={d.name}>
                            {lang === "te" ? d.nameTe : d.name}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.district && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.district}</p>
                      )}
                    </div>
                  )}

                  {selectedDistrictObj && (
                    <div className="space-y-2">
                      <label htmlFor="j-mandal" className="block text-sm font-medium text-[#111111]">
                        {t("lblMandal")} <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#595959]" />
                        <input
                          type="search"
                          value={mandalSearch}
                          onChange={(e) => setMandalSearch(e.target.value)}
                          placeholder={t("phFilterMandals")}
                          aria-label={t("phFilterMandals")}
                          className="w-full min-h-[44px] rounded-xl border border-[#111111]/10 bg-[#FFFFFF] pl-10 pr-3 text-base"
                        />
                      </div>
                      <select
                        ref={mandalRef}
                        id="j-mandal"
                        value={mandalName}
                        onChange={(e) => setMandalName(e.target.value)}
                        className="w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                      >
                        <option value="">
                          {availableMandals.length === 0 ? t("noMatches") : t("phSelectMandal")}
                        </option>
                        {availableMandals.map((m) => (
                          <option key={m} value={m}>
                            {getMandalLabel(m, lang)}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.mandal && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.mandal}</p>
                      )}
                    </div>
                  )}

                  {mandalName && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="j-position" className="block text-sm font-medium text-[#111111]">
                          {lang === "te" ? "దరఖాస్తు చేసిన పదవి" : "Position Applied"}
                        </label>
                        <select
                          id="j-position"
                          value={coordinatorPosition}
                          onChange={(e) =>
                            setCoordinatorPosition(
                              e.target.value as
                                | "District Coordinator"
                                | "Mandal Coordinator"
                                | "Village Coordinator"
                            )
                          }
                          className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                        >
                          <option value="District Coordinator">
                            {lang === "te" ? "డిస్ట్రిక్ట్ కోఆర్డినేటర్" : "District Coordinator"}
                          </option>
                          <option value="Mandal Coordinator">
                            {lang === "te" ? "మండల కోఆర్డినేటర్" : "Mandal Coordinator"}
                          </option>
                          <option value="Village Coordinator">
                            {lang === "te" ? "గ్రామ కోఆర్డినేటర్" : "Village Coordinator"}
                          </option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="j-village" className="block text-sm font-medium text-[#111111]">
                          {lang === "te" ? "గ్రామం" : "Village"}{" "}
                          <span className="text-[#595959] font-normal">{t("lblOptional")}</span>
                        </label>
                        <input
                          id="j-village"
                          type="text"
                          value={villageName}
                          onChange={(e) => setVillageName(e.target.value)}
                          placeholder={lang === "te" ? "మీ గ్రామం పేరు..." : "Enter village name..."}
                          className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-[#111111]">{t("step3Title")}</h3>

                  <div>
                    <label htmlFor="j-rank" className="block text-sm font-medium text-[#111111]">
                      {t("lblRank")} <span className="text-[#595959] font-normal">{t("lblOptional")}</span>
                    </label>
                    <input
                      id="j-rank"
                      type="text"
                      value={mstRank}
                      onChange={(e) => setMstRank(e.target.value)}
                      placeholder={t("phRank")}
                      className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                    />
                  </div>

                  <div>
                    <p className="block text-sm font-medium text-[#111111] mb-2">
                      {t("lblAreas")} <span className="text-[#595959] font-normal">{t("lblOptional")}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {areaOptions.map((opt) => {
                        const active = selectedAreas.includes(opt.value);
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => toggleArea(opt.value)}
                            aria-pressed={active}
                            className={`min-h-[42px] rounded-full px-4 text-xs sm:text-sm font-medium transition-colors ${
                              active
                                ? "bg-[#D5FF63] text-[#111111]"
                                : "bg-[#F1F3F5] text-[#595959] hover:text-[#111111]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-semibold text-[#111111]">{t("step4Title")}</h3>

                  <div>
                    <label htmlFor="j-motivation" className="block text-sm font-medium text-[#111111]">
                      {t("lblMotivation")} <span className="text-[#595959] font-normal">{t("lblOptional")}</span>
                    </label>
                    <textarea
                      id="j-motivation"
                      rows={4}
                      maxLength={1000}
                      value={motivation}
                      onChange={(e) => setMotivation(e.target.value)}
                      placeholder={t("phMotivation")}
                      className="mt-1.5 w-full rounded-xl border border-[#111111]/15 bg-[#F8FAFC] p-4 text-base"
                    />
                  </div>

                  <div className="rounded-2xl bg-[#F8FAFC] border border-[#111111]/10 p-4 text-xs sm:text-sm text-[#595959] space-y-2">
                    <p className="font-semibold text-[#111111]">{t("privacyDeclTitle")}</p>
                    <p>{t("privacyDeclBody")}</p>
                  </div>

                  <label className="flex min-h-[48px] items-start gap-3 rounded-xl border border-[#111111]/15 bg-[#FFFFFF] p-3.5 text-sm text-[#111111] cursor-pointer">
                    <input
                      ref={consentRef}
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-[#111111]/30"
                    />
                    <span>
                      {t("consentCheckboxText")} <span className="text-red-600">*</span>
                    </span>
                  </label>
                  {fieldErrors.consent && (
                    <p className="text-xs text-red-700">{fieldErrors.consent}</p>
                  )}
                </div>
              )}

              {step === 5 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-semibold text-[#111111]">{t("step5Title")}</h3>

                  <div className="space-y-3 text-sm">
                    <div className="rounded-2xl bg-[#F8FAFC] p-4 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#0569A0]">{t("step1Title")}</p>
                        <p className="mt-1 font-medium text-[#111111]">{fullName}</p>
                        <p className="text-[#595959]">
                          {phone} {email ? `• ${email}` : ""} ({preferredLanguage === "te" ? "తెలుగు" : "EN"})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-xs font-medium text-[#0569A0] hover:underline py-1"
                      >
                        {t("btnEdit")}
                      </button>
                    </div>

                    <div className="rounded-2xl bg-[#F8FAFC] p-4 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#0569A0]">{t("step2Title")}</p>
                        <p className="mt-1 font-medium text-[#111111]">
                          {getMandalLabel(mandalName, lang)},{" "}
                          {lang === "te" && selectedDistrictObj
                            ? selectedDistrictObj.nameTe
                            : districtName}
                        </p>
                        <p className="text-[#595959]">
                          {stateName === "Andhra Pradesh" ? t("stateAP") : t("stateTS")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs font-medium text-[#0569A0] hover:underline py-1"
                      >
                        {t("btnEdit")}
                      </button>
                    </div>

                    <div className="rounded-2xl bg-[#F8FAFC] p-4 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#0569A0]">{t("step3Title")}</p>
                        <p className="mt-1 text-[#111111]">{mstRank || "—"}</p>
                        <p className="text-[#595959]">
                          {selectedAreas.length > 0
                            ? selectedAreas
                                .map((a) => {
                                  const idx = CONTRIBUTION_EN.indexOf(a as (typeof CONTRIBUTION_EN)[number]);
                                  return lang === "te" && idx >= 0
                                    ? TE_CONTENT.contributionOptions[idx]
                                    : a;
                                })
                                .join(", ")
                            : "—"}
                        </p>
                        {motivation && <p className="mt-1 text-[#595959]">{motivation}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="text-xs font-medium text-[#0569A0] hover:underline py-1"
                      >
                        {t("btnEdit")}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-8 flex items-center justify-between gap-3 pt-5 border-t border-[#F1F3F5]">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4 | 5)}
                    className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full bg-[#F1F3F5] px-5 text-sm font-medium text-[#111111]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    {t("btnPrevious")}
                  </button>
                ) : (
                  <span />
                )}

                {step < 5 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#087FC1] px-6 text-sm font-medium text-white hover:bg-[#079FE0]"
                  >
                    {t("btnNextStep")}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmit}
                    className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#D5FF63] px-7 text-sm sm:text-base font-semibold text-[#111111] hover:bg-[#e1ff85] active:scale-[0.98] disabled:opacity-60"
                  >
                    {submitting ? t("btnSubmitting") : t("btnSubmitEoi")}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
