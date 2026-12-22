import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { CourseCover, PlacesBadge } from "@/components/Courses";
import { ApplyForm } from "@/components/CourseForms";
import { Container } from "@/components/ui";
import { renderMarkdown } from "@/lib/blog";
import {
  ageRange,
  dateRange,
  getPublicCourse,
  getPublicCourses,
  outcomeList,
  programTitle,
  shortDate,
} from "@/lib/courses";

export const revalidate = 60;

export async function generateStaticParams() {
  const courses = await getPublicCourses();
  return courses.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await getPublicCourse(slug);
  return course ? { title: course.title, description: course.summary } : {};
}

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const course = await getPublicCourse(slug);
  if (!course) notFound();

  const program = programTitle(course.program);
  const outcomes = outcomeList(course.outcomes);
  const full = course.placesLeft === 0;

  const facts = [
    { label: "Dates", value: dateRange(course.start_date, course.end_date) },
    course.schedule && { label: "Time", value: course.schedule },
    {
      label: course.mode === "online" ? "Where" : "Venue",
      value:
        course.mode === "online"
          ? "Online · joining link sent to you once accepted"
          : `${course.town || "To be announced"} · exact venue sent to you once accepted`,
    },
    { label: "Who can apply", value: course.audience || ageRange(course.min_age, course.max_age) },
    { label: "Cost", value: "Free" },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <>
      <section className="border-b border-line pb-16 md:pb-20">
        <Container className="pt-10 md:pt-14">
          <Link href="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-link hover:underline">
            <ArrowLeft size={16} /> All courses
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                {program && (
                  <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-link-strong">{program}</span>
                )}
                <PlacesBadge course={course} />
              </div>
              <h1 className="mt-5 text-4xl font-bold leading-[1.08] md:text-5xl">{course.title}</h1>
              {course.summary && <p className="mt-5 text-xl leading-relaxed text-muted">{course.summary}</p>}

              {course.cover_url && <CourseCover course={course} className="mt-10 aspect-[16/8] rounded-[2rem]" />}

              {outcomes.length > 0 && (
                <div className="mt-12">
                  <h2 className="text-2xl font-bold">What you&apos;ll learn</h2>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {outcomes.map((o) => (
                      <li key={o} className="flex gap-3 text-[15px] leading-relaxed">
                        <Check size={18} className="mt-0.5 shrink-0 text-link" />
                        {o}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {course.description.trim() && (
                <div className="mt-12">
                  <h2 className="text-2xl font-bold">About this course</h2>
                  <div className="post-body mt-4" dangerouslySetInnerHTML={{ __html: renderMarkdown(course.description) }} />
                </div>
              )}

              {course.postSlug && (
                <Link
                  href={`/blog/${course.postSlug}`}
                  className="mt-10 inline-flex items-center gap-2 font-semibold text-link hover:underline"
                >
                  Read the story of this course <ArrowRight size={16} />
                </Link>
              )}
            </div>

            <aside className="rounded-3xl border border-line bg-card p-6 lg:sticky lg:top-24">
              <dl className="space-y-4">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{f.label}</dt>
                    <dd className="mt-1 font-semibold">{f.value}</dd>
                  </div>
                ))}
              </dl>

              {course.capacity && (
                <div className="mt-6">
                  <div className="flex justify-between text-sm font-semibold">
                    <span>
                      {Math.min(course.taken, course.capacity)} of {course.capacity} places filled
                    </span>
                    <span className={full ? "text-sun-ink" : "text-link"}>{full ? "Full" : `${course.placesLeft} left`}</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sand">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${Math.min(100, (course.taken / course.capacity) * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {course.acceptingApplications ? (
                <>
                  {course.deadline && (
                    <p className="mt-6 rounded-xl bg-sun-soft px-4 py-2.5 text-sm font-semibold text-sun-ink">
                      Applications close {shortDate(course.deadline, true)}
                    </p>
                  )}
                  <a
                    href="#apply"
                    className="mt-4 block rounded-full bg-brand px-6 py-3.5 text-center text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark"
                  >
                    {full ? "Join the waitlist" : "Apply for this course"}
                  </a>
                  <p className="mt-3 text-center text-xs text-muted">Our team reviews every application</p>
                </>
              ) : (
                <div className="mt-6 rounded-2xl bg-sand p-4 text-sm">
                  <p className="font-semibold">
                    {course.status === "coming_soon"
                      ? "Applications haven't opened yet."
                      : course.status === "completed"
                        ? "This course has finished."
                        : "Applications for this course have closed."}
                  </p>
                  <Link href="/courses#alerts" className="mt-1 inline-block font-semibold text-link hover:underline">
                    Get an SMS when the next course opens
                  </Link>
                </div>
              )}
            </aside>
          </div>
        </Container>
      </section>

      {course.acceptingApplications && (
        <section id="apply" className="scroll-mt-20 bg-card py-16 md:py-20">
          <Container className="grid gap-12 lg:grid-cols-[1fr_340px] lg:items-start">
            <div className="min-w-0">
              <h2 className="text-3xl font-bold md:text-4xl">Apply for this course</h2>
              <p className="mt-2 mb-8 text-muted">It takes about 5 minutes. We&apos;ll reply by SMS or WhatsApp.</p>
              <ApplyForm
                courseId={course.id}
                courseTitle={course.title}
                askGuardian={course.ask_guardian}
                askExperience={course.ask_experience}
                full={full}
              />
            </div>
            <aside className="rounded-3xl bg-sand p-6">
              <h3 className="text-lg font-bold">What happens next</h3>
              <ol className="mt-5 space-y-5">
                {[
                  ["You apply", "You get a message saying we received your application."],
                  ["We review", "Our team reads every application after the deadline."],
                  [
                    "You hear back by SMS or WhatsApp",
                    "Accepted, on the waitlist, or not this time. If you're accepted, the message has the venue and start time.",
                  ],
                ].map(([title, body], i) => (
                  <li key={title} className="flex gap-4">
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-full font-display text-sm font-bold ${
                        i === 2 ? "bg-sun text-night" : "bg-brand text-white"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-semibold">{title}</p>
                      <p className="mt-0.5 text-sm text-muted">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </aside>
          </Container>
        </section>
      )}
    </>
  );
}
