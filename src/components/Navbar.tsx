"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { NAV_ITEMS } from "@/data/siteContent";
import { useLang } from "@/lib/i18n";

export function Navbar() {
  const { lang, setLang, t } = useLang();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");
  const [scrolled, setScrolled] = useState(false);

  const navLabelMap: Record<string, string> = {
    vision: t("navVision"),
    mission: t("navMission"),
    aspiration: t("navAspiration"),
    region: t("navRegions"),
    about: t("navAbout"),
    network: t("navNetwork"),
    retreat: t("navRetreat"),
    activities: t("navActivities"),
    journey: t("navJourney"),
    contact: t("navContact"),
  };

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const resetTopIfNoHash = () => {
      if (!window.location.hash || window.location.hash === "#home") {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    };
    resetTopIfNoHash();
    window.addEventListener("popstate", resetTopIfNoHash);
    return () => window.removeEventListener("popstate", resetTopIfNoHash);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ["home", ...NAV_ITEMS.map((item) => item.id), "join"];
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveId(id);
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 safe-top px-2.5 sm:px-8 pointer-events-none">
        <nav
          aria-label="Primary Navigation"
          className={`pointer-events-auto mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-1.5 rounded-full px-2.5 sm:px-5 transition-all duration-300 ${
            scrolled
              ? "nav-translucent text-[#111111]"
              : "nav-hero-transparent text-[#FFFFFF]"
          }`}
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              if (window.location.hash) {
                window.history.replaceState(null, "", "/");
              }
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex min-w-0 items-center gap-2 rounded-full py-1 pr-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5FF63]"
          >
            <span
              aria-hidden="true"
              className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold tracking-tight transition-colors ${
                scrolled
                  ? "border-[#087FC1]/30 bg-[#087FC1] text-[#FFFFFF]"
                  : "border-white/50 bg-white/20 text-[#FFFFFF]"
              }`}
            >
              APTL
            </span>
            <span className="flex min-w-0 flex-col leading-none">
              <span className="truncate text-xs sm:text-sm font-semibold tracking-tight">
                {t("brandName")}
              </span>
              <span
                className={`hidden sm:block text-[10px] font-normal ${
                  scrolled ? "text-[#595959]" : "text-white/80"
                }`}
              >
                {t("brandSub")}
              </span>
            </span>
          </a>

          {/* Minimal Navigation Links */}
          <ul className="hidden lg:flex items-center gap-1">
            <li>
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  if (window.location.hash) {
                    window.history.replaceState(null, "", "/");
                  }
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`rounded-full px-3.5 py-2 text-sm font-normal transition-colors ${
                  scrolled
                    ? activeId === "home"
                      ? "bg-[#F1F3F5] text-[#111111] font-medium"
                      : "text-[#595959] hover:bg-[#F8FAFC] hover:text-[#111111]"
                    : activeId === "home"
                    ? "bg-white/25 text-white font-medium"
                    : "text-white/90 hover:bg-white/15 hover:text-white"
                }`}
              >
                {t("navHome")}
              </a>
            </li>
            <li>
              <Link
                href="/maps"
                className={`rounded-full px-3.5 py-2 text-sm font-normal transition-colors ${
                  scrolled
                    ? "text-[#595959] hover:bg-[#F8FAFC] hover:text-[#111111]"
                    : "text-white/90 hover:bg-white/15 hover:text-white"
                }`}
              >
                {t("navMaps")}
              </Link>
            </li>
            <li>
              <Link
                href="/directory"
                className={`rounded-full px-3.5 py-2 text-sm font-normal transition-colors ${
                  scrolled
                    ? "text-[#595959] hover:bg-[#F8FAFC] hover:text-[#111111]"
                    : "text-white/90 hover:bg-white/15 hover:text-white"
                }`}
              >
                {t("navDirectory")}
              </Link>
            </li>
            {NAV_ITEMS.filter((i) => i.id !== "region").slice(0, 4).map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`rounded-full px-3.5 py-2 text-sm font-normal transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5FF63] ${
                      scrolled
                        ? isActive
                          ? "bg-[#F1F3F5] text-[#111111] font-medium"
                          : "text-[#595959] hover:bg-[#F8FAFC] hover:text-[#111111]"
                        : isActive
                        ? "bg-white/25 text-white font-medium"
                        : "text-white/85 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    {navLabelMap[item.id] || item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Bright Lime CTA & Language Switcher on the Right */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "te" : "en")}
              aria-label="Toggle English or Telugu"
              className={`inline-flex min-h-[38px] sm:min-h-[40px] items-center rounded-full px-2.5 sm:px-3 text-[11px] sm:text-xs font-medium transition-colors ${
                scrolled
                  ? "bg-[#F1F3F5] text-[#111111] hover:bg-[#e5e9ee]"
                  : "bg-white/15 text-white hover:bg-white/25 border border-white/25"
              }`}
            >
              {lang === "en" ? "తెలుగు" : "EN"}
            </button>

            <Link
              href="/join-us"
              className="inline-flex min-h-[38px] sm:min-h-[44px] items-center gap-1 rounded-full bg-[#D5FF63] px-3 sm:px-5 text-[11px] sm:text-sm font-medium text-[#111111] transition-transform active:scale-[0.98] hover:bg-[#e1ff85] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              <span>{t("joinInitiative")}</span>
              <ArrowUpRight className="hidden sm:inline h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className={`inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border lg:hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5FF63] ${
                scrolled
                  ? "border-[#111111]/12 bg-[#F1F3F5] text-[#111111] hover:bg-[#E5E9EE]"
                  : "border-white/30 bg-white/15 text-white hover:bg-white/25"
              }`}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Clean White & Sky-Blue Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-40 flex flex-col bg-[#FFFFFF] px-5 pt-24 pb-8 safe-bottom lg:hidden overflow-y-auto"
        >
          <div className="mb-4 flex items-center justify-between border-b border-[#F1F3F5] pb-3">
            <span className="text-xs font-medium tracking-wider text-[#0569A0]">
              Navigation
            </span>
            <span className="text-xs text-[#595959]">AP &amp; Telangana</span>
          </div>

          <ul className="flex flex-col gap-1.5">
            <li>
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick();
                  if (window.location.hash) {
                    window.history.replaceState(null, "", "/");
                  }
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="flex min-h-[48px] items-center justify-between rounded-2xl px-4 text-base text-[#111111] font-medium bg-[#F8FAFC]"
              >
                <span>{t("navHome")}</span>
                <span>↑</span>
              </a>
            </li>
            <li>
              <Link
                href="/maps"
                onClick={handleNavClick}
                className="flex min-h-[48px] items-center justify-between rounded-2xl px-4 text-base text-[#0569A0] font-medium bg-[#F8FAFC]"
              >
                <span>{t("navMaps")}</span>
                <span>→</span>
              </Link>
            </li>
            <li>
              <Link
                href="/directory"
                onClick={handleNavClick}
                className="flex min-h-[48px] items-center justify-between rounded-2xl px-4 text-base text-[#0569A0] font-medium bg-[#F8FAFC]"
              >
                <span>{t("navDirectory")}</span>
                <span>→</span>
              </Link>
            </li>
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={handleNavClick}
                    className={`flex min-h-[48px] items-center justify-between rounded-2xl px-4 text-base transition-colors ${
                      isActive
                        ? "bg-[#F8FAFC] text-[#0569A0] font-medium border border-[#087FC1]/20"
                        : "text-[#111111] font-normal hover:bg-[#F1F3F5]"
                    }`}
                  >
                    <span>{navLabelMap[item.id] || item.label}</span>
                    {isActive && (
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D5FF63] border border-[#111111]/20" aria-hidden="true" />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="mt-auto pt-6 space-y-3">
            <Link
              href="/join-us"
              onClick={handleNavClick}
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#D5FF63] px-6 text-base font-medium text-[#111111] active:scale-[0.98]"
            >
              Express Interest
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <p className="text-center text-xs text-[#595959]">
              {t("informalStatusBadge")}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
