import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink, Container, Eyebrow, PageHero, ProgramIcon } from "@/components/ui";
import { dateRange, getPublicCourses, groupCourses } from "@/lib/courses";
import { programs, steps } from "@/lib/site";

export const revalidate = 60;

export const metadata: Metadata = { title: "Programs" };

export default async function Programs() {
  const { open, soon } = groupCourses(await getPublicCourses());
  const upcoming = [...open, ...soon];
  return (
    <>
      <PageHero
        eyebrow="Programs"
        title={
          <>
            Pick a skill and start learning <span className="mark">today</span>
          </>
        }
        intro="From your first time on a computer to building software and robots, every program follows a structured curriculum and is taught in person in communities or online."
      />

      <section className="py-20">
        <Container className="space-y-6">
          {programs.map((p, i) => (
            <article
              key={p.id}
              id={p.id}
              className="grid scroll-mt-24 gap-8 rounded-3xl border border-line bg-card p-7 md:grid-cols-[1.2fr_1fr] md:p-10"
            >
              <div>
                <div className="flex items-center gap-4">
                  <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-link">
                    <ProgramIcon name={p.icon} size={26} />
                  </span>
                  <span className="font-display text-sm font-bold text-muted">0{i + 1}</span>
                </div>
                <h2 className="mt-6 text-3xl font-bold">{p.title}</h2>
                <p className="mt-2 inline-block rounded-full bg-sun-soft px-3 py-1 text-sm font-medium text-sun-ink">
                  {p.level}
                </p>
                <p className="mt-5 text-lg leading-relaxed text-muted">{p.summary}</p>
                <UpcomingCourses courses={upcoming.filter((c) => c.program === p.id)} />
              </div>
              <div className="rounded-2xl bg-sand p-6 md:p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">What you'll learn</p>
                <ul className="mt-4 space-y-3">
                  {p.topics.map((t) => (
                    <li key={t} className="flex gap-3 text-[15px]">
                      <Check size={18} className="mt-0.5 shrink-0 text-link" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </Container>
      </section>

      <section className="border-t border-line bg-card py-20 md:py-28">
        <Container>
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 text-4xl font-bold">Four steps to get started</h2>
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="grid size-11 place-items-center rounded-full bg-brand font-display font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14">
            <ButtonLink href="/courses">See open courses</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}

function UpcomingCourses({ courses }: { courses: Awaited<ReturnType<typeof getPublicCourses>> }) {
  if (courses.length === 0) {
    return (
      <p className="mt-6 text-sm text-muted">
        No course scheduled yet.{" "}
        <Link href="/courses#alerts" className="font-semibold text-link hover:underline">
          Get an SMS when one opens
        </Link>
      </p>
    );
  }
  return (
    <div className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Upcoming courses</p>
      <ul className="mt-3 space-y-2">
        {courses.map((c) => (
          <li key={c.id}>
            <Link
              href={`/courses/${c.slug}`}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3 hover:border-brand/40"
            >
              <span className="min-w-0">
                <span className="block font-semibold">{c.title}</span>
                <span className="block text-sm text-muted">
                  {[dateRange(c.start_date, c.end_date), c.mode === "online" ? "Online" : c.town].filter(Boolean).join(" · ")}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-link">
                {c.acceptingApplications ? "Apply" : "Soon"}
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
