"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useLang } from "@/lib/i18n";

interface RetreatRow {
  id: string;
  label: string;
  value: string;
  status: "confirmed" | "pending";
}

export function RetreatClient() {
  const { ta } = useLang();
  const [items, setItems] = useState<RetreatRow[]>([]);
  const [newLabel, setNewLabel] = useState("");
  const [newValue, setNewValue] = useState("");
  const [newStatus, setNewStatus] = useState<"confirmed" | "pending">("pending");
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/admin/retreat");
    if (res.ok) {
      const data = (await res.json()) as { items: RetreatRow[] };
      setItems(data.items);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/retreat")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { items: RetreatRow[] } | null) => {
        if (active && d) setItems(d.items);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newLabel || !newValue) return;
    await fetch("/api/admin/retreat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: newLabel, value: newValue, status: newStatus }),
    });
    setNewLabel("");
    setNewValue("");
    setMessage("Retreat item added.");
    await load();
  }

  async function handleUpdate(item: RetreatRow) {
    await fetch("/api/admin/retreat", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    setMessage(`Saved "${item.label}" (${item.status}).`);
    await load();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/retreat?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#111111]">{ta("adminRetreatHeading")}</h1>
        <p className="mt-1 text-sm text-[#595959]">
          Only items marked <strong>Confirmed</strong> appear in the public Confirmed Baseline
          card. Pending items remain clearly labelled as pending.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-[#087FC1]/25 bg-[#FFFFFF] p-3 text-sm text-[#0569A0]">
          {message}
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-5 grid grid-cols-1 gap-3 sm:grid-cols-4 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#595959]">Field Label</label>
          <input
            type="text"
            required
            placeholder="e.g., Schedule"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-base"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-[#595959]">Details</label>
          <input
            type="text"
            required
            placeholder="e.g., Pending Confirmation"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-base"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as "confirmed" | "pending")}
            className="min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
          </select>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[#D5FF63] px-4 text-sm font-medium text-[#111111]"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4 sm:p-5 flex flex-col gap-3 lg:flex-row lg:items-center"
          >
            <input
              type="text"
              value={item.label}
              onChange={(e) => {
                const copy = [...items];
                copy[idx] = { ...item, label: e.target.value };
                setItems(copy);
              }}
              aria-label="Retreat label"
              className="min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm font-medium lg:w-56"
            />
            <input
              type="text"
              value={item.value}
              onChange={(e) => {
                const copy = [...items];
                copy[idx] = { ...item, value: e.target.value };
                setItems(copy);
              }}
              aria-label="Retreat value"
              className="min-h-[44px] flex-1 rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
            />
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={item.status}
                onChange={(e) => {
                  const copy = [...items];
                  copy[idx] = {
                    ...item,
                    status: e.target.value as "confirmed" | "pending",
                  };
                  setItems(copy);
                }}
                aria-label="Retreat status"
                className={`min-h-[44px] rounded-full px-3.5 text-xs font-semibold ${
                  item.status === "confirmed"
                    ? "bg-[#D5FF63] text-[#111111]"
                    : "bg-[#F1F3F5] text-[#595959]"
                }`}
              >
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
              </select>
              <button
                type="button"
                onClick={() => handleUpdate(item)}
                className="min-h-[44px] rounded-full bg-[#087FC1] px-4 text-xs font-medium text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                aria-label={`Delete ${item.label}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F3F5] text-red-700"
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
