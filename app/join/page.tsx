import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, HeartHandshake, MapPin } from "lucide-react";
import { ButtonLink, Container, Eyebrow, PageHero } from "@/components/ui";
import { getOpenRoles } from "@/lib/roles";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Join the team",
  description: "Volunteer roles at CKODE FOR CHANGE. Help us bring tech skills to young people across Ghana.",
};

export default async function JoinPage() {
  const roles = await getOpenRoles();

  return (
    <>
      <PageHero
        eyebrow="Join the team"
        title={
          <>
            Help us bring tech skills to <span className="mark">more young people</span>
          </>
        }
        intro="We're a small team run by volunteers. These are the roles we're looking to fill right now. They're unpaid, but they come with real responsibility, real experience, and our full support."
      />

      <section className="py-16 md:py-20">
        <Container>
          <h2 className="text-3xl font-bold">Open roles</h2>
          {roles.length > 0 ? (
            <ul className="mt-8 grid gap-5 md:grid-cols-2">
              {roles.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/join/${r.slug}`}
                    className="group flex h-full flex-col rounded-3xl border border-line bg-card p-7 transition hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/5"
                  >
                    <h3 className="text-2xl font-bold">{r.title}</h3>
                    {r.summary && <p className="mt-3 leading-relaxed text-muted">{r.summary}</p>}
                    <ul className="mt-5 space-y-1.5 text-sm text-muted">
                      {r.commitment && (
                        <li className="flex items-start gap-2">
                          <Clock size={15} className="mt-0.5 shrink-0" /> {r.commitment}
                        </li>
                      )}
                      {r.location && (
                        <li className="flex items-start gap-2">
                          <MapPin size={15} className="mt-0.5 shrink-0" /> {r.location}
                        </li>
                      )}
                    </ul>
                    <div className="flex-1" />
                    <span className="mt-6 inline-flex items-center gap-1.5 font-semibold text-link">
                      See the role and apply
                      <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-line px-6 py-12 text-center">
              <p className="font-display text-xl font-bold">No roles are open right now</p>
              <p className="mx-auto mt-2 max-w-md text-muted">
                Check back soon. You can still help as a mentor on one of our courses.
              </p>
            </div>
          )}
        </Container>
      </section>

      <section className="pb-20 md:pb-28">
        <Container>
          <div className="grid items-center gap-8 rounded-3xl bg-brand p-8 text-white md:grid-cols-[auto_1fr_auto] md:p-10">
            <span className="grid size-14 place-items-center rounded-2xl bg-white/15">
              <HeartHandshake size={28} strokeWidth={1.8} />
            </span>
            <div>
              <Eyebrow light>Prefer to teach?</Eyebrow>
              <p className="mt-2 text-2xl font-bold">Mentor a course instead</p>
              <p className="mt-1 text-white/80">Share your skills on one course at a time, without a standing role.</p>
            </div>
            <ButtonLink href="/mentor" variant="sun">
              Become a mentor
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
