import Image from "next/image";
import Link from "next/link";
import { ArrowRight, GraduationCap, Handshake, HeartHandshake } from "lucide-react";
import { ButtonLink, Container, Eyebrow, ProgramIcon } from "@/components/ui";
import { NewsletterForm } from "@/components/Forms";
import { PostCard } from "@/components/Blog";
import VideoShowcase from "@/components/VideoShowcase";
import CountUp from "@/components/CountUp";
import { about, pillars, programs, socials, stats, team, values } from "@/lib/site";
import { getPublishedPosts } from "@/lib/blog";
import { getPublishedVideos } from "@/lib/videos";

// Check for new posts and videos at most once a minute (the dashboard also refreshes this page instantly)
export const revalidate = 60;

export default async function Home() {
  const [latest, videos] = await Promise.all([getPublishedPosts(3), getPublishedVideos()]);

  return (
    <>
      {/* ── 1. Hero: who we are in one line, then our videos ──────── */}
      <section className="pt-16 md:pt-24">
        <Container className="text-center">
          <Eyebrow>CKODE FOR CHANGE · Ghana</Eyebrow>
          <h1 className="mx-auto mt-5 max-w-4xl text-5xl font-bold leading-[1.02] md:text-7xl">
            Everybody must be <span className="mark">tech literate.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            We equip young people across Ghana, especially in rural communities, with the tech skills to create their
            own opportunities, from their first time on a computer to building software and robots.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <ButtonLink href="#about">Our story</ButtonLink>
            {videos.length > 0 ? (
              <ButtonLink href="#videos" variant="ghost">
                Watch our videos
              </ButtonLink>
            ) : (
              <ButtonLink href="#get-involved" variant="ghost">
                Get involved
              </ButtonLink>
            )}
          </div>
        </Container>

        <Container id="videos" className="mt-14 max-w-5xl scroll-mt-20 pb-16 md:mt-16 md:pb-20">
          {videos.length > 0 ? (
            <VideoShowcase videos={videos.map(({ id, youtube_id, title }) => ({ id, youtube_id, title }))} />
          ) : (
            <div className="relative aspect-video overflow-hidden rounded-[2rem] bg-night shadow-2xl shadow-brand/20">
              <Image
                src="/img/desk.webp"
                alt="A learner working at a desk with three computer screens"
                fill
                priority
                sizes="(min-width: 1024px) 64rem, 100vw"
                className="object-cover"
              />
            </div>
          )}
        </Container>
      </section>

      {/* ── 2. Impact numbers ──────────────────────────────────────── */}
      <section className="border-y border-line bg-card">
        <Container className="grid grid-cols-2 divide-line md:grid-cols-4 md:divide-x">
          {stats.map((s) => (
            <div key={s.label} className="px-2 py-8 text-center md:py-10">
              <p className="font-display text-4xl font-bold text-ink md:text-5xl">
                <CountUp value={s.value} />
              </p>
              <p className="mt-1 text-sm text-muted">{s.label}</p>
            </div>
          ))}
        </Container>
      </section>

      {/* ── 3. Who we are ──────────────────────────────────────────── */}
      <section id="about" className="scroll-mt-16 py-20 md:py-28">
        <Container>
          <div className="grid items-center gap-12 md:grid-cols-[1.1fr_1fr]">
            <div>
              <Eyebrow>Who we are</Eyebrow>
              <h2 className="mt-3 text-4xl font-bold md:text-5xl">
                Driving change through <span className="mark">technology education</span>
              </h2>
              <div className="mt-6 space-y-5 text-lg leading-relaxed text-muted">
                {about.whatWeDo.map((p) => (
                  <p key={p.slice(0, 20)}>{p}</p>
                ))}
              </div>
            </div>
            <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-night">
              <Image
                src="/img/laptop.webp"
                alt="A laptop glowing in purple and blue light"
                fill
                sizes="(min-width: 768px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-line bg-card p-8 md:p-10">
              <Eyebrow>Our mission</Eyebrow>
              <p className="mt-4 text-lg leading-relaxed">{about.mission}</p>
            </div>
            <div className="rounded-3xl bg-brand p-8 text-white md:p-10">
              <Eyebrow light>Our vision</Eyebrow>
              <p className="mt-4 text-lg leading-relaxed">{about.vision}</p>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 4. How we work ─────────────────────────────────────────── */}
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

      {/* ── 5. What we teach ───────────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow>What we teach</Eyebrow>
              <h2 className="mt-3 max-w-xl text-4xl font-bold md:text-5xl">
                Skills for a <span className="mark">tech-driven</span> world
              </h2>
            </div>
            <Link href="/programs" className="group inline-flex items-center gap-2 font-semibold text-link">
              All programs <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {programs.map((p) => (
              <Link
                key={p.id}
                href={`/programs#${p.id}`}
                className="group flex flex-col rounded-3xl border border-line bg-card p-7 transition hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/5"
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-link">
                  <ProgramIcon name={p.icon} />
                </span>
                <h3 className="mt-6 text-xl font-bold">{p.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{p.summary}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-link">
                  Learn more <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* ── 6. Values ──────────────────────────────────────────────── */}
      <section className="border-y border-line bg-card py-20 md:py-24">
        <Container>
          <Eyebrow>Our values</Eyebrow>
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

      {/* ── 7. Team ────────────────────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow>Our team</Eyebrow>
              <h2 className="mt-3 text-4xl font-bold">The people behind CKODE</h2>
            </div>
            <Link href="/about" className="group inline-flex items-center gap-2 font-semibold text-link">
              More about us <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-6">
            {team.map((m) => (
              <figure key={m.name}>
                <div className="relative aspect-square overflow-hidden rounded-3xl bg-brand-soft">
                  <Image
                    src={m.photo}
                    alt={m.name}
                    fill
                    sizes="(min-width: 1024px) 16vw, (min-width: 768px) 33vw, 50vw"
                    className="object-cover object-top"
                  />
                </div>
                <figcaption className="mt-3">
                  <p className="font-display font-bold leading-snug">{m.name}</p>
                  <p className="text-sm text-link">{m.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      {/* ── 8. Latest projects (only once there are posts) ─────────── */}
      {latest.length > 0 && (
        <section className="border-t border-line py-20 md:py-28">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Eyebrow>Our work</Eyebrow>
                <h2 className="mt-3 text-4xl font-bold md:text-5xl">Latest projects</h2>
              </div>
              <Link href="/blog" className="group inline-flex items-center gap-2 font-semibold text-link">
                All projects <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ── 9. Get involved ────────────────────────────────────────── */}
      <section id="get-involved" className="scroll-mt-16 border-t border-line bg-card py-20 md:py-28">
        <Container>
          <div className="text-center">
            <Eyebrow>Get involved</Eyebrow>
            <h2 className="mt-3 text-4xl font-bold md:text-5xl">Be part of the journey</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
              Whether you want to learn, teach or support our work, there&apos;s a place for you.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: GraduationCap,
                title: "Learn with us",
                body: "Sign up for computer literacy, design, coding, web, software or robotics classes, in person or online.",
                href: "/register",
                cta: "Register for a program",
              },
              {
                icon: HeartHandshake,
                title: "Become a mentor",
                body: "Give a few hours a week to guide young learners and share the skills you already have.",
                href: "/mentor",
                cta: "Apply to mentor",
              },
              {
                icon: Handshake,
                title: "Partner with us",
                body: "Schools, organisations and sponsors: help us reach more communities and more young people.",
                href: "/contact",
                cta: "Get in touch",
              },
            ].map(({ icon: Icon, title, body, href, cta }, i) => (
              <div
                key={title}
                className={`flex flex-col rounded-3xl p-8 ${i === 0 ? "bg-brand text-white" : "border border-line bg-sand"}`}
              >
                <span
                  className={`grid size-12 place-items-center rounded-2xl ${i === 0 ? "bg-white/15 text-white" : "bg-brand-soft text-link"}`}
                >
                  <Icon size={24} strokeWidth={1.8} />
                </span>
                <h3 className="mt-6 text-2xl font-bold">{title}</h3>
                <p className={`mt-2 flex-1 leading-relaxed ${i === 0 ? "text-white/80" : "text-muted"}`}>{body}</p>
                <div className="mt-7">
                  <ButtonLink href={href} variant={i === 0 ? "sun" : "primary"}>
                    {cta}
                  </ButtonLink>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── 10. Community + newsletter ──────────────────────────────── */}
      <section className="py-20 md:py-28">
        <Container>
          <div className="relative overflow-hidden rounded-[2rem] bg-night px-7 py-14 text-white md:px-14 md:py-16">
            <div className="absolute -right-16 -top-16 size-72 rounded-full bg-brand/40 blur-3xl" aria-hidden />
            <div className="relative grid gap-12 md:grid-cols-2">
              <div>
                <h2 className="text-3xl font-bold md:text-4xl">Join the community</h2>
                <p className="mt-4 max-w-md text-white/70">
                  Connect with learners, mentors and volunteers. Get help, share what you build and hear about new
                  classes first.
                </p>
                <div className="mt-7 flex flex-wrap gap-2.5">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-white/20 px-4 py-2 text-sm font-medium transition-colors hover:border-sun hover:text-sun"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold">Get our newsletter</h3>
                <p className="mt-3 mb-6 text-white/70">News, events and new programs, straight to your inbox.</p>
                <NewsletterForm />
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
