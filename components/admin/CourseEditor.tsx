"use client";

import Link from "next/link";
import { useActionState, useRef, useState, useTransition } from "react";
import { ArrowLeft, ExternalLink, ImagePlus, Loader2, Send, Trash2, Users, X } from "lucide-react";
import { deleteCourse, notifyAlertsList, saveCourse, type CourseSaveState, type GroupSmsResult } from "@/app/admin/courseActions";
import { slugify } from "@/lib/blog";
import { courseStatusLabel, fillSms, smsPlaceholders, type Course, type CourseStatus } from "@/lib/courses";
import { programs } from "@/lib/site";
import { uploadImage } from "@/lib/upload";
import { Notice, btn, inputClass, labelClass } from "./ui";

const DEFAULT_SMS = {
  sms_received:
    "CKODE: Hi {name}, we received your application for {course}. We will text you after applications close on {deadline}.",
  sms_accepted:
    "CKODE: Congrats {name}! You are accepted for {course}. Starts {date}, {time}, at {venue}. Reply YES to confirm your place.",
  sms_waitlisted:
    "CKODE: Hi {name}, {course} is full for now. You are on the waitlist and we will text you if a place opens.",
  sms_declined:
    "CKODE: Hi {name}, thank you for applying to {course}. We could not offer you a place this time. We will text you about future courses.",
};

const SMS_FIELDS = [
  { key: "sms_received", label: "Application received", help: "Sent automatically when someone applies." },
  { key: "sms_accepted", label: "Accepted", help: "Include {venue} so they know where to go." },
  { key: "sms_waitlisted", label: "Waitlist", help: "" },
  { key: "sms_declined", label: "Not accepted", help: "" },
] as const;

const STATUS_HELP: Record<CourseStatus, string> = {
  draft: "Hidden from the website.",
  coming_soon: "Shown on the website, without an Apply button.",
  open: "People can apply until the deadline.",
  closed: "Shown on the website; no new applications.",
  completed: "Listed under past courses. Link a blog post below.",
};

type PostOption = { id: string; title: string };

export default function CourseEditor({
  course,
  venue: initialVenue,
  posts,
  justCreated = false,
  smsEnabled,
  whatsappEnabled,
  alertsCount,
  link,
}: {
  course: Course | null;
  venue: string;
  posts: PostOption[];
  justCreated?: boolean;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  alertsCount: number;
  link: string;
}) {
  const [state, action, saving] = useActionState<CourseSaveState, FormData>(saveCourse, {});
  const [deleting, startDelete] = useTransition();

  const [f, setF] = useState({
    title: course?.title ?? "",
    slug: course?.slug ?? "",
    program: course?.program ?? "",
    summary: course?.summary ?? "",
    description: course?.description ?? "",
    outcomes: course?.outcomes ?? "",
    audience: course?.audience ?? "",
    mode: course?.mode ?? "in_person",
    town: course?.town ?? "",
    venue: initialVenue,
    start_date: course?.start_date?.slice(0, 10) ?? "",
    end_date: course?.end_date?.slice(0, 10) ?? "",
    schedule: course?.schedule ?? "",
    capacity: course?.capacity?.toString() ?? "",
    deadline: course?.deadline?.slice(0, 10) ?? "",
    min_age: course?.min_age?.toString() ?? "",
    max_age: course?.max_age?.toString() ?? "",
    status: (course?.status ?? "draft") as CourseStatus,
    post_id: course?.post_id ?? "",
    sms_received: course?.sms_received ?? DEFAULT_SMS.sms_received,
    sms_accepted: course?.sms_accepted ?? DEFAULT_SMS.sms_accepted,
    sms_waitlisted: course?.sms_waitlisted ?? DEFAULT_SMS.sms_waitlisted,
    sms_declined: course?.sms_declined ?? DEFAULT_SMS.sms_declined,
  });
  const [askGuardian, setAskGuardian] = useState(course?.ask_guardian ?? true);
  const [askExperience, setAskExperience] = useState(course?.ask_experience ?? true);
  const [slugEdited, setSlugEdited] = useState(Boolean(course));
  const [cover, setCover] = useState(course?.cover_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((prev) => ({ ...prev, [k]: e.target.value }));

  const preview = { title: f.title || "Course title", start_date: f.start_date || null, schedule: f.schedule, deadline: f.deadline || null, town: f.town };

  async function onCoverChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      setCover((await uploadImage(file, "covers")).url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const isOpen = course?.status === "open";

  return (
    <form action={action}>
      <input type="hidden" name="id" value={course?.id ?? ""} />
      <input type="hidden" name="original_slug" value={course?.slug ?? ""} />
      <input type="hidden" name="cover_url" value={cover} />

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-link">
            <ArrowLeft size={15} /> All courses
          </Link>
          <h1 className="mt-2 text-3xl font-bold">{course ? "Edit course" : "New course"}</h1>
          {course && (
            <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted">
              <span className="font-semibold text-link-strong">{courseStatusLabel[course.status]}</span>
              {course.status !== "draft" && (
                <a href={`/courses/${course.slug}`} target="_blank" className="inline-flex items-center gap-1 hover:text-ink">
                  View on website <ExternalLink size={13} />
                </a>
              )}
              <Link href={`/admin/courses/${course.id}/applicants`} className="inline-flex items-center gap-1 font-semibold text-link">
                <Users size={14} /> Applicants
              </Link>
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" name="intent" value="save" disabled={saving} className={btn.secondary}>
            {saving ? "Saving…" : course ? "Save changes" : "Save draft"}
          </button>
          {!isOpen && (
            <button type="submit" name="intent" value="open" disabled={saving} className={btn.primary}>
              Open for applications
            </button>
          )}
        </div>
      </div>

      {justCreated && !state.saved && !state.error && (
        <Notice>Course created as a draft. Open it for applications when it&apos;s ready.</Notice>
      )}
      {state.saved && <Notice key={state.at}>Saved.</Notice>}
      {state.error && <Notice tone="error">{state.error}</Notice>}

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {/* 1 · About */}
          <Section title="About the course">
            <div>
              <label htmlFor="title" className={labelClass}>Title</label>
              <input
                id="title"
                name="title"
                required
                value={f.title}
                onChange={(e) => {
                  set("title")(e);
                  if (!slugEdited) setF((p) => ({ ...p, slug: slugify(e.target.value) }));
                }}
                placeholder="e.g. Build your first website"
                className={`${inputClass} text-lg font-semibold`}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="program" className={labelClass}>Program</label>
                <select id="program" name="program" value={f.program} onChange={set("program")} className={inputClass}>
                  <option value="">None</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="audience" className={labelClass}>
                  Who it&apos;s for <span className="font-normal text-muted">(optional)</span>
                </label>
                <input id="audience" name="audience" value={f.audience} onChange={set("audience")} placeholder="e.g. Ages 13–19, no experience needed" className={inputClass} />
              </div>
            </div>
            <div>
              <label htmlFor="summary" className={labelClass}>
                Short summary <span className="font-normal text-muted">(shown on the course card)</span>
              </label>
              <textarea id="summary" name="summary" rows={2} maxLength={400} value={f.summary} onChange={set("summary")} className={inputClass} />
            </div>
            <div>
              <label htmlFor="outcomes" className={labelClass}>
                What learners will learn <span className="font-normal text-muted">(one per line)</span>
              </label>
              <textarea id="outcomes" name="outcomes" rows={4} value={f.outcomes} onChange={set("outcomes")} placeholder={"How web pages are built with HTML\nStyling pages with CSS"} className={inputClass} />
            </div>
            <div>
              <label htmlFor="description" className={labelClass}>
                Full description <span className="font-normal text-muted">(optional · Markdown, like blog posts)</span>
              </label>
              <textarea id="description" name="description" rows={6} value={f.description} onChange={set("description")} className={`${inputClass} font-mono text-sm`} />
            </div>
          </Section>

          {/* 2 · When and where */}
          <Section title="When and where">
            <div className="flex gap-2" role="radiogroup" aria-label="Format">
              {(["in_person", "online"] as const).map((m) => (
                <label
                  key={m}
                  className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold ${
                    f.mode === m ? "bg-ink text-sand" : "border border-line text-muted"
                  }`}
                >
                  <input type="radio" name="mode" value={m} checked={f.mode === m} onChange={set("mode")} className="sr-only" />
                  {m === "online" ? "Online" : "In person"}
                </label>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {f.mode === "in_person" ? (
                <div>
                  <label htmlFor="town" className={labelClass}>Town <span className="font-normal text-muted">(shown publicly)</span></label>
                  <input id="town" name="town" value={f.town} onChange={set("town")} placeholder="e.g. Kumasi" className={inputClass} />
                </div>
              ) : (
                <input type="hidden" name="town" value={f.town} />
              )}
              <div className={f.mode === "online" ? "sm:col-span-2" : ""}>
                <label htmlFor="venue" className={labelClass}>
                  {f.mode === "online" ? "Joining link" : "Exact venue"}{" "}
                  <span className="font-normal text-muted">(private · only sent by SMS as {"{venue}"})</span>
                </label>
                <input
                  id="venue"
                  name="venue"
                  value={f.venue}
                  onChange={set("venue")}
                  placeholder={f.mode === "online" ? "e.g. zoom.us/j/…" : "e.g. Community centre, near the market"}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="start_date" className={labelClass}>Start date</label>
                <input id="start_date" name="start_date" type="date" value={f.start_date} onChange={set("start_date")} className={inputClass} />
              </div>
              <div>
                <label htmlFor="end_date" className={labelClass}>End date <span className="font-normal text-muted">(optional)</span></label>
                <input id="end_date" name="end_date" type="date" value={f.end_date} onChange={set("end_date")} className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="schedule" className={labelClass}>Days and time</label>
                <input id="schedule" name="schedule" value={f.schedule} onChange={set("schedule")} placeholder="e.g. Saturdays, 9:00 am – 1:00 pm" className={inputClass} />
              </div>
            </div>
          </Section>

          {/* 3 · Applications */}
          <Section title="Applications">
            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label htmlFor="capacity" className={labelClass}>Places</label>
                <input id="capacity" name="capacity" type="number" min={1} value={f.capacity} onChange={set("capacity")} placeholder="No limit" className={inputClass} />
              </div>
              <div>
                <label htmlFor="deadline" className={labelClass}>Apply by</label>
                <input id="deadline" name="deadline" type="date" value={f.deadline} onChange={set("deadline")} className={inputClass} />
              </div>
              <div>
                <label htmlFor="min_age" className={labelClass}>Min age</label>
                <input id="min_age" name="min_age" type="number" min={0} value={f.min_age} onChange={set("min_age")} className={inputClass} />
              </div>
              <div>
                <label htmlFor="max_age" className={labelClass}>Max age</label>
                <input id="max_age" name="max_age" type="number" min={0} value={f.max_age} onChange={set("max_age")} className={inputClass} />
              </div>
            </div>
            <div className="space-y-2.5 text-[15px]">
              <p className="text-sm font-medium">Questions on the form</p>
              <p className="text-sm text-muted">
                Always asked: name, phone, age, town, school, and <strong className="text-ink">why they want to take the course</strong>.
              </p>
              <label className="flex items-center gap-3">
                <input type="checkbox" name="ask_guardian" checked={askGuardian} onChange={(e) => setAskGuardian(e.target.checked)} className="size-4 accent-[#087095]" />
                Parent or guardian details for under-18s
              </label>
              <label className="flex items-center gap-3">
                <input type="checkbox" name="ask_experience" checked={askExperience} onChange={(e) => setAskExperience(e.target.checked)} className="size-4 accent-[#087095]" />
                &ldquo;Have you done any coding before?&rdquo;
              </label>
            </div>
          </Section>

          {/* 4 · SMS */}
          <Section
            title="Messages (SMS and WhatsApp)"
            note={`The same wording is used for SMS and WhatsApp. Placeholders: ${smsPlaceholders.join(" ")}. One SMS is 160 characters; longer SMS cost more.`}
          >
            {(!smsEnabled || !whatsappEnabled) && (
              <p className="rounded-2xl bg-sun-soft px-4 py-3 text-sm text-sun-ink">
                {!smsEnabled && !whatsappEnabled
                  ? "SMS and WhatsApp sending are off"
                  : !smsEnabled
                    ? "SMS sending is off (WhatsApp is on)"
                    : "WhatsApp sending is off (SMS is on)"}{" "}
                until connected (see the README). You can still write the messages now.
              </p>
            )}
            {SMS_FIELDS.map(({ key, label, help }) => {
              const filled = fillSms(f[key], preview, { name: "Ama" }, f.venue || "[venue]");
              return (
                <div key={key}>
                  <label htmlFor={key} className={labelClass}>
                    {label} {help && <span className="font-normal text-muted">· {help}</span>}
                  </label>
                  <textarea id={key} name={key} rows={2} maxLength={480} value={f[key]} onChange={set(key)} className={inputClass} />
                  <p className={`mt-1 text-xs ${filled.length > 160 ? "text-sun-ink" : "text-muted"}`}>
                    Example: &ldquo;{filled}&rdquo; · {filled.length} characters{filled.length > 160 ? ` (${Math.ceil(filled.length / 153)} SMS)` : ""}
                  </p>
                </div>
              );
            })}
          </Section>
        </div>

        <aside className="space-y-5">
          <div className="rounded-3xl border border-line bg-card p-5">
            <p className={labelClass}>Status</p>
            <div className="space-y-2">
              {(Object.keys(courseStatusLabel) as CourseStatus[]).map((s) => (
                <label key={s} className="flex cursor-pointer gap-3 rounded-xl p-2 hover:bg-sand">
                  <input type="radio" name="status" value={s} checked={f.status === s} onChange={set("status")} className="mt-1 accent-[#087095]" />
                  <span>
                    <span className="block text-[15px] font-medium">{courseStatusLabel[s]}</span>
                    <span className="block text-xs text-muted">{STATUS_HELP[s]}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-card p-5">
            <p className={labelClass}>Cover photo <span className="font-normal text-muted">(optional)</span></p>
            {cover ? (
              <div className="relative overflow-hidden rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt="Cover" className="aspect-[16/9] w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setCover("")}
                  className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"
                  aria-label="Remove cover photo"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
                className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-sm text-muted hover:border-brand/40 hover:text-ink"
              >
                {uploading ? <Loader2 className="animate-spin" size={22} /> : <ImagePlus size={22} />}
                {uploading ? "Uploading…" : "Choose a photo"}
              </button>
            )}
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={onCoverChosen} />
            {uploadError && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{uploadError}</p>}
            <p className="mt-2 text-xs text-muted">Without a photo, the program&apos;s icon is shown.</p>
          </div>

          <div className="space-y-4 rounded-3xl border border-line bg-card p-5">
            <div>
              <label htmlFor="slug" className={labelClass}>Web address</label>
              <div className="flex items-center rounded-xl border border-line bg-card focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
                <span className="pl-3.5 text-sm text-muted">/courses/</span>
                <input
                  id="slug"
                  name="slug"
                  value={f.slug}
                  onChange={(e) => {
                    setF((p) => ({ ...p, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") }));
                    setSlugEdited(true);
                  }}
                  className="min-w-0 flex-1 bg-transparent py-2.5 pr-3.5 text-[15px] outline-none"
                />
              </div>
            </div>
            <div>
              <label htmlFor="post_id" className={labelClass}>
                Blog post about it <span className="font-normal text-muted">(after it ends)</span>
              </label>
              <select id="post_id" name="post_id" value={f.post_id} onChange={set("post_id")} className={inputClass}>
                <option value="">None</option>
                {posts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {course && course.status !== "draft" && (
            <AlertsBox
              courseId={course.id}
              count={alertsCount}
              smsEnabled={smsEnabled}
              defaultMessage={fillSms(
                `CKODE: New course: {course}${course.mode === "online" ? " (online)" : course.town ? " in " + course.town : ""}, starts {date}. Apply by {deadline}: ${link}`,
                course,
                null,
              )}
            />
          )}

          {course && (
            <button
              type="button"
              disabled={deleting}
              onClick={() => {
                if (confirm(`Delete “${course.title}” and all its applications? This can't be undone.`)) {
                  startDelete(() => deleteCourse(course.id));
                }
              }}
              className={btn.danger}
            >
              <Trash2 size={16} /> {deleting ? "Deleting…" : "Delete course"}
            </button>
          )}
        </aside>
      </div>
    </form>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-3xl border border-line bg-card p-6">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

// Text everyone on the SMS alerts list who is interested in this course
function AlertsBox({
  courseId,
  count,
  smsEnabled,
  defaultMessage,
}: {
  courseId: string;
  count: number;
  smsEnabled: boolean;
  defaultMessage: string;
}) {
  const [message, setMessage] = useState(defaultMessage);
  const [result, setResult] = useState<GroupSmsResult | null>(null);
  const [sending, start] = useTransition();

  return (
    <div className="rounded-3xl border border-line bg-card p-5">
      <p className={labelClass}>Tell the SMS alerts list <span className="font-normal text-muted">(by SMS)</span></p>
      <p className="mb-3 text-sm text-muted">
        {count} {count === 1 ? "person wants" : "people want"} a text about courses like this.
      </p>
      <textarea
        aria-label="Message to the SMS alerts list"
        rows={5}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className={`${inputClass} text-sm`}
      />
      <p className="mt-1 text-xs text-muted">{message.length} characters</p>
      <button
        type="button"
        disabled={sending || count === 0 || !smsEnabled}
        onClick={() => {
          if (!confirm(`Send this SMS to ${count} ${count === 1 ? "person" : "people"}?`)) return;
          start(async () => setResult(await notifyAlertsList(courseId, message)));
        }}
        className={`${btn.secondary} mt-3 w-full`}
      >
        <Send size={15} /> {sending ? "Sending…" : `Send to ${count}`}
      </button>
      {!smsEnabled && <p className="mt-2 text-xs text-muted">Available once SMS is connected.</p>}
      {result?.sent !== undefined && !result.error && (
        <p className="mt-2 text-sm font-medium text-link-strong" role="status">Sent to {result.sent}.</p>
      )}
      {result?.error && <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">{result.error}</p>}
    </div>
  );
}
