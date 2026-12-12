"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";

export function SettingsClient() {
  const { ta } = useLang();
  const [settings, setSettings] = useState<Record<string, string>>({
    eoi_enabled: "false",
    verified_email: "",
    verified_phone: "",
    verified_whatsapp: "",
    retention_days: "180",
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d: { settings: Record<string, string> }) => {
        if (d.settings) setSettings(d.settings);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) setMessage("Settings saved and applied.");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#111111]">{ta("adminSettingsHeading")}</h1>
        <p className="mt-1 text-sm text-[#595959]">
          Control public EOI form activation, verified contact channels, and data retention.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-[#087FC1]/25 bg-[#FFFFFF] p-3 text-sm text-[#0569A0]">
          {message}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-6 space-y-5 max-w-2xl"
      >
        <div className="flex items-center justify-between gap-4 rounded-xl bg-[#F8FAFC] p-4">
          <div>
            <p className="text-sm font-semibold text-[#111111]">
              Public Expression-of-Interest Form
            </p>
            <p className="text-xs text-[#595959]">
              Enable only after owner approval of intake recipient and consent wording.
            </p>
          </div>
          <select
            value={settings.eoi_enabled || "false"}
            onChange={(e) => setSettings({ ...settings, eoi_enabled: e.target.value })}
            aria-label="Expression of interest form status"
            className="min-h-[42px] rounded-xl border border-[#111111]/12 bg-[#FFFFFF] px-3 text-sm"
          >
            <option value="false">Preview Only (Disabled)</option>
            <option value="true">Active (Accepting Submissions)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#111111]">
            Verified Contact Email
          </label>
          <input
            type="email"
            placeholder="Leave blank until owner-verified"
            value={settings.verified_email || ""}
            onChange={(e) => setSettings({ ...settings, verified_email: e.target.value })}
            className="mt-1.5 w-full min-h-[46px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-4 text-base"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-[#111111]">
              Verified Phone
            </label>
            <input
              type="text"
              placeholder="Leave blank until owner-verified"
              value={settings.verified_phone || ""}
              onChange={(e) => setSettings({ ...settings, verified_phone: e.target.value })}
              className="mt-1.5 w-full min-h-[46px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-4 text-base"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#111111]">
              Data Retention Window (Days)
            </label>
            <input
              type="number"
              min={30}
              max={730}
              value={settings.retention_days || "180"}
              onChange={(e) => setSettings({ ...settings, retention_days: e.target.value })}
              className="mt-1.5 w-full min-h-[46px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-4 text-base"
            />
          </div>
        </div>

        <button
          type="submit"
          className="min-h-[48px] rounded-full bg-[#D5FF63] px-7 text-sm font-semibold text-[#111111]"
        >
          Save Settings
        </button>
      </form>
    </div>
  );
}
