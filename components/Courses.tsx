import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, MonitorSmartphone, Users } from "lucide-react";
import { ProgramIcon } from "@/components/ui";
import { ageRange, dateRange, dayMonth, programTitle, type PublicCourse } from "@/lib/courses";
import { programs } from "@/lib/site";

function programIcon(id: string | null) {
  return programs.find((p) => p.id === id)?.icon ?? "code";
}

export function PlacesBadge({ course }: { course: PublicCourse }) {
  if (course.acceptingApplications) {
    const left = course.placesLeft;
    const text = left === null ? "Open" : left === 0 ? "Full · waitlist open" : `Open · ${left} place${left === 1 ? "" : "s"} left`;
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
          left === 0 ? "bg-sun text-night" : "bg-brand text-white"
        }`}
      >
        <span className={`size-1.5 rounded-full ${left === 0 ? "bg-night" : "bg-white"}`} />
        {text}
      </span>
    );
  }
  const label = course.status === "coming_soon" ? "Coming soon" : course.status === "completed" ? "Completed" : "Applications closed";
  return (
    <span className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-link-strong">{label}</span>
  );
}

export function CourseFacts({ course, className = "" }: { course: PublicCourse; className?: string }) {
  return (
    <ul className={`space-y-1.5 text-sm text-muted ${className}`}>
      <li className="flex items-center gap-2">
        <CalendarDays size={15} className="shrink-0" /> {dateRange(course.start_date, course.end_date)}
      </li>
      <li className="flex items-center gap-2">
        {course.mode === "online" ? <MonitorSmartphone size={15} className="shrink-0" /> : <MapPin size={15} className="shrink-0" />}
        {course.mode === "online" ? "Online" : course.town || "Venue to be announced"}
      </li>
      <li className="flex items-center gap-2">
        <Users size={15} className="shrink-0" /> {course.audience || ageRange(course.min_age, course.max_age)}
      </li>
    </ul>
  );
}

export function CourseCover({ course, className = "" }: { course: PublicCourse; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-brand-soft ${className}`}>
      {course.cover_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={course.cover_url} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <div className="grid size-full place-items-center text-link/40">
          <ProgramIcon name={programIcon(course.program)} size={56} />
        </div>
      )}
    </div>
  );
}

export function CourseCard({ course }: { course: PublicCourse }) {
  const program = programTitle(course.program);
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-card transition hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/5"
    >
      <div className="relative">
        <CourseCover course={course} className="aspect-[16/9]" />
        {program && (
          <span className="absolute left-4 top-4 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold text-link-strong">
            {program}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div>
          <PlacesBadge course={course} />
        </div>
        <h3 className="mt-3 text-xl font-bold leading-snug">{course.title}</h3>
        {course.summary && <p className="mt-2 text-[15px] leading-relaxed text-muted">{course.summary}</p>}
        <CourseFacts course={course} className="mt-4" />
        <div className="flex-1" />
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
          {course.acceptingApplications && course.deadline ? (
            <span className="text-sm font-semibold text-sun-ink">Apply by {dayMonth(course.deadline)}</span>
          ) : (
            <span />
          )}
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-link">
            {course.acceptingApplications ? "View & apply" : "View course"}
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function CourseRow({ course }: { course: PublicCourse }) {
  const program = programTitle(course.program);
  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-5">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-link">
        <ProgramIcon name={programIcon(course.program)} size={22} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-link">
          {[program, dateRange(course.start_date, course.end_date)].filter(Boolean).join(" · ")}
        </p>
        <Link href={`/courses/${course.slug}`} className="mt-0.5 block text-lg font-bold hover:text-link">
          {course.title}
        </Link>
        <p className="text-sm text-muted">{course.mode === "online" ? "Online" : course.town}</p>
      </div>
      {course.postSlug ? (
        <Link href={`/blog/${course.postSlug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-link">
          Read the story <ArrowRight size={15} />
        </Link>
      ) : (
        <Link href={`/courses/${course.slug}`} className="text-sm font-semibold text-link">
          Details
        </Link>
      )}
    </li>
  );
}
