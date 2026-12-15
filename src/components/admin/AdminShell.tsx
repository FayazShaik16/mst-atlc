"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Calendar,
  Inbox,
  Send,
  Network,
  MapPin,
  Image as ImageIcon,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import type { AdminRole } from "@/lib/auth";
import { useLang, type DictKey } from "@/lib/i18n";

interface AdminShellProps {
  admin: {
    id: string;
    email: string;
    name: string;
    role: AdminRole;
  };
  children: ReactNode;
}

const NAV_LINKS: Array<{
  href: string;
  labelKey: DictKey;
  icon: typeof LayoutDashboard;
  roles: AdminRole[];
}> = [
  {
    href: "/admin",
    labelKey: "adminNavDashboard",
    icon: LayoutDashboard,
    roles: ["owner", "content_admin", "submission_admin"],
  },
  {
    href: "/admin/content",
    labelKey: "adminNavContent",
    icon: FileText,
    roles: ["owner", "content_admin"],
  },
  {
    href: "/admin/retreat",
    labelKey: "adminNavRetreat",
    icon: Calendar,
    roles: ["owner", "content_admin"],
  },
  {
    href: "/admin/submissions",
    labelKey: "adminNavSubmissions",
    icon: Inbox,
    roles: ["owner", "submission_admin"],
  },
  {
    href: "/admin/broadcast",
    labelKey: "adminNavBroadcast",
    icon: Send,
    roles: ["owner", "submission_admin"],
  },
  {
    href: "/admin/network",
    labelKey: "adminNavNetwork",
    icon: Network,
    roles: ["owner", "content_admin"],
  },
  {
    href: "/admin/regions",
    labelKey: "adminNavRegions",
    icon: MapPin,
    roles: ["owner", "content_admin"],
  },
  {
    href: "/admin/leadership-matrix",
    labelKey: "adminNavMatrix",
    icon: Network,
    roles: ["owner", "content_admin"],
  },
  {
    href: "/admin/media",
    labelKey: "adminNavMedia",
    icon: ImageIcon,
    roles: ["owner", "content_admin"],
  },
  {
    href: "/admin/administrators",
    labelKey: "adminNavAdmins",
    icon: Users,
    roles: ["owner"],
  },
  {
    href: "/admin/settings",
    labelKey: "adminNavSettings",
    icon: Settings,
    roles: ["owner"],
  },
];

export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { adminLang, setAdminLang, ta } = useLang();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const visibleLinks = NAV_LINKS.filter((item) => item.roles.includes(admin.role));

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F8FAFC] text-[#111111] flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-[#111111]/8 bg-[#FFFFFF] px-3 sm:px-4 lg:hidden safe-top">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open admin menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#111111]/10 bg-[#F8FAFC] text-[#111111]"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="min-w-0 truncate text-xs sm:text-sm font-semibold text-[#111111]">{ta("adminTitle")}</span>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAdminLang(adminLang === "en" ? "te" : "en")}
            className="min-h-[36px] rounded-full bg-[#F1F3F5] px-2.5 text-[11px] sm:text-xs font-medium text-[#111111]"
          >
            {adminLang === "en" ? "తెలుగు" : "EN"}
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#F1F3F5] px-2.5 sm:px-3 text-[11px] sm:text-xs font-medium text-[#111111]"
          >
            Site
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-[#111111]/8 lg:bg-[#FFFFFF] lg:shrink-0">
        <div className="flex h-16 items-center justify-between border-b border-[#111111]/8 px-5">
          <div>
            <p className="text-sm font-semibold text-[#111111]">{ta("adminTitle")}</p>
            <p className="text-[11px] text-[#595959] capitalize">
              {admin.role.replace("_", " ")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAdminLang(adminLang === "en" ? "te" : "en")}
            aria-label="Toggle admin language"
            className="rounded-full bg-[#F1F3F5] px-2.5 py-1 text-[11px] font-medium text-[#111111] hover:bg-[#e5e8eb]"
          >
            {adminLang === "en" ? "తెలుగు" : "EN"}
          </button>
        </div>

        <nav aria-label="Admin Navigation" className="flex-1 space-y-1 p-3 overflow-y-auto">
          {visibleLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm transition-colors ${
                  active
                    ? "bg-[#087FC1]/10 font-medium text-[#0569A0]"
                    : "text-[#595959] hover:bg-[#F1F3F5] hover:text-[#111111]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{ta(item.labelKey)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#111111]/8 p-3 space-y-2">
          <Link
            href="/"
            className="flex min-h-[42px] items-center justify-between rounded-xl bg-[#F8FAFC] px-3.5 text-xs font-medium text-[#111111] hover:bg-[#F1F3F5]"
          >
            <span>{ta("adminViewSite")}</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#0569A0]" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full min-h-[42px] items-center gap-2.5 rounded-xl px-3.5 text-xs font-medium text-[#595959] hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{ta("adminSignOut")} ({admin.name})</span>
          </button>
        </div>
      </aside>

      {/* Mobile Collapsible Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin Mobile Menu"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-[#171717]/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#FFFFFF] p-4 shadow-xl safe-top safe-bottom">
            <div className="flex items-center justify-between border-b border-[#111111]/8 pb-3">
              <div>
                <p className="text-sm font-semibold text-[#111111]">APTLC Admin</p>
                <p className="text-xs text-[#595959]">{admin.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close admin menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1F3F5] text-[#111111]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-3 flex-1 space-y-1 overflow-y-auto">
              {visibleLinks.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 text-sm ${
                      active
                        ? "bg-[#087FC1]/10 font-medium text-[#0569A0]"
                        : "text-[#595959] hover:bg-[#F1F3F5] hover:text-[#111111]"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{ta(item.labelKey)}</span>
                  </Link>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex min-h-[46px] items-center gap-2.5 rounded-xl bg-[#F1F3F5] px-4 text-sm font-medium text-red-700"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl">{children}</main>
    </div>
  );
}
