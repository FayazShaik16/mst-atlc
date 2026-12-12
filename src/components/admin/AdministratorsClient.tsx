"use client";

import { useEffect, useState } from "react";
import { UserPlus, Trash2 } from "lucide-react";
import type { AdminRole } from "@/lib/auth";
import { useLang } from "@/lib/i18n";

interface AdminRow {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  is_active: number;
  last_login_at: string | null;
}

export function AdministratorsClient() {
  const { ta } = useLang();
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("content_admin");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/admin/administrators");
    if (res.ok) {
      const data = (await res.json()) as { admins: AdminRow[] };
      setAdmins(data.admins);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/administrators")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { admins: AdminRow[] } | null) => {
        if (active && d) setAdmins(d.admins);
      });
    return () => {
      active = false;
    };
  }, []);

  async function addAdmin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/admin/administrators", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to add administrator.");
    } else {
      setName("");
      setEmail("");
      setPassword("");
      setMessage("Administrator account created.");
      await load();
    }
  }

  async function updateAdmin(id: string, nextRole: AdminRole, isActive: boolean) {
    setError("");
    const res = await fetch("/api/admin/administrators", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role: nextRole, isActive }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) setError(data.error || "Update failed.");
    else await load();
  }

  async function deleteAdmin(id: string) {
    setError("");
    const res = await fetch(`/api/admin/administrators?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) setError(data.error || "Delete failed.");
    else await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#111111]">
          {ta("adminAdminsHeading")}
        </h1>
        <p className="mt-1 text-sm text-[#595959]">
          Owner-only access control. No public registration exists.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-[#087FC1]/25 bg-[#FFFFFF] p-3 text-sm text-[#0569A0]">
          {message}
        </div>
      )}

      <form
        onSubmit={addAdmin}
        className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#595959]">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-base"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#595959]">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-base"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#595959]">
            Temp Password (10+ chars)
          </label>
          <input
            type="password"
            required
            minLength={10}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-base"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#595959]">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as AdminRole)}
            className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
          >
            <option value="content_admin">Content Administrator</option>
            <option value="submission_admin">Submission Administrator</option>
            <option value="owner">Owner / Super Admin</option>
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#D5FF63] px-5 text-sm font-medium text-[#111111]"
        >
          <UserPlus className="h-4 w-4" />
          Provision
        </button>
      </form>

      <div className="space-y-3">
        {admins.map((a) => (
          <div
            key={a.id}
            className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-semibold text-[#111111]">{a.name}</p>
              <p className="text-xs text-[#595959]">{a.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={a.role}
                onChange={(e) =>
                  updateAdmin(a.id, e.target.value as AdminRole, a.is_active === 1)
                }
                aria-label={`Role for ${a.email}`}
                className="min-h-[40px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-xs"
              >
                <option value="owner">Owner / Super Admin</option>
                <option value="content_admin">Content Administrator</option>
                <option value="submission_admin">Submission Administrator</option>
              </select>
              <button
                type="button"
                onClick={() => updateAdmin(a.id, a.role, a.is_active !== 1)}
                className={`min-h-[40px] rounded-full px-3 text-xs font-medium ${
                  a.is_active === 1
                    ? "bg-[#D5FF63] text-[#111111]"
                    : "bg-[#F1F3F5] text-[#595959]"
                }`}
              >
                {a.is_active === 1 ? "Active" : "Disabled"}
              </button>
              <button
                type="button"
                onClick={() => deleteAdmin(a.id)}
                aria-label={`Delete ${a.email}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F3F5] text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
