import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ButtonLink, Container, Eyebrow, ProgramIcon } from "@/components/ui";
import { NewsletterForm } from "@/components/Forms";
import { pillars, programs, socials, stats } from "@/lib/site";
import { PostCard } from "@/components/Blog";
import { getPublishedPosts } from "@/lib/blog";

export const revalidate = 60;

export default async function Home() {
  const latest = await getPublishedPosts(3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <Container className="grid items-center gap-12 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
          <div>
            <Eyebrow>Tech education · Ghana</Eyebrow>
            <h1 className="mt-5 text-5xl font-bold leading-[1.02] md:text-7xl">
              Everybody must be <span className="mark">tech literate.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
              We equip young people across Ghana, especially in rural communities, with the tech skills to create
              their own opportunities, from their first time on a computer to building software and robots.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/register">Register for a program</ButtonLink>
              <ButtonLink href="/programs" variant="ghost">
                Explore programs
              </ButtonLink>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -right-10 -top-10 size-64 rounded-full bg-sun/25 blur-3xl" aria-hidden />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-night shadow-2xl shadow-brand/20 md:aspect-[5/6]">
              <Image
                src="/img/desk.webp"
                alt="A learner working at a desk with three computer screens"
                fill
                priority
                sizes="(min-width: 768px) 45vw, 100vw"
                className="object-cover object-[50%_40%]"
              />
            </div>
            <div className="absolute -bottom-6 left-4 rounded-2xl bg-card p-5 shadow-xl md:-left-8">
              <p className="font-display text-4xl font-bold text-link">40+</p>
              <p className="text-sm text-muted">mentors guiding learners</p>
            </div>
          </div>
        </Container>
      </section>

      {/* Stats */}
      <section className="mt-6 border-y border-line bg-card">
        <Container className="grid grid-cols-2 divide-line md:grid-cols-4 md:divide-x">
          {stats.map((s) => (
            <div key={s.label} className="px-2 py-8 text-center md:py-10">
              <p className="font-display text-4xl font-bold text-ink md:text-5xl">{s.value}</p>
              <p className="mt-1 text-sm text-muted">{s.label}</p>
            </div>
          ))}
        </Container>
      </section>

      {/* Programs */}
      <section className="py-20 md:py-28">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow>What you can learn</Eyebrow>
              <h2 className="mt-3 max-w-xl text-4xl font-bold md:text-5xl">
                Find what you <span className="mark">love</span>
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

      {/* Why */}
      <section className="bg-brand-dark py-20 text-white md:py-28">
        <Container className="grid gap-14 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <Eyebrow light>Why learn with us</Eyebrow>
            <h2 className="mt-3 text-4xl font-bold md:text-5xl">Continuous learning, real growth</h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/75">
              In a fast-changing world, the ability to keep learning is what moves people forward, personally and
              professionally. We make that journey possible wherever you start from.
            </p>
            <div className="mt-9">
              <ButtonLink href="/about" variant="sun">
                Our mission
              </ButtonLink>
            </div>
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

      {/* Mission band */}
      <section className="py-20 md:py-28">
        <Container className="grid items-center gap-12 md:grid-cols-2">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem]">
            <Image
              src="/img/laptop.webp"
              alt="A laptop glowing in purple and blue light"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <Eyebrow>Our vision</Eyebrow>
            <blockquote className="mt-4 font-display text-3xl font-semibold leading-snug md:text-4xl">
              An Africa where every young person, whatever their background, can use technology as a force for
              positive change.
            </blockquote>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              We teach in rural communities and online, with structured curricula and mentors who care, so that
              learners can create their own jobs or step confidently into the job market.
            </p>
          </div>
        </Container>
      </section>

      {/* Mentor call-out */}
      <section className="pb-20 md:pb-28">
        <Container>
          <div className="grid items-center gap-8 rounded-[2rem] bg-sun-soft p-8 md:grid-cols-[1.4fr_1fr] md:p-12">
            <div>
              <Eyebrow>Mentors wanted</Eyebrow>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">Know tech? Help someone get started.</h2>
              <p className="mt-4 max-w-lg text-muted">
                Give a few hours a week to guide young learners in coding, design, robotics or computer basics,
                online or in person.
              </p>
            </div>
            <div className="md:justify-self-end">
              <ButtonLink href="/mentor">Become a mentor</ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* Latest from the blog (only shows once there are posts) */}
      {latest.length > 0 && (
        <section className="border-t border-line pb-20 pt-20 md:pb-28 md:pt-28">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Eyebrow>From the blog</Eyebrow>
                <h2 className="mt-3 text-4xl font-bold md:text-5xl">Our latest projects</h2>
              </div>
              <Link href="/blog" className="group inline-flex items-center gap-2 font-semibold text-link">
                All posts <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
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

      {/* Community + newsletter */}
      <section className="pb-20 md:pb-28">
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
