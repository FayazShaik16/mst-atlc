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

interface JoinUsClientProps {
  districts: GeoDistrictRecord[];
  eoiEnabled: boolean;
}

const CONTRIBUTION_OPTIONS = [
  "Events & Operations",
  "Education & Knowledge",
  "Growth & Strategy",
  "Communication & Documentation",
  "Regional Coordination",
] as const;

export function JoinUsClient({ districts, eoiEnabled }: JoinUsClientProps) {
  const { lang, setLang, t } = useLang();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 5-Step Form State (Preserved across steps & language switches)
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

  const [mstRank, setMstRank] = useState("");
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [motivation, setMotivation] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // Honeypot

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

  // Dependent District & Mandal filtering
  const availableDistricts = useMemo(() => {
    if (!stateName) return [];
    const code = stateName === "Andhra Pradesh" ? "AP" : "TS";
    const q = districtSearch.trim().toLowerCase();
    return districts.filter(
      (d) =>
        d.state === code &&
        (!q || d.name.toLowerCase().includes(q) || d.nameTe.includes(q))
    );
  }, [districts, stateName, districtSearch]);

  const selectedDistrictObj = useMemo(
    () => districts.find((d) => d.name === districtName) || null,
    [districts, districtName]
  );

  const availableMandals = useMemo(() => {
    if (!selectedDistrictObj) return [];
    const q = mandalSearch.trim().toLowerCase();
    return selectedDistrictObj.mandals.filter(
      (m) =>
        !q ||
        m.toLowerCase().includes(q) ||
        getMandalLabel(m, "te").includes(q)
    );
  }, [selectedDistrictObj, mandalSearch]);

  function toggleArea(area: string) {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  }

  function validateStep(targetStep: number): boolean {
    const errs: Record<string, string> = {};

    if (targetStep === 1) {
      if (!fullName.trim() || fullName.trim().length < 2) {
        errs.fullName =
          lang === "te"
            ? "దయచేసి మీ పూర్తి పేరును నమోదు చేయండి."
            : "Please enter your full name (minimum 2 characters).";
      }
      const cleanPhone = phone.trim().replace(/\s+/g, "");
      if (!cleanPhone || !/^[+]?[\d-]{10,16}$/.test(cleanPhone)) {
        errs.phone =
          lang === "te"
            ? "దయచేసి చెల్లుబాటు అయ్యే 10-15 అంకెల మొబైల్ నంబర్ నమోదు చేయండి."
            : "Please enter a valid 10–15 digit mobile or WhatsApp number.";
      }
      if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errs.email =
          lang === "te"
            ? "దయచేసి చెల్లుబాటు అయ్యే ఇమెయిల్ చిరునామాను నమోదు చేయండి."
            : "Please enter a valid email address.";
      }
      setFieldErrors(errs);
      if (errs.fullName) nameRef.current?.focus();
      else if (errs.phone) phoneRef.current?.focus();
      else if (errs.email) emailRef.current?.focus();
      return Object.keys(errs).length === 0;
    }

    if (targetStep === 2) {
      if (!stateName) {
        errs.state = "Please select Andhra Pradesh or Telangana.";
      }
      if (!districtName) {
        errs.district = "Please select your district.";
      }
      if (!mandalName) {
        errs.mandal = "Please select your mandal.";
      }
      setFieldErrors(errs);
      if (errs.state) stateRef.current?.focus();
      else if (errs.district) districtRef.current?.focus();
      else if (errs.mandal) mandalRef.current?.focus();
      return Object.keys(errs).length === 0;
    }

    if (targetStep === 4) {
      if (!consent) {
        errs.consent =
          lang === "te"
            ? "సమర్పించడానికి ముందు గోప్యతా సమ్మతి బాక్స్‌ను టిక్ చేయండి."
            : "Please check the privacy consent declaration to continue.";
      }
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
            data.message ||
            "Your expression of interest has been successfully received.",
        });
      }
    } catch {
      setSubmitError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const stepLabels = [
    { num: 1, title: lang === "te" ? "వ్యక్తిగత" : "Personal" },
    { num: 2, title: lang === "te" ? "ప్రాంతీయ" : "Regional" },
    { num: 3, title: lang === "te" ? "కమ్యూనిటీ" : "Community" },
    { num: 4, title: lang === "te" ? "ఆసక్తి & సమ్మతి" : "Consent" },
    { num: 5, title: lang === "te" ? "సమీక్ష" : "Review" },
  ];

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111]">
      {/* SECTION A — MINIMAL NAVIGATION */}
      <header className="sticky top-0 z-40 border-b border-[#F1F3F5] bg-[#FFFFFF]/90 backdrop-blur-md safe-top">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#087FC1] text-xs font-semibold text-white">
              MST
            </span>
            <span className="text-sm font-semibold text-[#111111]">MST-ATLC</span>
          </Link>

          <nav aria-label="Join Page Navigation" className="hidden lg:flex items-center gap-5 text-sm text-[#595959]">
            <Link href="/" className="hover:text-[#111111]">{t("navHome")}</Link>
            <Link href="/#about" className="hover:text-[#111111]">{t("navAbout")}</Link>
            <Link href="/#network" className="hover:text-[#111111]">{t("navNetwork")}</Link>
            <Link href="/#region" className="hover:text-[#111111]">{t("brandSub")}</Link>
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
            <Link href="/" className="block py-2 text-sm font-medium text-[#111111]">Home</Link>
            <Link href="/#about" className="block py-2 text-sm text-[#595959]">About Us</Link>
            <Link href="/#network" className="block py-2 text-sm text-[#595959]">Leadership Network</Link>
            <Link href="/#region" className="block py-2 text-sm text-[#595959]">AP &amp; Telangana</Link>
            <Link href="/#contact" className="block py-2 text-sm text-[#595959]">Contact</Link>
          </div>
        )}
      </header>

      {/* SECTION B — INTRODUCTORY HERO (Aeline Sky-Blue Rounded Container) */}
      <section className="p-2 sm:p-4 bg-[#FFFFFF]">
        <div className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] aeline-hero-sky px-5 py-16 sm:py-24 text-center text-white">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -bottom-10 inset-x-0 h-32 bg-gradient-to-t from-[#FFFFFF]/65 to-transparent" />
          </div>

          <div className="relative z-10 mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/18 px-3.5 py-1 text-xs font-medium backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#D5FF63]" />
              MST Leadership Connect – Get Together
            </span>

            <h1 className="mt-4 text-3xl sm:text-5xl font-light tracking-tight text-white">
              {lang === "te" ? "మరింత పెద్ద ప్రయాణంలో భాగం అవ్వండి." : "Be Part of Something Bigger."}
            </h1>
            <p className="mt-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-[#D5FF63]">
              One Family. One Vision. One Leadership Network.
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-white/90 leading-relaxed">
              {lang === "te"
                ? "ఆంధ్రప్రదేశ్ మరియు తెలంగాణ అంతటా ఉన్న MST కమ్యూనిటీ నాయకులతో కనెక్ట్ అవ్వండి."
                : "Connect with fellow MST community leaders across Andhra Pradesh and Telangana. Share ideas, strengthen regional connections and contribute to a growing network built on collaboration and collective growth."}
            </p>

            <div className="mt-8">
              <a
                href="#eoi-form"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#D5FF63] px-7 text-base font-medium text-[#111111] shadow-lg transition-transform hover:bg-[#e1ff85] active:scale-[0.98]"
              >
                {lang === "te" ? "మీ ఆసక్తిని తెలియజేయండి" : "Express Your Interest"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION C — WHY JOIN THE INITIATIVE? */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
              Why Join
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-normal text-[#111111]">
              Built on collaboration and collective growth
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Connect Leaders",
                desc: "Build meaningful connections with fellow community leaders.",
                icon: Users,
                style: "bg-[#FFFFFF] border border-[#111111]/10",
              },
              {
                title: "Strengthen Communication",
                desc: "Encourage regional collaboration and information sharing.",
                icon: MessageSquare,
                style: "aeline-blue-card text-white",
              },
              {
                title: "Share Knowledge",
                desc: "Exchange experiences, ideas and opportunities.",
                icon: BookOpen,
                style: "bg-[#F1F3F5]",
              },
              {
                title: "Grow Together",
                desc: "Contribute to a connected and supportive leadership network.",
                icon: TrendingUp,
                style: "bg-[#D5FF63]",
              },
            ].map((card) => {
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

      {/* SECTION D — MULTI-STEP EXPRESSION OF INTEREST FORM */}
      <section id="eoi-form" className="bg-[#F8FAFC] py-14 sm:py-24 border-t border-[#F1F3F5]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl sm:text-4xl font-normal tracking-tight text-[#111111]">
              {lang === "te" ? "ఈ నెట్‌వర్క్‌ను కలిసి నిర్మిద్దాం." : "Let's Build This Network Together."}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#595959]">
              Tell us a little about yourself, your MST community involvement and your regional
              connection. Your information will help us understand your interest in the MST-ATLC
              initiative.
            </p>
          </div>

          {!eoiEnabled ? (
            <div className="mt-8 rounded-[24px] border border-[#111111]/10 bg-[#FFFFFF] p-6 sm:p-8 flex items-start gap-3">
              <Lock className="h-5 w-5 shrink-0 text-[#0569A0] mt-0.5" aria-hidden="true" />
              <div className="text-sm text-[#595959]">
                <p className="font-semibold text-[#111111]">
                  Submissions Currently Paused by Owner
                </p>
                <p className="mt-1">
                  Online expression-of-interest intake is temporarily disabled in Admin Settings.
                </p>
              </div>
            </div>
          ) : successData ? (
            /* DEDICATED SUBMISSION SUCCESS EXPERIENCE */
            <div
              role="status"
              className="mt-8 rounded-[28px] border border-[#111111]/10 bg-[#FFFFFF] p-8 sm:p-10 text-center shadow-sm"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#D5FF63] text-[#111111]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-2xl sm:text-3xl font-medium text-[#111111]">
                {lang === "te" ? "సంప్రదించినందుకు ధన్యవాదాలు!" : "Thank You for Reaching Out!"}
              </h3>
              <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-[#595959] leading-relaxed">
                {successData.message}
              </p>

              {successData.referenceId && (
                <div className="mt-6 inline-block rounded-2xl bg-[#F1F3F5] px-5 py-3">
                  <p className="text-[11px] uppercase tracking-wider text-[#595959]">
                    Submission Reference ID
                  </p>
                  <p className="mt-0.5 text-lg font-semibold text-[#0569A0]">
                    {successData.referenceId}
                  </p>
                </div>
              )}

              <p className="mt-5 text-xs text-[#595959]">
                Note: Submitting an expression of interest does not guarantee automatic membership,
                leadership appointment, or event admission.
              </p>

              <div className="mt-8">
                <Link
                  href="/"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#D5FF63] px-7 text-sm font-medium text-[#111111]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Return to Homepage
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-[28px] border border-[#111111]/10 bg-[#FFFFFF] p-5 sm:p-8 shadow-xs">
              {/* Progress Indicator */}
              <div aria-label="Form Progress" className="mb-8">
                <div className="flex items-center justify-between text-xs text-[#595959] mb-2">
                  <span className="font-medium text-[#0569A0]">
                    Step {step} of 5
                  </span>
                  <span>{stepLabels[step - 1].title}</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {stepLabels.map((s) => (
                    <div
                      key={s.num}
                      className={`h-2 rounded-full transition-colors ${
                        s.num <= step ? "bg-[#087FC1]" : "bg-[#F1F3F5]"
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

              {/* Honeypot */}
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

              {/* STEP 01 — PERSONAL INFORMATION */}
              {step === 1 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-[#111111]">
                    Step 01 — Personal Information
                  </h3>

                  <div>
                    <label htmlFor="j-name" className="block text-sm font-medium text-[#111111]">
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      ref={nameRef}
                      id="j-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                    />
                    {fieldErrors.fullName && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="j-phone" className="block text-sm font-medium text-[#111111]">
                      Mobile / WhatsApp Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      ref={phoneRef}
                      id="j-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="j-email" className="block text-sm font-medium text-[#111111]">
                        Email Address <span className="text-[#595959] font-normal">(Optional)</span>
                      </label>
                      <input
                        ref={emailRef}
                        id="j-email"
                        type="email"
                        inputMode="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="j-lang" className="block text-sm font-medium text-[#111111]">
                        Preferred Language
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
                        <option value="te">తెలుగు (Telugu)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 02 — REGIONAL INFORMATION (State -> District -> Mandal) */}
              {step === 2 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-[#111111]">
                    Step 02 — Regional Information
                  </h3>

                  <div>
                    <label htmlFor="j-state" className="block text-sm font-medium text-[#111111]">
                      State <span className="text-red-600">*</span>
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
                      <option value="">Select state...</option>
                      <option value="Andhra Pradesh">Andhra Pradesh (28 Districts)</option>
                      <option value="Telangana">Telangana (33 Districts)</option>
                    </select>
                    {fieldErrors.state && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.state}</p>
                    )}
                  </div>

                  {stateName && (
                    <div className="space-y-2">
                      <label htmlFor="j-dist" className="block text-sm font-medium text-[#111111]">
                        District <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#595959]" />
                        <input
                          type="search"
                          value={districtSearch}
                          onChange={(e) => setDistrictSearch(e.target.value)}
                          placeholder="Filter districts..."
                          aria-label="Filter districts"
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
                          {availableDistricts.length === 0
                            ? "No matching districts"
                            : "Select district..."}
                        </option>
                        {availableDistricts.map((d) => (
                          <option key={d.id} value={d.name}>
                            {lang === "te" ? `${d.nameTe} (${d.name})` : d.name}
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
                        Mandal <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#595959]" />
                        <input
                          type="search"
                          value={mandalSearch}
                          onChange={(e) => setMandalSearch(e.target.value)}
                          placeholder="Filter mandals..."
                          aria-label="Filter mandals"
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
                          {availableMandals.length === 0
                            ? "No matching mandals"
                            : "Select mandal..."}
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
                </div>
              )}

              {/* STEP 03 — MST COMMUNITY & BACKGROUND */}
              {step === 3 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-[#111111]">
                    Step 03 — Community &amp; Involvement
                  </h3>

                  <div>
                    <label htmlFor="j-rank" className="block text-sm font-medium text-[#111111]">
                      Current MST Involvement / Rank{" "}
                      <span className="text-[#595959] font-normal">(Optional)</span>
                    </label>
                    <input
                      id="j-rank"
                      type="text"
                      value={mstRank}
                      onChange={(e) => setMstRank(e.target.value)}
                      placeholder="e.g., Avengers & Above, Active Community Contributor"
                      className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base"
                    />
                  </div>

                  <div>
                    <p className="block text-sm font-medium text-[#111111] mb-2">
                      Areas of Interest{" "}
                      <span className="text-[#595959] font-normal">(Optional)</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {CONTRIBUTION_OPTIONS.map((area) => {
                        const active = selectedAreas.includes(area);
                        return (
                          <button
                            key={area}
                            type="button"
                            onClick={() => toggleArea(area)}
                            aria-pressed={active}
                            className={`min-h-[42px] rounded-full px-4 text-xs sm:text-sm font-medium transition-colors ${
                              active
                                ? "bg-[#D5FF63] text-[#111111]"
                                : "bg-[#F1F3F5] text-[#595959] hover:text-[#111111]"
                            }`}
                          >
                            {area}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 04 — INTEREST & CONSENT */}
              {step === 4 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-semibold text-[#111111]">
                    Step 04 — Interest &amp; Privacy Consent
                  </h3>

                  <div>
                    <label htmlFor="j-motivation" className="block text-sm font-medium text-[#111111]">
                      Why would you like to connect with MST-ATLC?{" "}
                      <span className="text-[#595959] font-normal">(Optional)</span>
                    </label>
                    <textarea
                      id="j-motivation"
                      rows={4}
                      maxLength={1000}
                      value={motivation}
                      onChange={(e) => setMotivation(e.target.value)}
                      placeholder="Share your thoughts, experience, or how you hope to contribute..."
                      className="mt-1.5 w-full rounded-xl border border-[#111111]/15 bg-[#F8FAFC] p-4 text-base"
                    />
                  </div>

                  <div className="rounded-2xl bg-[#F8FAFC] border border-[#111111]/10 p-4 text-xs sm:text-sm text-[#595959] space-y-2">
                    <p className="font-semibold text-[#111111]">
                      Privacy &amp; Data-Use Declaration
                    </p>
                    <p>
                      Your details are collected solely to evaluate interest in the informal
                      MST-ATLC leadership network and communicate initiative updates. Only
                      authorised MST-ATLC administrators can access submissions; data is never
                      published publicly. Submitting this form does not confer membership or
                      appointment. View our{" "}
                      <Link href="/#privacy" className="text-[#0569A0] underline">
                        Privacy Notice
                      </Link>{" "}
                      or{" "}
                      <Link href="/#contact" className="text-[#0569A0] underline">
                        Contact
                      </Link>
                      .
                    </p>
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
                      I have read the Privacy &amp; Data-Use Declaration and explicitly consent to
                      authorised MST-ATLC administrators reviewing my submission.{" "}
                      <span className="text-red-600">*</span>
                    </span>
                  </label>
                  {fieldErrors.consent && (
                    <p className="text-xs text-red-700">{fieldErrors.consent}</p>
                  )}
                </div>
              )}

              {/* STEP 05 — REVIEW & SUBMIT */}
              {step === 5 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-semibold text-[#111111]">
                    Step 05 — Review &amp; Submit
                  </h3>

                  <div className="space-y-3 text-sm">
                    <div className="rounded-2xl bg-[#F8FAFC] p-4 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#0569A0]">Personal Information</p>
                        <p className="mt-1 font-medium text-[#111111]">{fullName}</p>
                        <p className="text-[#595959]">
                          {phone} {email ? `• ${email}` : ""} ({preferredLanguage.toUpperCase()})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-xs font-medium text-[#0569A0] hover:underline py-1"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="rounded-2xl bg-[#F8FAFC] p-4 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#0569A0]">Regional Information</p>
                        <p className="mt-1 font-medium text-[#111111]">
                          {mandalName}, {districtName}
                        </p>
                        <p className="text-[#595959]">{stateName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs font-medium text-[#0569A0] hover:underline py-1"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="rounded-2xl bg-[#F8FAFC] p-4 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#0569A0]">Community &amp; Interest</p>
                        <p className="mt-1 text-[#111111]">
                          Rank: {mstRank || "Not specified"}
                        </p>
                        <p className="text-[#595959]">
                          Areas: {selectedAreas.length > 0 ? selectedAreas.join(", ") : "None selected"}
                        </p>
                        {motivation && <p className="mt-1 text-[#595959]">{motivation}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="text-xs font-medium text-[#0569A0] hover:underline py-1"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Footer */}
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
