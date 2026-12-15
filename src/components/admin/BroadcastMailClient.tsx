"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Mail,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";
import { useLang } from "@/lib/i18n";

interface AppointedLeaderRecipient {
  id: string;
  name: string;
  email: string;
  state: string;
  district: string;
  mandal: string;
}

interface BroadcastResult {
  ok: boolean;
  totalTargeted: number;
  sentCount: number;
  failedCount: number;
  failures: Array<{ email: string; reason: string }>;
  error?: string;
}

const MAX_ATTACHMENTS = 3;
const MAX_TOTAL_BYTES = 3 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const COPY = {
  en: {
    heading: "Broadcast Mail",
    subtitle:
      "Send an official email announcement with optional attachments to all appointed APTLC leaders.",
    refresh: "Refresh List",
    composeTitle: "Compose Broadcast Email",
    recipientsBadge: (selected: number, total: number) =>
      `${selected} of ${total} appointed leader${total === 1 ? "" : "s"} selected`,
    subjectLabel: "Email Subject",
    subjectPlaceholder: "e.g., APTLC Monthly Coordination Call — Schedule & Agenda",
    messageLabel: "Message Body",
    messagePlaceholder:
      "Write your announcement or instructions for appointed leaders. Line breaks are preserved automatically...",
    messageHint:
      "Each recipient automatically receives a personalized greeting (Dear Leader Name,) along with official APTLC branding.",
    attachmentsLabel: "Optional Attachments",
    attachmentsHint: "Up to 3 files, 3 MB total (PDF, images, docs, etc.)",
    addFiles: "Attach Files",
    noFiles: "No attachments added.",
    sendBtn: "Send Broadcast Mail",
    sendingBtn: "Sending Broadcast...",
    confirmNote: (count: number) =>
      `Ready to send to ${count} appointed leader${count === 1 ? "" : "s"}.`,
    noRecipientsSelected: "Select at least one appointed leader to send a broadcast.",
    recipientsTitle: "Appointed Leaders",
    searchPlaceholder: "Search name, email, district, mandal...",
    allStates: "All States",
    selectAll: "Select Filtered",
    clearAll: "Clear Selection",
    loadingRecipients: "Loading appointed leaders...",
    noAppointedTitle: "No Appointed Leaders Found",
    noAppointedDesc:
      "Approve an applicant in Submissions first (or ensure they have a valid email address) to include them in broadcasts.",
    noMatchesDesc: "No appointed leaders match the current search filter.",
    maxFilesErr: `You can attach a maximum of ${MAX_ATTACHMENTS} files per broadcast.`,
    maxSizeErr: "Total attachment size cannot exceed 3 MB.",
    missingFieldsErr: "Please enter both an email subject and a message body.",
    sentSummary: (sent: number, total: number, failed: number) =>
      failed === 0
        ? `Broadcast sent successfully to ${sent} of ${total} appointed leader${total === 1 ? "" : "s"}.`
        : `Sent to ${sent} of ${total} leader${total === 1 ? "" : "s"}, ${failed} failed.`,
  },
  te: {
    heading: "బ్రాడ్‌కాస్ట్ మెయిల్",
    subtitle:
      "నియమితులైన APTLC నాయకులందరికీ ఐచ్ఛిక అటాచ్‌మెంట్‌లతో అధికారిక ఇమెయిల్ సందేశాన్ని పంపండి.",
    refresh: "జాబితాను రిఫ్రెష్ చేయండి",
    composeTitle: "బ్రాడ్‌కాస్ట్ ఇమెయిల్ రాయండి",
    recipientsBadge: (selected: number, total: number) =>
      `నియమితులైన ${total} మంది నాయకులలో ${selected} మందిని ఎంచుకున్నారు`,
    subjectLabel: "ఇమెయిల్ సబ్జెక్ట్",
    subjectPlaceholder: "ఉదా: APTLC నెలవారీ సమన్వయ సమావేశం — షెడ్యూల్ & అజెండా",
    messageLabel: "సందేశం",
    messagePlaceholder:
      "నియమితులైన నాయకుల కోసం మీ ప్రకటన లేదా సూచనలను ఇక్కడ రాయండి...",
    messageHint:
      "ప్రతి నాయకుడికి వారి పేరుతో వ్యక్తిగత పలకరింపు (Dear Name,) మరియు అధికారిక APTLC ఫార్మాట్‌లో ఇమెయిల్ అందుతుంది.",
    attachmentsLabel: "అటాచ్‌మెంట్‌లు (ఐచ్ఛికం)",
    attachmentsHint: "గరిష్టంగా 3 ఫైల్స్, మొత్తం 3 MB లోపు (PDF, చిత్రాలు, డాక్యుమెంట్లు)",
    addFiles: "ఫైల్స్ జతచేయండి",
    noFiles: "అటాచ్‌మెంట్‌లు ఏవీ జతచేయబడలేదు.",
    sendBtn: "బ్రాడ్‌కాస్ట్ మెయిల్ పంపండి",
    sendingBtn: "పంపుతోంది...",
    confirmNote: (count: number) =>
      `నియమితులైన ${count} మంది నాయకులకు పంపడానికి సిద్ధంగా ఉంది.`,
    noRecipientsSelected: "బ్రాడ్‌కాస్ట్ పంపడానికి కనీసం ఒక నాయకుడిని ఎంచుకోండి.",
    recipientsTitle: "నియమితులైన నాయకులు",
    searchPlaceholder: "పేరు, ఇమెయిల్, జిల్లా, మండలం ద్వారా వెతకండి...",
    allStates: "అన్ని రాష్ట్రాలు",
    selectAll: "అందరినీ ఎంచుకోండి",
    clearAll: "ఎంపికను క్లియర్ చేయండి",
    loadingRecipients: "నాయకుల జాబితా లోడ్ అవుతోంది...",
    noAppointedTitle: "నియమితులైన నాయకులు లేరు",
    noAppointedDesc:
      "సబ్మిషన్స్ పేజీలో దరఖాస్తును ఆమోదించిన తర్వాత (సరైన ఇమెయిల్‌తో) వారు ఇక్కడ కనిపిస్తారు.",
    noMatchesDesc: "మీ శోధనకు సరిపోయే నాయకులు ఎవరూ లేరు.",
    maxFilesErr: `ఒక బ్రాడ్‌కాస్ట్‌కు గరిష్టంగా ${MAX_ATTACHMENTS} ఫైల్స్ మాత్రమే జతచేయగలరు.`,
    maxSizeErr: "అటాచ్‌మెంట్‌ల మొత్తం పరిమాణం 3 MB మించకూడదు.",
    missingFieldsErr: "దయచేసి ఇమెయిల్ సబ్జెక్ట్ మరియు సందేశం రెండింటినీ నమోదు చేయండి.",
    sentSummary: (sent: number, total: number, failed: number) =>
      failed === 0
        ? `${total} మంది నాయకులలో ${sent} మందికి బ్రాడ్‌కాస్ట్ మెయిల్ విజయవంతంగా పంపబడింది.`
        : `${total} మందిలో ${sent} మందికి పంపబడింది, ${failed} విఫలమయ్యాయి.`,
  },
} as const;

export function BroadcastMailClient() {
  const { adminLang } = useLang();
  const c = COPY[adminLang];

  const [recipients, setRecipients] = useState<AppointedLeaderRecipient[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("All");

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
    failures?: Array<{ email: string; reason: string }>;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function refreshRecipients() {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/admin/broadcast");
      const data = (await res.json()) as {
        recipients?: AppointedLeaderRecipient[];
        error?: string;
      };
      if (!res.ok) {
        setLoadError(data.error || "Failed to load appointed leaders.");
        setRecipients([]);
      } else {
        setRecipients(data.recipients || []);
      }
    } catch {
      setLoadError("Network error while loading appointed leaders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/broadcast");
        const data = (await res.json()) as {
          recipients?: AppointedLeaderRecipient[];
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setLoadError(data.error || "Failed to load appointed leaders.");
          setRecipients([]);
        } else {
          const list = data.recipients || [];
          setRecipients(list);
          setSelectedEmails(new Set(list.map((r) => r.email.toLowerCase())));
        }
      } catch {
        if (active) setLoadError("Network error while loading appointed leaders.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredRecipients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipients.filter((r) => {
      if (stateFilter !== "All" && r.state !== stateFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        r.mandal.toLowerCase().includes(q)
      );
    });
  }, [recipients, search, stateFilter]);

  const totalAttachmentBytes = useMemo(
    () => files.reduce((sum, f) => sum + f.size, 0),
    [files]
  );

  function toggleRecipient(email: string) {
    const key = email.toLowerCase();
    setSelectedEmails((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function selectFiltered() {
    setSelectedEmails((prev) => {
      const next = new Set(prev);
      for (const r of filteredRecipients) next.add(r.email.toLowerCase());
      return next;
    });
  }

  function clearSelection() {
    setSelectedEmails(new Set());
  }

  function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files || []);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (picked.length === 0) return;

    const combined = [...files, ...picked];
    if (combined.length > MAX_ATTACHMENTS) {
      setFeedback({ type: "error", text: c.maxFilesErr });
      return;
    }

    const totalSize = combined.reduce((acc, f) => acc + f.size, 0);
    if (totalSize > MAX_TOTAL_BYTES) {
      setFeedback({ type: "error", text: c.maxSizeErr });
      return;
    }

    setFeedback(null);
    setFiles(combined);
  }

  function removeFile(idx: number) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!subject.trim() || !message.trim()) {
      setFeedback({ type: "error", text: c.missingFieldsErr });
      return;
    }

    const chosenEmails = recipients
      .filter((r) => selectedEmails.has(r.email.toLowerCase()))
      .map((r) => r.email);

    if (chosenEmails.length === 0) {
      setFeedback({ type: "error", text: c.noRecipientsSelected });
      return;
    }

    setSending(true);
    try {
      const formData = new FormData();
      formData.append("subject", subject.trim());
      formData.append("message", message.trim());
      formData.append("recipientEmails", JSON.stringify(chosenEmails));
      for (const f of files) {
        formData.append("attachments", f);
      }

      const res = await fetch("/api/admin/broadcast", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as BroadcastResult;
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Failed to send broadcast email.",
        });
      } else {
        setFeedback({
          type: data.sentCount > 0 ? "success" : "error",
          text: c.sentSummary(data.sentCount, data.totalTargeted, data.failedCount),
          failures: data.failures,
        });
        if (data.sentCount > 0 && data.failedCount === 0) {
          setSubject("");
          setMessage("");
          setFiles([]);
        }
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while sending broadcast email.",
      });
    } finally {
      setSending(false);
    }
  }

  const selectedCount = useMemo(
    () => recipients.filter((r) => selectedEmails.has(r.email.toLowerCase())).length,
    [recipients, selectedEmails]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#111111]">{c.heading}</h1>
          <p className="mt-1 text-sm text-[#595959]">{c.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => void refreshRecipients()}
          disabled={loading}
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-[#111111]/12 bg-white px-4 text-xs font-medium text-[#111111] transition hover:bg-[#F8FAFC] disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {c.refresh}
        </button>
      </div>

      {loadError && (
        <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Compose Form */}
        <form
          onSubmit={handleSend}
          className="space-y-5 rounded-2xl border border-[#111111]/8 bg-white p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111]/8 pb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#087FC1]/10 text-[#087FC1]">
                <Mail className="h-4 w-4" />
              </div>
              <h2 className="text-base font-semibold text-[#111111]">
                {c.composeTitle}
              </h2>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D5FF63] px-3 py-1 text-xs font-semibold text-[#111111]">
              <Users className="h-3.5 w-3.5" />
              {c.recipientsBadge(selectedCount, recipients.length)}
            </span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="broadcast-subject"
              className="block text-xs font-semibold uppercase tracking-wide text-[#595959]"
            >
              {c.subjectLabel}
            </label>
            <input
              id="broadcast-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={c.subjectPlaceholder}
              className="w-full min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3.5 text-sm text-[#111111] outline-none transition focus:border-[#087FC1] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="broadcast-message"
              className="block text-xs font-semibold uppercase tracking-wide text-[#595959]"
            >
              {c.messageLabel}
            </label>
            <textarea
              id="broadcast-message"
              required
              rows={8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={c.messagePlaceholder}
              className="w-full rounded-xl border border-[#111111]/12 bg-[#F8FAFC] p-3.5 text-sm leading-relaxed text-[#111111] outline-none transition focus:border-[#087FC1] focus:bg-white"
            />
            <p className="text-xs text-[#6B7280]">{c.messageHint}</p>
          </div>

          {/* Optional Attachments */}
          <div className="space-y-3 rounded-xl border border-dashed border-[#111111]/15 bg-[#F8FAFC] p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#111111]">
                  {c.attachmentsLabel}
                </p>
                <p className="text-xs text-[#595959]">
                  {c.attachmentsHint} • {formatBytes(totalAttachmentBytes)} / 3.00 MB
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFilePick}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={files.length >= MAX_ATTACHMENTS || sending}
                className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-full border border-[#111111]/12 bg-white px-4 text-xs font-medium text-[#111111] transition hover:border-[#087FC1] hover:text-[#087FC1] disabled:opacity-50"
              >
                <Paperclip className="h-3.5 w-3.5" />
                {c.addFiles}
              </button>
            </div>

            {files.length === 0 ? (
              <p className="text-xs text-[#858585]">{c.noFiles}</p>
            ) : (
              <ul className="space-y-2">
                {files.map((file, idx) => (
                  <li
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#111111]/8 bg-white px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0 text-[#087FC1]" />
                      <span className="truncate font-medium text-[#111111]">
                        {file.name}
                      </span>
                      <span className="shrink-0 text-[#858585]">
                        ({formatBytes(file.size)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      aria-label={`Remove ${file.name}`}
                      className="rounded-md p-1 text-[#595959] hover:bg-red-50 hover:text-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {feedback && (
            <div
              className={`space-y-2 rounded-xl border p-3.5 text-sm ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              <div className="flex items-start gap-2">
                {feedback.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
              {feedback.failures && feedback.failures.length > 0 && (
                <ul className="ml-6 list-disc space-y-0.5 text-xs text-red-700">
                  {feedback.failures.map((f, i) => (
                    <li key={`${f.email}-${i}`}>
                      {f.email}: {f.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-[#111111]/8 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#595959]">
              {selectedCount > 0 ? c.confirmNote(selectedCount) : c.noRecipientsSelected}
            </p>
            <button
              type="submit"
              disabled={sending || selectedCount === 0}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#087FC1] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#076EA8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {sending ? c.sendingBtn : c.sendBtn}
            </button>
          </div>
        </form>

        {/* Appointed Recipients Selector */}
        <div className="flex flex-col rounded-2xl border border-[#111111]/8 bg-white p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 pb-3">
            <h2 className="text-base font-semibold text-[#111111]">
              {c.recipientsTitle} ({recipients.length})
            </h2>
          </div>

          <div className="space-y-2.5 pb-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858585]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={c.searchPlaceholder}
                className="w-full min-h-[42px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] pl-9 pr-3 text-sm text-[#111111] outline-none focus:border-[#087FC1] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                aria-label="Filter recipients by state"
                className="min-h-[38px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-xs font-medium text-[#111111]"
              >
                <option value="All">{c.allStates}</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Telangana">Telangana</option>
              </select>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={selectFiltered}
                  disabled={filteredRecipients.length === 0}
                  className="min-h-[36px] rounded-lg bg-[#087FC1]/10 px-3 text-xs font-medium text-[#087FC1] hover:bg-[#087FC1]/15 disabled:opacity-40"
                >
                  {c.selectAll}
                </button>
                <button
                  type="button"
                  onClick={clearSelection}
                  disabled={selectedCount === 0}
                  className="min-h-[36px] rounded-lg bg-[#F1F3F5] px-3 text-xs font-medium text-[#595959] hover:bg-[#E5E7EB] disabled:opacity-40"
                >
                  {c.clearAll}
                </button>
              </div>
            </div>
          </div>

          <div className="max-h-[460px] flex-1 space-y-2 overflow-y-auto pr-1">
            {loading ? (
              <p className="py-10 text-center text-sm text-[#595959]">
                {c.loadingRecipients}
              </p>
            ) : recipients.length === 0 ? (
              <div className="rounded-xl border border-[#111111]/8 bg-[#F8FAFC] p-5 text-center">
                <p className="text-sm font-semibold text-[#111111]">
                  {c.noAppointedTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#595959]">
                  {c.noAppointedDesc}
                </p>
              </div>
            ) : filteredRecipients.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#595959]">
                {c.noMatchesDesc}
              </p>
            ) : (
              filteredRecipients.map((leader) => {
                const checked = selectedEmails.has(leader.email.toLowerCase());
                return (
                  <label
                    key={leader.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                      checked
                        ? "border-[#087FC1]/40 bg-[#087FC1]/[0.04]"
                        : "border-[#111111]/8 bg-white hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleRecipient(leader.email)}
                      className="mt-1 h-4 w-4 rounded border-[#111111]/25 text-[#087FC1] accent-[#087FC1]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#111111]">
                        {leader.name}
                      </p>
                      <p className="truncate text-xs text-[#087FC1]">{leader.email}</p>
                      <p className="mt-0.5 truncate text-xs text-[#595959]">
                        {[leader.mandal, leader.district, leader.state]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    </div>
                  </label>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
