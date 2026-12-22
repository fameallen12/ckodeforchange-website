import { getPublicClient } from "@/lib/supabase/public";
import { programs } from "@/lib/site";

export type CourseStatus = "draft" | "coming_soon" | "open" | "closed" | "completed";
export type ApplicationStatus = "pending" | "accepted" | "waitlisted" | "declined";

export type Course = {
  id: string;
  slug: string;
  title: string;
  program: string | null;
  summary: string;
  description: string;
  outcomes: string;
  audience: string;
  cover_url: string | null;
  mode: "in_person" | "online";
  town: string;
  start_date: string | null;
  end_date: string | null;
  schedule: string;
  capacity: number | null;
  deadline: string | null;
  min_age: number | null;
  max_age: number | null;
  ask_guardian: boolean;
  ask_experience: boolean;
  status: CourseStatus;
  post_id: string | null;
  sms_received: string;
  sms_accepted: string;
  sms_waitlisted: string;
  sms_declined: string;
  created_at: string;
  updated_at: string;
};

export type Application = {
  id: string;
  course_id: string;
  name: string;
  phone: string;
  age: number | null;
  town: string | null;
  school: string | null;
  experience: string | null;
  reason: string;
  heard_from: string | null;
  guardian_name: string | null;
  guardian_phone: string | null;
  whatsapp: boolean;
  status: ApplicationStatus;
  note: string | null;
  sms_status: string | null;
  sms_at: string | null;
  created_at: string;
};

// Everything except the SMS wording, which visitors don't need
const PUBLIC_FIELDS =
  "id, slug, title, program, summary, description, outcomes, audience, cover_url, mode, town, start_date, end_date, schedule, capacity, deadline, min_age, max_age, ask_guardian, ask_experience, status, post_id, created_at, updated_at";

export type PublicCourse = Omit<Course, "sms_received" | "sms_accepted" | "sms_waitlisted" | "sms_declined"> & {
  taken: number;
  placesLeft: number | null;
  acceptingApplications: boolean;
  postSlug?: string | null;
};

export const courseStatusLabel: Record<CourseStatus, string> = {
  draft: "Draft",
  coming_soon: "Coming soon",
  open: "Open",
  closed: "Closed",
  completed: "Completed",
};

export const applicationStatusLabel: Record<ApplicationStatus, string> = {
  pending: "To review",
  accepted: "Accepted",
  waitlisted: "Waitlist",
  declined: "Declined",
};

export const experienceOptions = ["Never", "A little", "Yes, often"];
export const heardFromOptions = ["School", "Friend or family", "WhatsApp", "Social media", "Church or mosque", "Other"];

export function programTitle(id: string | null) {
  return programs.find((p) => p.id === id)?.title ?? null;
}

// Today in Ghana (UTC), as YYYY-MM-DD
export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function isAcceptingApplications(c: Pick<Course, "status" | "deadline">) {
  return c.status === "open" && (!c.deadline || c.deadline >= today());
}

function withPlaces(c: Omit<PublicCourse, "taken" | "placesLeft" | "acceptingApplications">, taken: number): PublicCourse {
  return {
    ...c,
    taken,
    placesLeft: c.capacity ? Math.max(0, c.capacity - taken) : null,
    acceptingApplications: isAcceptingApplications(c),
  };
}

async function placesTaken() {
  const supabase = getPublicClient();
  if (!supabase) return new Map<string, number>();
  const { data } = await supabase.rpc("course_places_taken");
  return new Map(((data ?? []) as { course_id: string; taken: number }[]).map((r) => [r.course_id, r.taken]));
}

// All courses visitors can see (not drafts), with places left
export async function getPublicCourses(): Promise<PublicCourse[]> {
  const supabase = getPublicClient();
  if (!supabase) return [];
  const [{ data, error }, taken] = await Promise.all([
    supabase.from("courses").select(`${PUBLIC_FIELDS}, posts(slug, published)`).neq("status", "draft").order("start_date", { ascending: true, nullsFirst: false }),
    placesTaken(),
  ]);
  if (error) {
    console.error("Could not load courses:", error.message);
    return [];
  }
  return (data as unknown as (PublicCourse & { posts: { slug: string; published: boolean } | null })[]).map(({ posts, ...c }) =>
    withPlaces({ ...c, postSlug: posts?.published ? posts.slug : null }, taken.get(c.id) ?? 0),
  );
}

export async function getPublicCourse(slug: string): Promise<PublicCourse | null> {
  const supabase = getPublicClient();
  if (!supabase) return null;
  const [{ data, error }, taken] = await Promise.all([
    supabase.from("courses").select(`${PUBLIC_FIELDS}, posts(slug, published)`).eq("slug", slug).neq("status", "draft").maybeSingle(),
    placesTaken(),
  ]);
  if (error) console.error("Could not load course:", error.message);
  if (!data) return null;
  const { posts, ...c } = data as unknown as PublicCourse & { posts: { slug: string; published: boolean } | null };
  return withPlaces({ ...c, postSlug: posts?.published ? posts.slug : null }, taken.get(c.id) ?? 0);
}

// Sort into the three groups shown on the Courses page
export function groupCourses(courses: PublicCourse[]) {
  const open = courses.filter((c) => c.acceptingApplications);
  const soon = courses.filter((c) => c.status === "coming_soon");
  const past = courses
    .filter((c) => c.status === "completed" || ((c.status === "open" || c.status === "closed") && !c.acceptingApplications))
    .sort((a, b) => (b.start_date ?? "").localeCompare(a.start_date ?? ""));
  return { open, soon, past };
}

// ── Formatting ──────────────────────────────────────────────────────────

function d(date: string) {
  return new Date(date.slice(0, 10) + "T00:00:00Z");
}

export function shortDate(date: string | null, withYear = false) {
  if (!date) return "";
  return d(date).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
}

export function dayMonth(date: string | null) {
  if (!date) return "";
  return d(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

function plainDate(date: string, withYear: boolean) {
  return d(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC" });
}

export function dateRange(start: string | null, end: string | null) {
  if (!start) return "Dates to be announced";
  if (!end || end === start) return shortDate(start, true).replace(",", "");
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${plainDate(start, !sameYear)} – ${plainDate(end, true)}`;
}

export function ageRange(min: number | null, max: number | null) {
  if (min && max) return `Ages ${min}–${max}`;
  if (min) return `Ages ${min}+`;
  if (max) return `Up to age ${max}`;
  return "All ages";
}

export function outcomeList(outcomes: string) {
  return outcomes
    .split("\n")
    .map((l) => l.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean);
}

// ── SMS wording ─────────────────────────────────────────────────────────

export const smsPlaceholders = ["{name}", "{course}", "{date}", "{time}", "{venue}", "{deadline}"];

export function fillSms(
  template: string,
  course: Pick<Course, "title" | "start_date" | "schedule" | "deadline" | "town">,
  person: { name: string } | null,
  venue = "",
) {
  const values: Record<string, string> = {
    name: person?.name.trim().split(/\s+/)[0] ?? "",
    course: course.title,
    date: course.start_date ? shortDate(course.start_date) : "soon",
    time: course.schedule || "",
    venue: venue || course.town || "the venue",
    deadline: course.deadline ? dayMonth(course.deadline) : "soon",
  };
  return template
    .replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? values[k] : m))
    .replace(/\s+,/g, ",")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// One standard form for Ghanaian numbers, so "024 123 4567", "+233 24 123 4567"
// and "0241234567" count as the same person: 0241234567
export function normalizePhone(phone: string) {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("233") && digits.length === 12) return "0" + digits.slice(3);
  if (digits.length === 9 && !digits.startsWith("0")) return "0" + digits;
  if (trimmed.startsWith("+")) return "+" + digits;
  return digits;
}
