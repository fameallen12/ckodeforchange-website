"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { slugify } from "@/lib/blog";
import { fillSms, type ApplicationStatus, type Course, type CourseStatus } from "@/lib/courses";
import { programs } from "@/lib/site";
import { sendOnChannels, sendSms, smsEnabled, summarise, whatsappEnabled, type Channels, type SendReport } from "@/lib/sms";

function refreshCourses(slug?: string) {
  revalidatePath("/");
  revalidatePath("/courses");
  revalidatePath("/programs");
  if (slug) revalidatePath(`/courses/${slug}`);
  revalidatePath("/admin", "layout");
}

const COURSE_STATUSES: CourseStatus[] = ["draft", "coming_soon", "open", "closed", "completed"];
const str = (f: FormData, k: string, max = 5000) => String(f.get(k) ?? "").trim().slice(0, max);
const num = (f: FormData, k: string) => {
  const v = str(f, k, 10);
  if (!v) return null;
  const n = Number(v);
  return Number.isInteger(n) ? n : NaN;
};
const date = (f: FormData, k: string) => str(f, k, 10) || null;

// ── Courses ─────────────────────────────────────────────────────────────

export type CourseSaveState = { error?: string; saved?: boolean; at?: number };

export async function saveCourse(_prev: CourseSaveState, formData: FormData): Promise<CourseSaveState> {
  const { supabase } = await requireAdmin();

  const id = str(formData, "id", 64) || null;
  const title = str(formData, "title", 200);
  const slug = slugify(str(formData, "slug", 80) || title);
  const intent = str(formData, "intent", 20);
  let status = str(formData, "status", 20) as CourseStatus;
  if (intent === "open") status = "open";
  if (intent === "draft") status = "draft";

  if (!title) return { error: "Please add a title." };
  if (!slug) return { error: "Please add a web address (slug) using letters or numbers." };
  if (!COURSE_STATUSES.includes(status)) return { error: "Choose a valid status." };

  const capacity = num(formData, "capacity");
  const min_age = num(formData, "min_age");
  const max_age = num(formData, "max_age");
  if ([capacity, min_age, max_age].some((n) => Number.isNaN(n))) return { error: "Places and ages must be whole numbers." };
  if (capacity !== null && capacity < 1) return { error: "Places must be at least 1, or left empty for no limit." };
  if (min_age !== null && max_age !== null && min_age > max_age) return { error: "The minimum age is higher than the maximum age." };

  const start_date = date(formData, "start_date");
  const end_date = date(formData, "end_date");
  const deadline = date(formData, "deadline");
  if (start_date && end_date && end_date < start_date) return { error: "The end date is before the start date." };
  if (status === "open" && !deadline) return { error: "Set an application deadline before opening the course." };

  const program = str(formData, "program", 40);
  const mode = str(formData, "mode", 20) === "online" ? "online" : "in_person";

  const fields = {
    title,
    slug,
    status,
    program: programs.some((p) => p.id === program) ? program : null,
    summary: str(formData, "summary", 400),
    description: str(formData, "description", 20000),
    outcomes: str(formData, "outcomes", 3000),
    audience: str(formData, "audience", 200),
    cover_url: str(formData, "cover_url", 1000) || null,
    mode,
    town: str(formData, "town", 120),
    start_date,
    end_date,
    schedule: str(formData, "schedule", 200),
    capacity,
    deadline,
    min_age,
    max_age,
    ask_guardian: formData.get("ask_guardian") === "on",
    ask_experience: formData.get("ask_experience") === "on",
    post_id: str(formData, "post_id", 64) || null,
    sms_received: str(formData, "sms_received", 480),
    sms_accepted: str(formData, "sms_accepted", 480),
    sms_waitlisted: str(formData, "sms_waitlisted", 480),
    sms_declined: str(formData, "sms_declined", 480),
  };

  const query = id
    ? supabase.from("courses").update(fields).eq("id", id).select("id, slug").single()
    : supabase.from("courses").insert(fields).select("id, slug").single();
  const { data, error } = await query;
  if (error) {
    if (error.code === "23505") return { error: `Another course already uses the address “${slug}”. Change the web address.` };
    return { error: error.message };
  }

  const { error: venueError } = await supabase
    .from("course_private")
    .upsert({ course_id: data.id, venue: str(formData, "venue", 500) });
  if (venueError) return { error: `Saved, but the venue could not be saved: ${venueError.message}` };

  const oldSlug = str(formData, "original_slug", 80);
  if (oldSlug && oldSlug !== data.slug) revalidatePath(`/courses/${oldSlug}`);
  refreshCourses(data.slug);

  if (!id) redirect(`/admin/courses/${data.id}?created=1`);
  return { saved: true, at: Date.now() };
}

export async function deleteCourse(id: string) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("courses").select("slug").eq("id", id).maybeSingle();
  const { error } = await supabase.from("courses").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshCourses(data?.slug);
  redirect("/admin/courses?deleted=1");
}

// ── Applications ────────────────────────────────────────────────────────

export type SmsOutcome = { report: SendReport };

async function loadCourseForSms(supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"], courseId: string) {
  const [{ data: course }, { data: priv }] = await Promise.all([
    supabase.from("courses").select("*").eq("id", courseId).single(),
    supabase.from("course_private").select("venue").eq("course_id", courseId).maybeSingle(),
  ]);
  return { course: course as Course | null, venue: priv?.venue ?? "" };
}

const templateFor: Record<Exclude<ApplicationStatus, "pending">, keyof Course> = {
  accepted: "sms_accepted",
  waitlisted: "sms_waitlisted",
  declined: "sms_declined",
};

// Who gets what: SMS goes to the applicant and their guardian; WhatsApp goes
// to the applicant if they said they use it on that number.
function recipients(a: { phone: string; guardian_phone: string | null; whatsapp: boolean }, includeGuardians = true) {
  return {
    sms: [a.phone, includeGuardians ? a.guardian_phone : null].filter(Boolean) as string[],
    whatsapp: a.whatsapp ? [a.phone] : [],
  };
}

const onlyAvailable = (c: Channels): Channels => ({ sms: Boolean(c.sms && smsEnabled), whatsapp: Boolean(c.whatsapp && whatsappEnabled) });

export async function setApplicationStatus(
  id: string,
  status: ApplicationStatus,
  channels: Channels,
): Promise<SmsOutcome> {
  const { supabase } = await requireAdmin();
  const { data: app, error } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", id)
    .select("id, course_id, name, phone, age, guardian_phone, whatsapp")
    .single();
  if (error) throw new Error(error.message);

  let outcome: SmsOutcome = { report: {} };
  const use = onlyAvailable(channels);
  if (status !== "pending" && (use.sms || use.whatsapp)) {
    const { course, venue } = await loadCourseForSms(supabase, app.course_id);
    const template = course ? String(course[templateFor[status]] ?? "") : "";
    if (course && template.trim()) {
      const to = recipients(app);
      const report = await sendOnChannels(use, fillSms(template, course, app, venue), to.sms, to.whatsapp);
      outcome = { report };
      const summary = summarise(report);
      if (summary) {
        await supabase.from("applications").update({ sms_status: summary, sms_at: new Date().toISOString() }).eq("id", id);
      }
    }
  }

  const { data: course } = await supabase.from("courses").select("slug").eq("id", app.course_id).single();
  refreshCourses(course?.slug);
  return outcome;
}

export async function saveApplicationNote(id: string, note: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("applications")
    .update({ note: note.trim().slice(0, 2000) || null })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin", "layout");
}

export async function deleteApplication(id: string) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("applications").select("course_id").eq("id", id).maybeSingle();
  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) throw new Error(error.message);
  const { data: course } = data
    ? await supabase.from("courses").select("slug").eq("id", data.course_id).maybeSingle()
    : { data: null };
  refreshCourses(course?.slug);
}

export type GroupSmsResult = { error?: string; sent?: number; off?: boolean; report?: SendReport };

// Send one message to everyone in a group (e.g. all accepted learners)
export async function sendGroupSms(
  courseId: string,
  group: ApplicationStatus,
  template: string,
  includeGuardians: boolean,
  channels: Channels,
): Promise<GroupSmsResult> {
  const { supabase } = await requireAdmin();
  if (!template.trim()) return { error: "Write a message first." };
  const use = onlyAvailable(channels);
  if (!use.sms && !use.whatsapp) return { off: true };

  const [{ course, venue }, { data: apps, error }] = await Promise.all([
    loadCourseForSms(supabase, courseId),
    supabase.from("applications").select("id, name, phone, guardian_phone, whatsapp").eq("course_id", courseId).eq("status", group),
  ]);
  if (error) return { error: error.message };
  if (!course || !apps?.length) return { error: "There is nobody in this group." };

  // Personalised messages ({name}) go one person at a time; others in one batch
  const errors: string[] = [];
  const merged: SendReport = {};
  const note = (r: SendReport) => {
    for (const ch of ["sms", "whatsapp"] as const) {
      const x = r[ch];
      if (!x) continue;
      if (!x.ok && x.error) errors.push(`${ch === "sms" ? "SMS" : "WhatsApp"}: ${x.error}`);
      merged[ch] = merged[ch] && !merged[ch]!.ok ? merged[ch] : x;
    }
  };
  if (template.includes("{name}")) {
    for (const a of apps) {
      const to = recipients(a, includeGuardians);
      note(await sendOnChannels(use, fillSms(template, course, a, venue), to.sms, to.whatsapp));
    }
  } else {
    const all = apps.map((a) => recipients(a, includeGuardians));
    note(await sendOnChannels(use, fillSms(template, course, null, venue), all.flatMap((t) => t.sms), all.flatMap((t) => t.whatsapp)));
  }
  const unique = Array.from(new Set(errors));
  return { sent: apps.length, report: merged, error: unique.length ? unique.slice(0, 3).join(" · ") : undefined };
}

// ── SMS alerts list ─────────────────────────────────────────────────────

export async function notifyAlertsList(courseId: string, message: string): Promise<GroupSmsResult> {
  const { supabase } = await requireAdmin();
  if (!message.trim()) return { error: "Write a message first." };
  if (!smsEnabled) return { off: true };
  const { course } = await loadCourseForSms(supabase, courseId);
  if (!course) return { error: "Course not found." };
  let query = supabase.from("sms_alerts").select("phone");
  query = course.program ? query.in("program", ["any", course.program]) : query.eq("program", "any");
  const { data, error } = await query;
  if (error) return { error: error.message };
  const phones = Array.from(new Set((data ?? []).map((r) => r.phone)));
  if (phones.length === 0) return { error: "Nobody on the SMS alerts list matches this course yet." };
  const r = await sendSms(phones, message.trim());
  return r.ok ? { sent: phones.length } : { error: r.error };
}

export async function deleteSmsAlert(id: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("sms_alerts").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/sms-alerts");
}
