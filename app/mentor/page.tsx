import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui";
import { MentorForm } from "@/components/Forms";
import CountUp from "@/components/CountUp";
import { mentorBenefits, mentorRoles, mentorSteps } from "@/lib/site";

export const metadata: Metadata = {
  title: "Become a mentor",
  description: "Share your tech skills with young people in Ghana. Apply to mentor with CKODE FOR CHANGE.",
};

export default function Mentor() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-line">
        <Container className="grid gap-12 py-16 md:grid-cols-[1.3fr_1fr] md:items-end md:py-24">
          <div>
            <Eyebrow>Become a mentor</Eyebrow>
            <h1 className="mt-4 text-4xl font-bold leading-[1.05] md:text-6xl">
              Share what you know. <span className="mark">Change a future.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Our mentors are developers, designers, engineers, students and professionals who give a few hours to help
              young people across Ghana build real tech skills. If you know something worth sharing, we'd love to have
              you.
            </p>
            <a
              href="#apply"
              className="mt-9 inline-flex rounded-full bg-brand px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark"
            >
              Apply to mentor
            </a>
          </div>
          <div className="rounded-3xl bg-brand p-8 text-white">
            <p className="font-display text-6xl font-bold">
              <CountUp value="40+" />
            </p>
            <p className="mt-2 text-white/80">mentors already guiding learners with us</p>
          </div>
        </Container>
      </section>

      {/* What mentors do */}
      <section className="py-20">
        <Container>
          <Eyebrow>What mentors do</Eyebrow>
          <h2 className="mt-3 text-4xl font-bold">Many ways to help</h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {mentorRoles.map((r, i) => (
              <div key={r.title} className="rounded-3xl border border-line bg-card p-7">
                <p className="font-display text-sm font-bold text-sun-ink">0{i + 1}</p>
                <h3 className="mt-3 text-xl font-bold">{r.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{r.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Why + how */}
      <section className="border-y border-line bg-card py-20">
        <Container className="grid gap-14 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">Why mentor with us</h2>
            <ul className="mt-8 space-y-4">
              {mentorBenefits.map((b) => (
                <li key={b} className="flex gap-3 text-lg">
                  <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft text-link">
                    <Check size={15} />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-3xl font-bold">How it works</h2>
            <ol className="mt-8 space-y-6">
              {mentorSteps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-display font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-lg font-semibold">{s.title}</p>
                    <p className="text-muted">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* Application */}
      <section id="apply" className="scroll-mt-20 py-20 md:py-28">
        <Container className="max-w-3xl">
          <div className="text-center">
            <Eyebrow>Application</Eyebrow>
            <h2 className="mt-3 text-4xl font-bold">Apply to become a mentor</h2>
            <p className="mx-auto mt-4 max-w-lg text-muted">
              It takes about 5 minutes. You don't need to be an expert. Enthusiasm and a willingness to share matter
              most.
            </p>
          </div>
          <div className="mt-10 rounded-3xl border border-line bg-card p-7 md:p-10">
            <MentorForm />
          </div>
        </Container>
      </section>
    </>
  );
}
