"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useLang } from "@/lib/i18n";

interface CityRow {
  id: string;
  name: string;
  state: "Andhra Pradesh" | "Telangana";
  x: number;
  y: number;
  note: string;
  is_visible: number;
}

export function RegionsClient() {
  const { ta } = useLang();
  const [cities, setCities] = useState<CityRow[]>([]);
  const [newName, setNewName] = useState("");
  const [newState, setNewState] = useState<"Andhra Pradesh" | "Telangana">("Andhra Pradesh");
  const [newNote, setNewNote] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/admin/regions");
    if (res.ok) {
      const data = (await res.json()) as { cities: CityRow[] };
      setCities(data.cities);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/regions")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { cities: CityRow[] } | null) => {
        if (active && d) setCities(d.cities);
      });
    return () => {
      active = false;
    };
  }, []);

  async function addCity(e: React.FormEvent) {
    e.preventDefault();
    if (!newName || !newNote) return;
    await fetch("/api/admin/regions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, state: newState, note: newNote }),
    });
    setNewName("");
    setNewNote("");
    setMessage("City added.");
    await load();
  }

  async function saveCity(city: CityRow) {
    await fetch("/api/admin/regions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: city.id,
        name: city.name,
        note: city.note,
        isVisible: city.is_visible === 1,
      }),
    });
    setMessage(`Updated ${city.name}.`);
    await load();
  }

  async function deleteCity(id: string) {
    await fetch(`/api/admin/regions?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#111111]">
          {ta("adminRegionsHeading")}
        </h1>
        <p className="mt-1 text-sm text-[#595959]">
          Manage Andhra Pradesh and Telangana example cities without implying appointed
          coordinators.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-[#087FC1]/25 bg-[#FFFFFF] p-3 text-sm text-[#0569A0]">
          {message}
        </div>
      )}

      <form
        onSubmit={addCity}
        className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-5 grid grid-cols-1 gap-3 sm:grid-cols-4 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#595959]">City Name</label>
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-base"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#595959]">State</label>
          <select
            value={newState}
            onChange={(e) =>
              setNewState(e.target.value as "Andhra Pradesh" | "Telangana")
            }
            className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
          >
            <option value="Andhra Pradesh">Andhra Pradesh</option>
            <option value="Telangana">Telangana</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#595959]">Description</label>
          <input
            type="text"
            required
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-base"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#D5FF63] px-5 text-sm font-medium text-[#111111]"
        >
          <Plus className="h-4 w-4" />
          Add City
        </button>
      </form>

      <div className="space-y-3">
        {cities.map((city, idx) => (
          <div
            key={city.id}
            className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-4 flex flex-col gap-3 lg:flex-row lg:items-center"
          >
            <div className="lg:w-48">
              <p className="text-sm font-semibold text-[#111111]">{city.name}</p>
              <p className="text-xs text-[#0569A0]">{city.state}</p>
            </div>
            <input
              type="text"
              value={city.note}
              onChange={(e) => {
                const copy = [...cities];
                copy[idx] = { ...city, note: e.target.value };
                setCities(copy);
              }}
              aria-label={`Description for ${city.name}`}
              className="flex-1 min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const copy = [...cities];
                  copy[idx] = { ...city, is_visible: city.is_visible === 1 ? 0 : 1 };
                  setCities(copy);
                }}
                className={`min-h-[40px] rounded-full px-3 text-xs font-medium ${
                  city.is_visible === 1
                    ? "bg-[#D5FF63] text-[#111111]"
                    : "bg-[#F1F3F5] text-[#595959]"
                }`}
              >
                {city.is_visible === 1 ? "Visible" : "Hidden"}
              </button>
              <button
                type="button"
                onClick={() => saveCity(city)}
                className="min-h-[40px] rounded-full bg-[#087FC1] px-4 text-xs font-medium text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => deleteCity(city.id)}
                aria-label={`Delete ${city.name}`}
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
