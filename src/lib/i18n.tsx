"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { EN_DICT, TE_DICT, type DictKey, type Lang } from "./i18n/dictionaries";

export type { Lang, DictKey };

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: DictKey) => string;
  adminLang: Lang;
  setAdminLang: (l: Lang) => void;
  ta: (key: DictKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (k) => EN_DICT[k],
  adminLang: "en",
  setAdminLang: () => {},
  ta: (k) => EN_DICT[k],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [adminLang, setAdminLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("mst_atlc_lang");
      if (saved === "te" || saved === "en") {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLangState(saved);
        document.documentElement.lang = saved === "te" ? "te" : "en";
      }
      const savedAdmin = window.localStorage.getItem("mst_atlc_admin_lang");
      if (savedAdmin === "te" || savedAdmin === "en") {
        setAdminLangState(savedAdmin);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem("mst_atlc_lang", next);
      document.documentElement.lang = next === "te" ? "te" : "en";
    } catch {
      // ignore
    }
  };

  const setAdminLang = (next: Lang) => {
    setAdminLangState(next);
    try {
      window.localStorage.setItem("mst_atlc_admin_lang", next);
    } catch {
      // ignore
    }
  };

  const t = (key: DictKey) => (lang === "te" ? TE_DICT[key] : EN_DICT[key]) || EN_DICT[key];
  const ta = (key: DictKey) =>
    (adminLang === "te" ? TE_DICT[key] : EN_DICT[key]) || EN_DICT[key];

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, t, adminLang, setAdminLang, ta }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}
