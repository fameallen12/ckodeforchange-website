import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Clock, Gift, MapPin } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui";
import { VolunteerForm } from "@/components/Forms";
import { getOpenRole, getOpenRoles, lines } from "@/lib/roles";

export const revalidate = 60;

export async function generateStaticParams() {
  const roles = await getOpenRoles();
  return roles.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/join/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const role = await getOpenRole(slug);
  return role ? { title: `${role.title} · Join the team`, description: role.summary } : {};
}

function List({ title, items, icon: Icon = Check }: { title: string; items: string[]; icon?: typeof Check }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h2 className="text-2xl font-bold">{title}</h2>
      <ul className="mt-5 space-y-3">
        {items.map((i) => (
          <li key={i} className="flex gap-3 text-[16px] leading-relaxed">
            <Icon size={18} className="mt-1 shrink-0 text-link" />
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function RolePage({ params }: PageProps<"/join/[slug]">) {
  const { slug } = await params;
  const role = await getOpenRole(slug);
  if (!role) notFound();

  return (
    <>
      <section className="border-b border-line">
        <Container className="py-12 md:py-16">
          <Link href="/join" className="inline-flex items-center gap-1.5 text-sm font-semibold text-link hover:underline">
            <ArrowLeft size={16} /> All open roles
          </Link>
          <div className="mt-6">
            <Eyebrow>Volunteer role</Eyebrow>
            <h1 className="mt-3 text-4xl font-bold leading-[1.08] md:text-5xl">{role.title}</h1>
            {role.summary && <p className="mt-5 max-w-2xl text-xl leading-relaxed text-muted">{role.summary}</p>}
            <div className="mt-6 flex flex-wrap gap-2">
              {role.commitment && (
                <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-2 text-sm font-semibold text-link-strong">
                  <Clock size={15} /> {role.commitment}
                </span>
              )}
              {role.location && (
                <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-2 text-sm font-semibold text-link-strong">
                  <MapPin size={15} /> {role.location}
                </span>
              )}
              <span className="inline-flex items-center gap-2 rounded-full bg-sun-soft px-4 py-2 text-sm font-semibold text-sun-ink">
                Unpaid · volunteer
              </span>
            </div>
            <a
              href="#apply"
              className="mt-8 inline-flex rounded-full bg-brand px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark"
            >
              Apply for this role
            </a>
          </div>
        </Container>
      </section>

      <section className="py-16 md:py-20">
        <Container className="grid gap-12 lg:grid-cols-2">
          <List title="What you'll do" items={lines(role.responsibilities)} />
          <div className="space-y-12">
            <List title="You'd be a good fit if" items={lines(role.requirements)} />
            {lines(role.perks).length > 0 && (
              <div className="rounded-3xl bg-card p-7">
                <List title="What you get" items={lines(role.perks)} icon={Gift} />
              </div>
            )}
          </div>
        </Container>
      </section>

      <section id="apply" className="scroll-mt-20 border-t border-line bg-card py-16 md:py-20">
        <Container className="max-w-3xl">
          <h2 className="text-3xl font-bold md:text-4xl">Apply to be our {role.title}</h2>
          <p className="mt-2 mb-8 text-muted">It takes about 5 minutes. The founders read every application.</p>
          <VolunteerForm role={role.title} />
        </Container>
      </section>
    </>
  );
}
