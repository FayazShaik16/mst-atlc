"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";

interface SectionRow {
  id: string;
  title: string;
  draft_json: string;
  published_json: string | null;
  status: "published" | "draft" | "unpublished";
  is_visible: number;
  updated_at: string;
  updated_by: string | null;
}

export function ContentClient() {
  const { ta } = useLang();
  const [sections, setSections] = useState<SectionRow[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [draftText, setDraftText] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/content");
    if (!res.ok) {
      setError("Failed to load sections.");
      return;
    }
    const data = (await res.json()) as { sections: SectionRow[] };
    setSections(data.sections);
    if (data.sections.length > 0 && !selectedId) {
      selectSection(data.sections[0]);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/content")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { sections: SectionRow[] } | null) => {
        if (!active || !data) return;
        setSections(data.sections);
        if (data.sections.length > 0) {
          const first = data.sections[0];
          setSelectedId(first.id);
          setTitle(first.title);
          try {
            setDraftText(JSON.stringify(JSON.parse(first.draft_json), null, 2));
          } catch {
            setDraftText(first.draft_json);
          }
        }
      });
    return () => {
      active = false;
    };
  }, []);

  function selectSection(sec: SectionRow) {
    setSelectedId(sec.id);
    setTitle(sec.title);
    try {
      setDraftText(JSON.stringify(JSON.parse(sec.draft_json), null, 2));
    } catch {
      setDraftText(sec.draft_json);
    }
    setMessage("");
    setError("");
  }

  async function handleAction(action: "save_draft" | "publish" | "unpublish") {
    setMessage("");
    setError("");
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(draftText) as Record<string, unknown>;
    } catch {
      setError("Content JSON must be valid JSON before saving.");
      return;
    }

    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selectedId, title, draftData: parsed, action }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Action failed.");
    } else {
      setMessage(`Section ${action.replace("_", " ")} succeeded.`);
      await load();
    }
  }

  async function toggleVisibility(sec: SectionRow) {
    await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: sec.id,
        action: "toggle_visibility",
        isVisible: sec.is_visible !== 1,
      }),
    });
    await load();
  }

  const current = sections.find((s) => s.id === selectedId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#111111]">{ta("adminContentHeading")}</h1>
        <p className="mt-1 text-sm text-[#595959]">
          Edit section content as drafts, preview changes, and publish when approved.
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-2">
          {sections.map((sec) => (
            <div
              key={sec.id}
              className={`rounded-2xl border p-4 transition-colors ${
                sec.id === selectedId
                  ? "border-[#087FC1] bg-[#FFFFFF]"
                  : "border-[#111111]/8 bg-[#FFFFFF]"
              }`}
            >
              <button
                type="button"
                onClick={() => selectSection(sec)}
                className="w-full text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#111111]">{sec.title}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      sec.status === "published"
                        ? "bg-[#D5FF63] text-[#111111]"
                        : "bg-[#F1F3F5] text-[#595959]"
                    }`}
                  >
                    {sec.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#595959]">ID: {sec.id}</p>
              </button>

              <div className="mt-3 pt-2 border-t border-[#111111]/8 flex items-center justify-between text-xs">
                <span className="text-[#595959]">
                  {sec.is_visible === 1 ? "Visible on site" : "Hidden"}
                </span>
                <button
                  type="button"
                  onClick={() => toggleVisibility(sec)}
                  className="font-medium text-[#0569A0] hover:underline py-1"
                >
                  {sec.is_visible === 1 ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-8 rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
          {current ? (
            <>
              <div>
                <label htmlFor="sec-title" className="block text-sm font-medium text-[#111111]">
                  Section Title
                </label>
                <input
                  id="sec-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1.5 w-full min-h-[46px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-4 text-base text-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="sec-json" className="block text-sm font-medium text-[#111111]">
                  Structured Section Content (JSON)
                </label>
                <textarea
                  id="sec-json"
                  rows={14}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#111111]/12 bg-[#F8FAFC] p-4 font-mono text-sm text-[#111111]"
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleAction("save_draft")}
                  className="min-h-[46px] rounded-full bg-[#F1F3F5] px-5 text-sm font-medium text-[#111111] hover:bg-[#e5e8eb]"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen((p) => !p)}
                  className="min-h-[46px] rounded-full border border-[#087FC1]/30 px-5 text-sm font-medium text-[#0569A0]"
                >
                  {previewOpen ? "Hide Preview" : "Preview Draft"}
                </button>
                <button
                  type="button"
                  onClick={() => handleAction("publish")}
                  className="min-h-[46px] rounded-full bg-[#D5FF63] px-6 text-sm font-semibold text-[#111111]"
                >
                  Publish to Live
                </button>
                <button
                  type="button"
                  onClick={() => handleAction("unpublish")}
                  className="min-h-[46px] rounded-full border border-red-200 px-5 text-sm font-medium text-red-700"
                >
                  Unpublish
                </button>
              </div>

              {previewOpen && (
                <div className="mt-4 rounded-xl border border-[#087FC1]/20 bg-[#F8FAFC] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0569A0]">
                    Draft Preview
                  </p>
                  <pre className="mt-2 overflow-x-auto text-xs text-[#111111] whitespace-pre-wrap">
                    {draftText}
                  </pre>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-[#595959]">Select a section to edit.</p>
          )}
        </div>
      </div>
    </div>
  );
}
