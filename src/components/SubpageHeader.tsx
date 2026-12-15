"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Menu, X } from "lucide-react";
import { useLang } from "@/lib/i18n";

interface SubpageHeaderProps {
  currentPath: "/about" | "/leadership" | "/retreat" | "/contact";
}

export function SubpageHeader({ currentPath }: SubpageHeaderProps) {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: t("navHome") },
    { href: "/about", label: t("navAbout") },
    { href: "/leadership", label: t("navNetwork") },
    { href: "/retreat", label: t("navRetreat") },
    { href: "/maps", label: t("navMaps") },
    { href: "/directory", label: t("navDirectory") },
    { href: "/contact", label: t("navContact") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#111111]/8 bg-[#FFFFFF]/90 backdrop-blur-md safe-top">
      <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/"
            scroll={true}
            className="inline-flex shrink-0 min-h-[38px] items-center gap-1.5 rounded-full bg-[#F1F3F5] px-3 text-xs font-medium text-[#111111] hover:bg-[#e5e8eb]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("navHome")}</span>
          </Link>
          <span className="hidden sm:inline-flex h-8 min-w-[38px] px-1.5 items-center justify-center rounded-full bg-[#087FC1] text-[9px] font-bold text-white">
            APTLC
          </span>
          <span className="hidden md:inline truncate text-sm font-semibold text-[#111111]">
            {t("brandName")}
          </span>
        </div>

        <nav aria-label="Secondary Navigation" className="hidden lg:flex items-center gap-1">
          {links.slice(1).map((item) => {
            const active = currentPath === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-[#F1F3F5] font-medium text-[#111111]"
                    : "text-[#595959] hover:bg-[#F8FAFC] hover:text-[#111111]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "te" : "en")}
            aria-label="Toggle English or Telugu"
            className="min-h-[38px] rounded-full bg-[#F1F3F5] px-3 text-xs font-medium text-[#111111]"
          >
            {t("langSwitchLabel")}
          </button>
          <Link
            href="/join-us"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-[#D5FF63] px-3.5 text-xs font-semibold text-[#111111] hover:bg-[#e1ff85]"
          >
            <span>{t("joinInitiative")}</span>
            <ArrowUpRight className="hidden sm:inline h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F3F5] text-[#111111] lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#F1F3F5] bg-[#FFFFFF] px-4 py-4 space-y-1.5 lg:hidden">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              scroll={true}
              onClick={() => setOpen(false)}
              className={`block rounded-xl px-3 py-2.5 text-sm ${
                currentPath === item.href
                  ? "bg-[#F8FAFC] font-semibold text-[#0569A0]"
                  : "text-[#111111] hover:bg-[#F1F3F5]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
