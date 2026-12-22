import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { CourseCard, CourseRow } from "@/components/Courses";
import { SmsAlertsForm } from "@/components/CourseForms";
import { Container, Eyebrow, PageHero, ProgramIcon } from "@/components/ui";
import { getPublicCourses, groupCourses } from "@/lib/courses";
import { programs } from "@/lib/site";

export const metadata: Metadata = {
  title: "Courses",
  description: "Free courses and workshops from CKODE FOR CHANGE. Find one near you and apply.",
};

export default async function CoursesPage({ searchParams }: PageProps<"/courses">) {
  const sp = await searchParams;
  const program = programs.find((p) => p.id === sp.program) ?? null;
  const all = await getPublicCourses();
  const { open, soon, past } = groupCourses(program ? all.filter((c) => c.program === program.id) : all);
  const count = (id: string) => groupCourses(all.filter((c) => c.program === id)).open.length;

  return (
    <>
      <PageHero
        eyebrow="Courses & workshops"
        title={
          <>
            Learn a real skill, in a real class, <span className="mark">near you</span>
          </>
        }
        intro="Every course is free. Pick one that's open and tell us why you want to join. Our team reviews every application, and if you're accepted we'll send you the venue and start time by SMS or WhatsApp."
      />

      <section id="courses" className="scroll-mt-20 pt-12 pb-16 md:pt-16 md:pb-20">
        <Container>
          {/* What we teach: filter by program */}
          <nav aria-label="Filter by program">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">What we teach</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              <li>
                <Link
                  href="/courses#courses"
                  aria-current={!program ? "page" : undefined}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    !program ? "bg-brand text-white" : "border border-line bg-card text-ink hover:border-brand/40"
                  }`}
                >
                  All courses
                </Link>
              </li>
              {programs.map((p) => {
                const active = program?.id === p.id;
                const n = count(p.id);
                return (
                  <li key={p.id}>
                    <Link
                      href={`/courses?program=${p.id}#courses`}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                        active ? "bg-brand text-white" : "border border-line bg-card text-ink hover:border-brand/40"
                      }`}
                    >
                      <ProgramIcon name={p.icon} size={16} />
                      {p.title}
                      {n > 0 && (
                        <span className={`rounded-full px-1.5 text-xs ${active ? "bg-white/20" : "bg-brand-soft text-link-strong"}`}>
                          {n} open
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* The chosen program: what it covers */}
          {program && (
            <div className="mt-8 grid gap-6 rounded-3xl border border-line bg-card p-6 md:grid-cols-[1.1fr_1fr] md:p-8">
              <div>
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-link">
                  <ProgramIcon name={program.icon} />
                </span>
                <h2 className="mt-4 text-2xl font-bold md:text-3xl">{program.title}</h2>
                <p className="mt-1 text-sm font-semibold text-link">{program.level}</p>
                <p className="mt-3 leading-relaxed text-muted">{program.summary}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Topics we cover</p>
                <ul className="mt-3 space-y-2.5">
                  {program.topics.map((t) => (
                    <li key={t} className="flex gap-3 text-[15px]">
                      <Check size={18} className="mt-0.5 shrink-0 text-link" /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="mt-12 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="text-3xl font-bold">
              {program ? `Open ${program.title} courses` : "Open for applications"}
            </h2>
            {open.length > 0 && <p className="text-muted">Apply before the deadline</p>}
          </div>
          {open.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {open.map((c) => (
                <CourseCard key={c.id} course={c} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-line px-6 py-12 text-center">
              <p className="font-display text-xl font-bold">
                {program ? `No ${program.title} course is open right now` : "No courses are open right now"}
              </p>
              <p className="mx-auto mt-2 max-w-md text-muted">
                New courses are posted here regularly. Leave your number below and we&apos;ll text you when one opens.
              </p>
            </div>
          )}
        </Container>
      </section>

      {soon.length > 0 && (
        <section className="pb-16 md:pb-20">
          <Container>
            <h2 className="text-3xl font-bold">Coming soon</h2>
            <ul className="mt-8 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card">
              {soon.map((c) => (
                <CourseRow key={c.id} course={c} />
              ))}
            </ul>
          </Container>
        </section>
      )}

      {past.length > 0 && (
        <section className="pb-16 md:pb-20">
          <Container>
            <h2 className="text-3xl font-bold">Past courses</h2>
            <ul className="mt-8 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card">
              {past.map((c) => (
                <CourseRow key={c.id} course={c} />
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section id="alerts" className="scroll-mt-20 bg-brand py-16 text-white md:py-20">
        <Container className="grid items-center gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <Eyebrow light>SMS alerts</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">Don&apos;t miss the next course</h2>
            <p className="mt-3 text-lg text-white/80">
              Leave your number and we&apos;ll send you an SMS when a new course opens.
            </p>
          </div>
          <SmsAlertsForm key={program?.id ?? "any"} defaultProgram={program?.id ?? "any"} />
        </Container>
      </section>
    </>
  );
}
