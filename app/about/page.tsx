import type { Metadata } from "next";
import { ButtonLink, Container, Eyebrow, PageHero } from "@/components/ui";
import { about, pillars, values } from "@/lib/site";
import { getTeam } from "@/lib/team";

export const metadata: Metadata = { title: "About us" };

// Check for team changes at most once a minute (the dashboard also refreshes this page instantly)
export const revalidate = 60;

export default async function About() {
  const team = await getTeam();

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
            <p className="mt-4 text-lg leading-relaxed">{about.mission}</p>
          </div>
          <div className="rounded-3xl bg-brand p-8 text-white md:p-10">
            <Eyebrow light>Vision</Eyebrow>
            <p className="mt-4 text-lg leading-relaxed">{about.vision}</p>
          </div>
        </Container>
      </section>

      <section className="pb-20">
        <Container className="grid gap-10 md:grid-cols-[1fr_1.5fr]">
          <h2 className="text-4xl font-bold">What we do</h2>
          <div className="space-y-5 text-lg leading-relaxed text-muted">
            {about.whatWeDo.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
            <p>
              We invite you to be part of this journey. Together, we can build a brighter future for the next
              generation.
            </p>
          </div>
        </Container>
      </section>

      {/* Goals for every learner */}
      <section className="bg-brand-dark py-20 text-white md:py-28">
        <Container className="grid gap-14 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <Eyebrow light>Our goals for every learner</Eyebrow>
            <h2 className="mt-3 text-4xl font-bold md:text-5xl">Continuous learning, real growth</h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/75">
              In a fast-changing world, the ability to keep learning is what moves people forward, personally and
              professionally. We make that journey possible wherever you start from.
            </p>
          </div>
          <div className="grid gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-2">
            {pillars.map((p, i) => (
              <div key={p.title} className="bg-brand-dark p-7">
                <p className="font-display text-sm font-bold text-sun">0{i + 1}</p>
                <h3 className="mt-3 text-xl font-bold">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/70">{p.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-b border-line bg-card py-20">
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
          <h2 className="mt-3 text-4xl font-bold">The people behind Ckode For Change</h2>
          {team.length > 0 && (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((m) => (
                <figure key={m.id} className="overflow-hidden rounded-3xl bg-card">
                  <div className="relative aspect-square bg-brand-soft">
                    {m.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.photo_url}
                        alt={m.name}
                        loading="lazy"
                        className="absolute inset-0 size-full object-cover object-top"
                      />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center font-display text-6xl font-bold text-link/40">
                        {m.name
                          .split(/\s+/)
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </span>
                    )}
                  </div>
                  <figcaption className="p-6">
                    <p className="font-display text-xl font-bold">{m.name}</p>
                    {m.role && <p className="mt-1 text-[15px] text-link">{m.role}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          <div className="mt-16 flex flex-col items-start gap-5 rounded-3xl bg-sun-soft p-8 md:flex-row md:items-center md:justify-between md:p-10">
            <div>
              <h3 className="text-2xl font-bold">Want to join the team?</h3>
              <p className="mt-2 text-muted">
                See our open volunteer roles, or share your skills as a mentor on one of our courses.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/join">See open roles</ButtonLink>
              <ButtonLink href="/mentor" variant="ghost">
                Become a mentor
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
