import type { Metadata } from "next";
import { Container, Eyebrow } from "@/components/ui";
import { RegisterForm } from "@/components/Forms";
import { steps } from "@/lib/site";

export const metadata: Metadata = { title: "Register" };

export default function Register() {
  return (
    <section className="py-16 md:py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <Eyebrow>Register</Eyebrow>
          <h1 className="mt-4 text-4xl font-bold leading-[1.05] md:text-6xl">
            Start your <span className="mark">tech journey</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            Tell us a little about yourself and the program you're interested in. Our team will reach out with the
            next steps.
          </p>
          <ol className="mt-10 space-y-5">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft font-display text-sm font-bold text-link">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold">{s.title}</p>
                  <p className="text-[15px] text-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-3xl border border-line bg-card p-7 md:p-10">
          <RegisterForm />
        </div>
      </Container>
    </section>
  );
}
