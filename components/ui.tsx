import Link from "next/link";
import { ArrowRight, Blocks, Bot, Code2, Cpu, Monitor, Palette } from "lucide-react";
import type { Program } from "@/lib/site";

export function Container({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    // Default width is max-w-6xl, unless the page passes its own max-w-… class
    <div id={id} className={`mx-auto px-5 ${/(^|\s)max-w-/.test(className) ? "" : "max-w-6xl"} ${className}`}>
      {children}
    </div>
  );
}

export function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p
      className={`text-xs font-semibold uppercase tracking-[0.16em] ${light ? "text-sun" : "text-link"}`}
    >
      {children}
    </p>
  );
}

export function PageHero({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  intro?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div aria-hidden="true" className="brand-pattern-tr absolute right-0 top-0 hidden h-full w-2/3 md:block text-brand opacity-[0.11] dark:opacity-[0.16]" />
      <Container className="relative py-16 md:py-24">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] md:text-6xl">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>}
      </Container>
    </section>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost" | "sun";
}) {
  const styles = {
    primary: "bg-brand text-white hover:bg-brand-dark",
    sun: "bg-sun text-night hover:bg-[#e8952a]",
    ghost: "border border-ink/15 text-ink hover:border-ink/40",
  }[variant];
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold transition-colors ${styles}`}
    >
      {children}
      <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

const icons = { monitor: Monitor, palette: Palette, code: Code2, blocks: Blocks, cpu: Cpu, bot: Bot };

export function ProgramIcon({ name, size = 22 }: { name: Program["icon"]; size?: number }) {
  const Icon = icons[name];
  return <Icon size={size} strokeWidth={1.8} />;
}
