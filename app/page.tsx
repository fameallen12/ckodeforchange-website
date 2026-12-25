import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Handshake, HeartHandshake, Users } from "lucide-react";
import { ButtonLink, Container, Eyebrow } from "@/components/ui";
import { NewsletterForm } from "@/components/Forms";
import { PostCard } from "@/components/Blog";
import VideoShowcase from "@/components/VideoShowcase";
import CountUp from "@/components/CountUp";
import { about, socials, stats } from "@/lib/site";
import { getPublishedPosts } from "@/lib/blog";
import { getPublishedVideos } from "@/lib/videos";
import { getPublicCourses, groupCourses } from "@/lib/courses";
import { CourseCard } from "@/components/Courses";

// Check for new posts and videos at most once a minute (the dashboard also refreshes this page instantly)
export const revalidate = 60;

export default async function Home() {
  const [latest, videos, courses] = await Promise.all([getPublishedPosts(3), getPublishedVideos(), getPublicCourses()]);
  const openCourses = groupCourses(courses).open.slice(0, 3);

  return (
    <>
      {/* ── 1. Hero: who we are in one line, then our videos ──────── */}
      <section className="relative overflow-hidden pt-16 md:pt-24">
        <div aria-hidden="true" className="brand-pattern-tl absolute left-0 top-0 hidden h-[30rem] md:block w-[38%] text-brand opacity-[0.11] dark:opacity-[0.16]" />
        <div aria-hidden="true" className="brand-pattern-tr absolute right-0 top-0 hidden h-[30rem] md:block w-[38%] text-brand opacity-[0.11] dark:opacity-[0.16]" />
        <Container className="relative text-center">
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

      {/* ── 3. Who we are (short; the full story is on About) ────────── */}
      <section id="about" className="scroll-mt-16 py-20 md:py-28">
        <Container>
          <div className="grid items-center gap-12 md:grid-cols-[1.1fr_1fr]">
            <div>
              <Eyebrow>Who we are</Eyebrow>
              <h2 className="mt-3 text-4xl font-bold md:text-5xl">
                Driving change through <span className="mark">technology education</span>
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-muted">{about.whatWeDo[0]}</p>
              <div className="mt-8">
                <ButtonLink href="/about" variant="ghost">
                  Our story, mission and values
                </ButtonLink>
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
        </Container>
      </section>

      {/* ── 4. Open courses (only when some are open) ────────────────── */}
      {openCourses.length > 0 && (
        <section className="border-y border-line bg-card py-20 md:py-28">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Eyebrow>Apply now</Eyebrow>
                <h2 className="mt-3 text-4xl font-bold md:text-5xl">Open courses</h2>
              </div>
              <Link href="/courses" className="group inline-flex items-center gap-2 font-semibold text-link">
                All courses <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {openCourses.map((c) => (
                <CourseCard key={c.id} course={c} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ── 5. Latest projects (only once there are posts) ─────────── */}
      {latest.length > 0 && (
        <section className="py-20 md:py-28">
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

      {/* ── 6. Get involved + community ──────────────────────────────── */}
      <section id="get-involved" className="scroll-mt-16 border-t border-line bg-card py-20 md:py-28">
        <Container>
          <div className="text-center">
            <Eyebrow>Get involved</Eyebrow>
            <h2 className="mt-3 text-4xl font-bold md:text-5xl">Be part of the journey</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
              Whether you want to teach, volunteer or support our work, there&apos;s a place for you.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: HeartHandshake,
                title: "Become a mentor",
                body: "Give a few hours a week to guide young learners and share the skills you already have.",
                href: "/mentor",
                cta: "Apply to mentor",
              },
              {
                icon: Users,
                title: "Join the team",
                body: "Help us run courses or tell our story as a volunteer. See which roles are open.",
                href: "/join",
                cta: "See open roles",
              },
              {
                icon: Handshake,
                title: "Partner with us",
                body: "Schools, organisations and sponsors: help us reach more communities and more young people.",
                href: "/contact",
                cta: "Get in touch",
                featured: true,
              },
            ].map(({ icon: Icon, title, body, href, cta, featured }) => (
              <div
                key={title}
                className={`relative isolate flex flex-col overflow-hidden rounded-3xl p-8 ${featured ? "bg-brand text-white" : "border border-line bg-sand"}`}
              >
                {featured && (
                  <div aria-hidden="true" className="brand-pattern-tr absolute inset-0 -z-10 text-white opacity-[0.12]" />
                )}
                <span
                  className={`grid size-12 place-items-center rounded-2xl ${featured ? "bg-white/15 text-white" : "bg-brand-soft text-link"}`}
                >
                  <Icon size={24} strokeWidth={1.8} />
                </span>
                <h3 className="mt-6 text-2xl font-bold">{title}</h3>
                <p className={`mt-2 flex-1 leading-relaxed ${featured ? "text-white/80" : "text-muted"}`}>{body}</p>
                <div className="mt-7">
                  <ButtonLink href={href} variant={featured ? "sun" : "primary"}>
                    {cta}
                  </ButtonLink>
                </div>
              </div>
            ))}
          </div>

          <div className="relative isolate mt-6 grid items-center gap-8 overflow-hidden rounded-3xl bg-night px-7 py-8 text-white md:grid-cols-[1fr_1.2fr] md:px-10">
            <div aria-hidden="true" className="brand-pattern-tr absolute inset-0 -z-10 text-white opacity-[0.07]" />
            <div>
              <h3 className="text-2xl font-bold">Join the community</h3>
              <div className="mt-4 flex flex-wrap gap-2.5">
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
              <p className="mb-3 text-white/70">Get our newsletter: news, events and new courses.</p>
              <NewsletterForm />
            </div>
          </div>
        </Container>
      </section>

    </>
  );
}
