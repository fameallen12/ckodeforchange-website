"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { ArrowLeft, Check, Download, MessageCircle, MessagesSquare, Phone, Search, Trash2, X } from "lucide-react";
import {
  deleteApplication,
  saveApplicationNote,
  sendGroupSms,
  setApplicationStatus,
  type GroupSmsResult,
  type SmsOutcome,
} from "@/app/admin/courseActions";
import {
  applicationStatusLabel,
  dateRange,
  dayMonth,
  fillSms,
  type Application,
  type ApplicationStatus,
  type Course,
} from "@/lib/courses";
import { applicationStatusStyle } from "./courseStyles";
import { Notice, btn, formatDateTime, inputClass, labelClass } from "./ui";

const TABS: ApplicationStatus[] = ["pending", "accepted", "waitlisted", "declined"];

const templateKey = {
  accepted: "sms_accepted",
  waitlisted: "sms_waitlisted",
  declined: "sms_declined",
} as const;

function whatsappNumber(phone: string) {
  const d = phone.replace(/\D/g, "");
  return d.startsWith("233") ? d : d.startsWith("0") ? "233" + d.slice(1) : d;
}

function ago(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const days = Math.round(h / 24);
  return days < 14 ? `${days} day${days === 1 ? "" : "s"} ago` : formatDateTime(iso).split(",")[0];
}

export default function ApplicantsReview({
  course,
  venue,
  initial,
  smsEnabled,
  whatsappEnabled,
}: {
  course: Course;
  venue: string;
  initial: Application[];
  smsEnabled: boolean;
  whatsappEnabled: boolean;
}) {
  const [apps, setApps] = useState(initial);
  const [tab, setTab] = useState<ApplicationStatus>(initial.some((a) => a.status === "pending") ? "pending" : "accepted");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [groupOpen, setGroupOpen] = useState(false);

  const counts = useMemo(() => {
    const c = { pending: 0, accepted: 0, waitlisted: 0, declined: 0 } as Record<ApplicationStatus, number>;
    apps.forEach((a) => c[a.status]++);
    return c;
  }, [apps]);

  const list = apps.filter(
    (a) =>
      a.status === tab &&
      (!query.trim() ||
        [a.name, a.town, a.phone, a.school].some((v) => v?.toLowerCase().includes(query.trim().toLowerCase()))),
  );
  const selected = list.find((a) => a.id === selectedId) ?? list[0] ?? null;

  function exportCsv() {
    const header = ["Applied", "Status", "Name", "Phone", "On WhatsApp", "Age", "Town", "School / work", "Coded before", "Why", "Heard from", "Guardian", "Guardian phone", "Team note"];
    const rows = apps.map((a) => [
      formatDateTime(a.created_at),
      applicationStatusLabel[a.status],
      a.name,
      a.phone,
      a.whatsapp ? "Yes" : "No",
      a.age ?? "",
      a.town ?? "",
      a.school ?? "",
      a.experience ?? "",
      a.reason,
      a.heard_from ?? "",
      a.guardian_name ?? "",
      a.guardian_phone ?? "",
      a.note ?? "",
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${course.slug}-applicants-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // After a decision, move on to the next person still in this tab
  function decided(app: Application, status: ApplicationStatus, outcome: SmsOutcome) {
    const remaining = list.filter((a) => a.id !== app.id);
    const idx = list.findIndex((a) => a.id === app.id);
    const r = outcome.report;
    const parts: string[] = [];
    let failed = false;
    for (const [ch, label] of [["sms", "SMS"], ["whatsapp", "WhatsApp"]] as const) {
      const x = r[ch];
      if (!x) continue;
      if (x.ok) parts.push(`${label} sent.`);
      else {
        failed = true;
        parts.push(`${label} not sent: ${x.error ?? "unknown error"}.`);
      }
    }
    const summary = parts.length ? parts.join(" ").replace(/\.\s*$/, "") : null;
    setApps((prev) =>
      prev.map((a) =>
        a.id === app.id
          ? { ...a, status, sms_status: summary ? Object.entries(r).map(([k, v]) => `${k === "sms" ? "SMS" : "WhatsApp"} ${v?.ok ? "sent" : "failed"}`).join(" · ") : a.sms_status }
          : a,
      ),
    );
    setSelectedId(remaining[Math.min(idx, remaining.length - 1)]?.id ?? null);
    const first = app.name.split(/\s+/)[0];
    const label = applicationStatusLabel[status].toLowerCase();
    const msgText = status === "pending" ? "" : parts.length ? " " + parts.join(" ") : " No message sent.";
    setMessage({
      tone: failed ? "error" : "success",
      text: status === "pending" ? `${first} moved back to review.` : `${first} marked as ${label}.${msgText}`,
    });
  }

  const accepted = counts.accepted;

  return (
    <>
      <Link href="/admin/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-link">
        <ArrowLeft size={15} /> All courses
      </Link>
      <div className="mt-2 mb-6 flex flex-wrap items-end gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1 basis-72">
          <h1 className="text-3xl font-bold">{course.title}</h1>
          <p className="mt-1 text-muted">
            {[course.mode === "online" ? "Online" : course.town, dateRange(course.start_date, course.end_date), course.deadline && `applications close ${dayMonth(course.deadline)}`]
              .filter(Boolean)
              .join(" · ")}{" "}
            · <Link href={`/admin/courses/${course.id}`} className="font-semibold text-link">Edit course</Link>
          </p>
        </div>
        {course.capacity && (
          <div className="w-56">
            <div className="flex justify-between text-sm font-semibold">
              <span>
                {accepted} of {course.capacity} places filled
              </span>
              <span className={accepted >= course.capacity ? "text-sun-ink" : "text-link"}>
                {accepted >= course.capacity ? "Full" : `${course.capacity - accepted} left`}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand">
              <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (accepted / course.capacity) * 100)}%` }} />
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportCsv} disabled={apps.length === 0} className={btn.secondary}>
            <Download size={15} /> Export CSV
          </button>
          <button type="button" onClick={() => setGroupOpen((o) => !o)} className={btn.primary} aria-expanded={groupOpen}>
            <MessagesSquare size={15} /> Message a group
          </button>
        </div>
      </div>

      {!smsEnabled && !whatsappEnabled && (
        <Notice tone="error">
          SMS and WhatsApp are off, so decisions are saved but no messages are sent. Use the Call or WhatsApp buttons to
          reach people, or connect SMS or WhatsApp (see the README).
        </Notice>
      )}
      {message && (
        <Notice key={message.text} tone={message.tone}>
          {message.text}
        </Notice>
      )}

      {groupOpen && (
        <GroupMessage course={course} venue={venue} counts={counts} smsEnabled={smsEnabled} whatsappEnabled={whatsappEnabled} onClose={() => setGroupOpen(false)} />
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTab(t);
              setSelectedId(null);
            }}
            aria-pressed={tab === t}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              tab === t ? "bg-ink text-sand" : "border border-line bg-card text-muted hover:text-ink"
            }`}
          >
            {applicationStatusLabel[t]} · {counts[t]}
          </button>
        ))}
        <label className="relative ml-auto w-full sm:w-64">
          <span className="sr-only">Search applicants</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or town" className={`${inputClass} pl-9`} />
        </label>
      </div>

      {apps.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line px-6 py-14 text-center">
          <p className="font-display text-xl font-bold">No applications yet</p>
          <p className="mx-auto mt-2 max-w-sm text-muted">
            {course.status === "open" ? "Applications will appear here as people apply." : "Open the course for applications to start receiving them."}
          </p>
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line px-6 py-14 text-center text-muted">
          {query ? "Nobody matches your search." : tab === "pending" ? "All applications have been reviewed." : "Nobody here yet."}
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[340px_1fr]">
          <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card lg:max-h-[75vh] lg:overflow-y-auto">
            {list.map((a) => {
              const active = selected?.id === a.id;
              const short = a.reason.trim().length < 80;
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    aria-current={active}
                    className={`block w-full px-4 py-3.5 text-left ${active ? "bg-brand-soft shadow-[inset_3px_0_0_#087095]" : "hover:bg-sand/60"}`}
                  >
                    <span className="flex justify-between gap-3">
                      <span className="font-semibold">{a.name}</span>
                      <span className="shrink-0 text-xs text-muted">{ago(a.created_at)}</span>
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">
                      {[a.age && `${a.age}`, a.town, a.experience && `coded: ${a.experience.toLowerCase()}`].filter(Boolean).join(" · ")}
                    </span>
                    <span className="mt-1 line-clamp-2 text-sm text-ink/80">&ldquo;{a.reason}&rdquo;</span>
                    {short && <span className="mt-1.5 inline-block rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">Short answer</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {selected && (
            <Detail key={selected.id} app={selected} course={course} venue={venue} smsEnabled={smsEnabled} whatsappEnabled={whatsappEnabled} onDecided={decided} onNote={(id, n) => setApps((prev) => prev.map((a) => (a.id === id ? { ...a, note: n || null } : a)))} onDeleted={(id) => {
              setApps((prev) => prev.filter((a) => a.id !== id));
              setSelectedId(null);
              setMessage({ tone: "success", text: "Application deleted." });
            }} />
          )}
        </div>
      )}
    </>
  );
}

function Detail({
  app,
  course,
  venue,
  smsEnabled,
  whatsappEnabled,
  onDecided,
  onNote,
  onDeleted,
}: {
  app: Application;
  course: Course;
  venue: string;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  onDecided: (app: Application, status: ApplicationStatus, outcome: SmsOutcome) => void;
  onNote: (id: string, note: string) => void;
  onDeleted: (id: string) => void;
}) {
  const [pending, start] = useTransition();
  const [viaSms, setViaSms] = useState(smsEnabled);
  const [viaWhatsApp, setViaWhatsApp] = useState(whatsappEnabled && app.whatsapp);
  const [note, setNote] = useState(app.note ?? "");
  const [noteSaved, setNoteSaved] = useState(false);
  const [savedNote, setSavedNote] = useState(app.note ?? "");
  const [preview, setPreview] = useState<Exclude<ApplicationStatus, "pending">>("accepted");

  const decide = (status: ApplicationStatus) =>
    start(async () => {
      const outcome = await setApplicationStatus(app.id, status, { sms: viaSms, whatsapp: viaWhatsApp });
      onDecided(app, status, outcome);
    });

  const facts: [string, string | null | number][] = [
    ["Phone", app.phone],
    ["On WhatsApp?", app.whatsapp ? "Yes" : "No"],
    ["Age", app.age],
    ["Town", app.town],
    ["School / work", app.school],
    ["Coded before?", app.experience],
    ["Heard from", app.heard_from],
    ["Parent / guardian", app.guardian_name ? `${app.guardian_name}${app.guardian_phone ? ` · ${app.guardian_phone}` : ""}` : null],
  ];
  const smsText = fillSms(course[templateKey[preview]], course, app, venue);

  return (
    <section aria-label={`Application from ${app.name}`} className={`rounded-3xl border border-line bg-card p-6 ${pending ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-soft font-display font-bold text-link-strong">
          {app.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold">{app.name}</h2>
          <p className="text-sm text-muted">
            Applied {formatDateTime(app.created_at)}
            {app.sms_status && ` · last message: ${app.sms_status}`}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${applicationStatusStyle[app.status]}`}>
          {applicationStatusLabel[app.status]}
        </span>
      </div>

      <dl className="mt-5 grid gap-x-6 gap-y-3 rounded-2xl bg-sand/70 p-4 sm:grid-cols-2 xl:grid-cols-3">
        {facts
          .filter(([, v]) => v !== null && v !== "")
          .map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="break-words font-semibold">{v}</dd>
            </div>
          ))}
      </dl>

      <div className="mt-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-link">Why they want to take this course</p>
        <p className="mt-2 whitespace-pre-line text-[17px] leading-relaxed">{app.reason}</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <a href={`tel:${app.phone.replace(/\s/g, "")}`} className={btn.secondary}>
          <Phone size={15} /> Call
        </a>
        <a href={`https://wa.me/${whatsappNumber(app.phone)}`} target="_blank" rel="noopener noreferrer" className={btn.secondary}>
          <MessageCircle size={15} /> WhatsApp
        </a>
      </div>

      <div className="mt-6">
        <label htmlFor={`note-${app.id}`} className={labelClass}>
          Private note for the team <span className="font-normal text-muted">(saved when you click away)</span>
        </label>
        <textarea
          id={`note-${app.id}`}
          rows={2}
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            setNoteSaved(false);
          }}
          onBlur={async () => {
            if (note === savedNote) return;
            await saveApplicationNote(app.id, note);
            setSavedNote(note);
            setNoteSaved(true);
            onNote(app.id, note);
          }}
          placeholder="e.g. strong reason; check she can attend every Saturday"
          className={inputClass}
        />
        {noteSaved && <p className="mt-1 text-xs text-link">Note saved.</p>}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-5">
        {app.status !== "accepted" && (
          <button type="button" disabled={pending} onClick={() => decide("accepted")} className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
            <Check size={16} /> Accept
          </button>
        )}
        {app.status !== "waitlisted" && (
          <button type="button" disabled={pending} onClick={() => decide("waitlisted")} className="inline-flex items-center gap-2 rounded-full bg-sun-soft px-5 py-2.5 text-sm font-semibold text-sun-ink hover:bg-sun/30 disabled:opacity-60">
            Waitlist
          </button>
        )}
        {app.status !== "declined" && (
          <button type="button" disabled={pending} onClick={() => decide("declined")} className="inline-flex items-center gap-2 rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/40">
            <X size={16} /> Decline
          </button>
        )}
        {app.status !== "pending" && (
          <button type="button" disabled={pending} onClick={() => decide("pending")} className={btn.secondary}>
            Move back to review
          </button>
        )}
        <fieldset className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium">
          <legend className="sr-only">Send the message by</legend>
          <label className={`flex items-center gap-2 ${smsEnabled ? "" : "text-muted"}`} title={smsEnabled ? "" : "SMS isn't set up yet"}>
            <input type="checkbox" checked={viaSms} disabled={!smsEnabled} onChange={(e) => setViaSms(e.target.checked)} className="size-4 accent-[#087095]" />
            SMS{app.guardian_phone ? " (+ guardian)" : ""}
          </label>
          <label
            className={`flex items-center gap-2 ${whatsappEnabled && app.whatsapp ? "" : "text-muted"}`}
            title={!whatsappEnabled ? "WhatsApp isn't set up yet" : !app.whatsapp ? "This applicant said they don't use WhatsApp" : ""}
          >
            <input
              type="checkbox"
              checked={viaWhatsApp}
              disabled={!whatsappEnabled || !app.whatsapp}
              onChange={(e) => setViaWhatsApp(e.target.checked)}
              className="size-4 accent-[#087095]"
            />
            WhatsApp
          </label>
        </fieldset>
      </div>

      <div className="mt-5 rounded-2xl bg-night p-4 text-white">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-white/60">
          Message they get if
          {(["accepted", "waitlisted", "declined"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setPreview(s)}
              aria-pressed={preview === s}
              className={`rounded-full px-2.5 py-1 normal-case tracking-normal ${preview === s ? "bg-white/15 text-white" : "text-white/60 hover:text-white"}`}
            >
              {applicationStatusLabel[s].toLowerCase()}
            </button>
          ))}
        </div>
        <p className="mt-3 rounded-2xl rounded-bl-sm bg-white/10 px-4 py-3 text-sm leading-relaxed">{smsText || "(no message set)"}</p>
        <p className="mt-2 text-xs text-white/60">
          Change the wording in <Link href={`/admin/courses/${course.id}`} className="font-semibold text-sun underline">the course settings</Link>.
        </p>
      </div>

      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm(`Delete ${app.name}'s application? This can't be undone.`)) {
            start(async () => {
              await deleteApplication(app.id);
              onDeleted(app.id);
            });
          }
        }}
        className={`${btn.danger} mt-4`}
      >
        <Trash2 size={15} /> Delete application
      </button>
    </section>
  );
}

function GroupMessage({
  course,
  venue,
  counts,
  smsEnabled,
  whatsappEnabled,
  onClose,
}: {
  course: Course;
  venue: string;
  counts: Record<ApplicationStatus, number>;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  onClose: () => void;
}) {
  const [group, setGroup] = useState<ApplicationStatus>("accepted");
  const [text, setText] = useState("CKODE: Hi {name}, a reminder that {course} starts {date}, {time}, at {venue}. See you there!");
  const [guardians, setGuardians] = useState(true);
  const [viaSms, setViaSms] = useState(smsEnabled);
  const [viaWhatsApp, setViaWhatsApp] = useState(whatsappEnabled);
  const anyOn = (viaSms && smsEnabled) || (viaWhatsApp && whatsappEnabled);
  const [result, setResult] = useState<GroupSmsResult | null>(null);
  const [sending, start] = useTransition();
  const example = fillSms(text, course, { name: "Ama" }, venue);

  return (
    <div className="mb-6 rounded-3xl border border-line bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">Message a group</h2>
          <p className="text-sm text-muted">Send one message to everyone in a group, e.g. a reminder the day before.</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full text-muted hover:bg-sand">
          <X size={18} />
        </button>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-[220px_1fr]">
        <div>
          <label htmlFor="group" className={labelClass}>Send to</label>
          <select id="group" value={group} onChange={(e) => setGroup(e.target.value as ApplicationStatus)} className={inputClass}>
            {TABS.map((t) => (
              <option key={t} value={t}>
                {applicationStatusLabel[t]} ({counts[t]})
              </option>
            ))}
          </select>
          <div className="mt-3 space-y-1.5 text-sm">
            <label className={`flex items-center gap-2 ${smsEnabled ? "" : "text-muted"}`}>
              <input type="checkbox" checked={viaSms} disabled={!smsEnabled} onChange={(e) => setViaSms(e.target.checked)} className="size-4 accent-[#087095]" />
              By SMS
            </label>
            <label className={`flex items-center gap-2 ${whatsappEnabled ? "" : "text-muted"}`}>
              <input type="checkbox" checked={viaWhatsApp} disabled={!whatsappEnabled} onChange={(e) => setViaWhatsApp(e.target.checked)} className="size-4 accent-[#087095]" />
              On WhatsApp <span className="text-xs text-muted">(those who use it)</span>
            </label>
            <label className={`flex items-center gap-2 ${viaSms && smsEnabled ? "" : "text-muted"}`}>
              <input type="checkbox" checked={guardians} disabled={!viaSms || !smsEnabled} onChange={(e) => setGuardians(e.target.checked)} className="size-4 accent-[#087095]" />
              Also text guardians (SMS)
            </label>
          </div>
        </div>
        <div>
          <label htmlFor="group-text" className={labelClass}>Message</label>
          <textarea id="group-text" rows={3} value={text} onChange={(e) => setText(e.target.value)} className={inputClass} />
          <p className="mt-1 text-xs text-muted">
            Example: &ldquo;{example}&rdquo; · {example.length} characters
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={sending || !anyOn || counts[group] === 0}
          onClick={() => {
            if (!confirm(`Send this message to ${counts[group]} ${counts[group] === 1 ? "person" : "people"}?`)) return;
            start(async () => setResult(await sendGroupSms(course.id, group, text, guardians, { sms: viaSms, whatsapp: viaWhatsApp })));
          }}
          className={btn.primary}
        >
          {sending ? "Sending…" : `Send to ${counts[group]}`}
        </button>
        {!smsEnabled && !whatsappEnabled && <span className="text-sm text-muted">Available once SMS or WhatsApp is connected.</span>}
        {result?.sent !== undefined && !result.error && <span className="text-sm font-medium text-link-strong" role="status">Sent to {result.sent}.</span>}
        {result?.error && <span className="text-sm text-red-600 dark:text-red-400" role="alert">{result.error}</span>}
      </div>
    </div>
  );
}
