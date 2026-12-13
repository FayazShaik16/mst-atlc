"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollManager() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    document.body.style.overflow = "";
    if (pathname !== "/") return;

    const hash = window.location.hash;
    if (hash && hash !== "#home") return;

    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      document.body.style.overflow = "";
      if (window.location.pathname === "/") {
        const hash = window.location.hash;
        if (!hash || hash === "#home") {
          window.requestAnimationFrame(() => {
            window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
          });
        }
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  return null;
}
