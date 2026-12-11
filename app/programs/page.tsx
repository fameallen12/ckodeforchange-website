import type { Metadata } from "next";
import { Check } from "lucide-react";
import { ButtonLink, Container, Eyebrow, PageHero, ProgramIcon } from "@/components/ui";
import { programs, steps } from "@/lib/site";

export const metadata: Metadata = { title: "Programs" };

export default function Programs() {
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
            <ButtonLink href="/register">Register now</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
