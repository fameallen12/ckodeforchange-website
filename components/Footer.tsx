import Link from "next/link";
import { nav, programs, site, socials } from "@/lib/site";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-night text-white/80">
      <div aria-hidden="true" className="brand-pattern absolute inset-0 text-white opacity-[0.035]" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo variant="stacked" tone="dark" className="text-white" />
          <p className="sr-only">{site.name}</p>
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-white/65">
            {site.tagline} Practical tech education for young people across Ghana.
          </p>
          <a href={`mailto:${site.email}`} className="mt-5 inline-block text-[15px] text-sun hover:underline">
            {site.email}
          </a>
        </div>

        <FooterCol title="Explore">
          {[...nav, { href: "/faq", label: "FAQ" }, { href: "/join", label: "Join the team" }, { href: "/mentor", label: "Become a mentor" }].map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="hover:text-white">
                {n.label}
              </Link>
            </li>
          ))}
        </FooterCol>

        <FooterCol title="Programs">
          {programs.map((p) => (
            <li key={p.id}>
              <Link href={`/courses?program=${p.id}#courses`} className="hover:text-white">
                {p.title}
              </Link>
            </li>
          ))}
        </FooterCol>

        <FooterCol title="Community">
          {socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                {s.label}
              </a>
            </li>
          ))}
        </FooterCol>
      </div>
      <div className="relative border-t border-white/10">
        <p className="mx-auto max-w-6xl px-5 py-6 text-center text-sm text-white/50">
          © {site.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">{title}</p>
      <ul className="mt-4 space-y-2.5 text-[15px]">{children}</ul>
    </div>
  );
}
