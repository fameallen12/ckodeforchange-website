import type { ApplicationStatus, CourseStatus } from "@/lib/courses";

export const courseStatusStyle: Record<CourseStatus, string> = {
  draft: "bg-sand text-muted",
  coming_soon: "bg-sun-soft text-sun-ink",
  open: "bg-brand text-white",
  closed: "bg-brand-soft text-link-strong",
  completed: "bg-brand-soft text-link-strong",
};

export const applicationStatusStyle: Record<ApplicationStatus, string> = {
  pending: "bg-sun-soft text-sun-ink",
  accepted: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  waitlisted: "bg-brand-soft text-link-strong",
  declined: "bg-sand text-muted",
};

export const sunButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-sun px-5 py-2.5 text-sm font-semibold text-night transition-colors hover:bg-[#e8952a] disabled:opacity-60";
