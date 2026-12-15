"use client";

import { useEffect, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { useLang } from "@/lib/i18n";

interface MediaRow {
  id: string;
  title: string;
  alt_text: string;
  category: string;
  file_url: string;
  has_permission: number;
  status: "draft" | "published";
}

export function MediaClient() {
  const { ta } = useLang();
  const [assets, setAssets] = useState<MediaRow[]>([]);
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [category, setCategory] = useState("gallery");
  const [hasPermission, setHasPermission] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/admin/media");
    if (res.ok) {
      const data = (await res.json()) as { assets: MediaRow[] };
      setAssets(data.assets);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/media")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { assets: MediaRow[] } | null) => {
        if (active && d) setAssets(d.assets);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!file || !title || !altText) {
      setError("File, title, and alt text are required.");
      return;
    }

    const fd = new FormData();
    fd.append("file", file);
    fd.append("title", title);
    fd.append("altText", altText);
    fd.append("category", category);
    fd.append("hasPermission", String(hasPermission));

    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Upload failed.");
    } else {
      setTitle("");
      setAltText("");
      setFile(null);
      setHasPermission(false);
      setMessage("Media uploaded as draft.");
      await load();
    }
  }

  async function togglePublish(asset: MediaRow) {
    setError("");
    const nextStatus = asset.status === "published" ? "draft" : "published";
    const res = await fetch("/api/admin/media", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: asset.id,
        status: nextStatus,
        hasPermission: asset.has_permission === 1,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Update failed.");
    } else {
      await load();
    }
  }

  async function deleteAsset(id: string) {
    await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#111111]">{ta("adminMediaHeading")}</h1>
        <p className="mt-1 text-sm text-[#595959]">
          Upload official APTLC logo or approved community photos. Images cannot be published
          without confirmed usage permission.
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
        onSubmit={handleUpload}
        className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-5 space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[#595959]">Asset Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-base"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#595959]">Alt Text (Required)</label>
            <input
              type="text"
              required
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-base"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#595959]">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
            >
              <option value="gallery">Gallery Photo</option>
              <option value="logo">Official APTLC Logo</option>
              <option value="banner">Banner / Visual</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-sm text-[#595959]"
          />

          <label className="flex items-center gap-2 text-xs sm:text-sm text-[#111111]">
            <input
              type="checkbox"
              checked={hasPermission}
              onChange={(e) => setHasPermission(e.target.checked)}
              className="h-4 w-4"
            />
            <span>Confirmed usage permission obtained</span>
          </label>

          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#D5FF63] px-5 text-sm font-medium text-[#111111]"
          >
            <Upload className="h-4 w-4" />
            Upload Asset
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {assets.map((asset) => (
          <div
            key={asset.id}
            className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] overflow-hidden flex flex-col"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset.file_url}
              alt={asset.alt_text}
              className="h-44 w-full object-cover bg-[#F1F3F5]"
            />
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#111111]">{asset.title}</p>
                  <span className="rounded-full bg-[#F1F3F5] px-2.5 py-0.5 text-[11px]">
                    {asset.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#595959]">Alt: {asset.alt_text}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#111111]/8">
                <button
                  type="button"
                  onClick={() => togglePublish(asset)}
                  className="min-h-[38px] rounded-full bg-[#087FC1] px-4 text-xs font-medium text-white"
                >
                  {asset.status === "published" ? "Move to Draft" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteAsset(asset.id)}
                  aria-label={`Delete ${asset.title}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F3F5] text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
