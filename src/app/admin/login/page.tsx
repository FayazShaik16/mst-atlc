"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, KeyRound, ArrowLeft } from "lucide-react";
import { useLang } from "@/lib/i18n";

export default function AdminLoginPage() {
  const router = useRouter();
  const { adminLang, setAdminLang, ta } = useLang();
  const [mode, setMode] = useState<"login" | "reset-request" | "reset-confirm">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.replace("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetRequest(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Request failed.");
      } else {
        setInfo(data.message || "Reset request processed.");
        setMode("reset-confirm");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "confirm", token, newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Reset failed.");
      } else {
        setInfo("Password updated. You may now sign in.");
        setMode("login");
        setPassword("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#111111]/10 bg-[#FFFFFF] p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#087FC1] text-white">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-[#111111]">
                {ta("adminLoginTitle")}
              </h1>
              <p className="text-xs text-[#595959]">
                {ta("adminLoginSub")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAdminLang(adminLang === "en" ? "te" : "en")}
            className="rounded-full bg-[#F1F3F5] px-3 py-1.5 text-xs font-medium text-[#111111]"
          >
            {adminLang === "en" ? "తెలుగు" : "EN"}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {info && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-[#087FC1]/20 bg-[#F8FAFC] px-4 py-3 text-sm text-[#111111]"
          >
            {info}
          </div>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-[#111111]">
                {ta("adminEmailLabel")}
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base text-[#111111] focus:border-[#087FC1] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-[#111111]">
                {ta("adminPasswordLabel")}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base text-[#111111] focus:border-[#087FC1] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#D5FF63] px-6 text-sm font-semibold text-[#111111] hover:bg-[#e1ff85] disabled:opacity-60"
            >
              {loading ? ta("adminSigningIn") : ta("adminSignInBtn")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="pt-2 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setInfo("");
                  setMode("reset-request");
                }}
                className="text-[#0569A0] hover:underline py-2"
              >
                {ta("adminResetLink")}
              </button>
              <span className="text-[#595959]">{ta("adminNoPublicReg")}</span>
            </div>
          </form>
        )}

        {mode === "reset-request" && (
          <form onSubmit={handleResetRequest} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-sm font-medium text-[#111111]">
                Administrator Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base text-[#111111]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#087FC1] px-6 text-sm font-medium text-white"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              {loading ? "Requesting..." : "Send Reset Token"}
            </button>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="flex items-center gap-1.5 text-xs text-[#595959] hover:text-[#111111] py-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to sign in
            </button>
          </form>
        )}

        {mode === "reset-confirm" && (
          <form onSubmit={handleResetConfirm} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reset-token" className="block text-sm font-medium text-[#111111]">
                Reset Token
              </label>
              <input
                id="reset-token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base text-[#111111]"
              />
            </div>
            <div>
              <label htmlFor="reset-new-pw" className="block text-sm font-medium text-[#111111]">
                New Password (min 10 characters)
              </label>
              <input
                id="reset-new-pw"
                type="password"
                required
                minLength={10}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#111111]/15 bg-[#F8FAFC] px-4 text-base text-[#111111]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#D5FF63] px-6 text-sm font-semibold text-[#111111]"
            >
              {loading ? "Updating..." : "Confirm New Password"}
            </button>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="flex items-center gap-1.5 text-xs text-[#595959] hover:text-[#111111] py-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to sign in
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
