import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink, Container, Eyebrow, PageHero } from "@/components/ui";
import { team, values } from "@/lib/site";

export const metadata: Metadata = { title: "About us" };

export default function About() {
  return (
    <>
      <PageHero
        eyebrow="About CKODE FOR CHANGE"
        title={
          <>
            Driving change through <span className="mark">technology education</span>
          </>
        }
        intro="We're on a mission to equip the youth of Africa with valuable tech skills, starting with the young people of Ghana who have the least access to them."
      />

      <section className="py-20">
        <Container className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-card p-8 md:p-10">
            <Eyebrow>Mission</Eyebrow>
            <p className="mt-4 text-lg leading-relaxed">
              To provide comprehensive technology education, essential resources and a supportive community to the
              youth of Ghana, especially those in rural areas, so they gain the skills and opportunities to excel in a
              tech-driven world and unlock their full potential.
            </p>
          </div>
          <div className="rounded-3xl bg-brand p-8 text-white md:p-10">
            <Eyebrow light>Vision</Eyebrow>
            <p className="mt-4 text-lg leading-relaxed">
              An Africa where every young person, regardless of background, has the knowledge, resources and
              opportunities to harness technology as a force for positive change.
            </p>
          </div>
        </Container>
      </section>

      <section className="pb-20">
        <Container className="grid gap-10 md:grid-cols-[1fr_1.5fr]">
          <h2 className="text-4xl font-bold">What we do</h2>
          <div className="space-y-5 text-lg leading-relaxed text-muted">
            <p>
              We train children and young people in rural Ghana in IT literacy, graphic design, coding, software
              development, robotics and more. Training follows structured curricula and is delivered both in person in
              communities and through online tutoring.
            </p>
            <p>
              Our bigger goal is for every learner to leave with skills that let them create their own jobs or
              become ready for the job market. With the right skills and the right mindset, a promising career in
              technology is within reach.
            </p>
            <p>
              We invite you to be part of this journey. Together, we can build a brighter future for the next
              generation.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-y border-line bg-card py-20">
        <Container>
          <Eyebrow>Core values</Eyebrow>
          <h2 className="mt-3 text-4xl font-bold">What guides us</h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {values.map((v) => (
              <div key={v.title} className="rounded-3xl border border-line p-6">
                <span className="block h-1.5 w-8 rounded-full bg-sun" />
                <h3 className="mt-5 text-lg font-bold">{v.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{v.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="team" className="py-20 md:py-28">
        <Container>
          <Eyebrow>Our team</Eyebrow>
          <h2 className="mt-3 text-4xl font-bold">The people behind CKODE</h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m) => (
              <figure key={m.name} className="overflow-hidden rounded-3xl bg-card">
                <div className="relative aspect-[4/4] bg-brand-soft">
                  <Image
                    src={m.photo}
                    alt={m.name}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover object-top"
                  />
                </div>
                <figcaption className="p-6">
                  <p className="font-display text-xl font-bold">{m.name}</p>
                  <p className="mt-1 text-[15px] text-link">{m.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-16 flex flex-col items-start gap-5 rounded-3xl bg-sun-soft p-8 md:flex-row md:items-center md:justify-between md:p-10">
            <div>
              <h3 className="text-2xl font-bold">Want to join the team as a mentor?</h3>
              <p className="mt-2 text-muted">We're always looking for people who want to share their skills.</p>
            </div>
            <ButtonLink href="/mentor">Become a mentor</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
