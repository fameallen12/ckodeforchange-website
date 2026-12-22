"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { nav } from "@/lib/site";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu whenever the page changes
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-sand/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2.5" aria-label="CKODE FOR CHANGE home">
          <Image src="/mark.png" alt="" width={20} height={32} className="h-8 w-auto" priority />
          <span className="font-display text-lg font-bold tracking-tight text-link-strong">
            CKODE<span className="font-medium text-muted"> for change</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors ${
                isActive(item.href) ? "bg-brand-soft text-link-strong" : "text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle className="ml-2" />
          <Link
            href="/courses"
            className="ml-2 whitespace-nowrap rounded-full bg-brand px-5 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Apply for a course
          </Link>
        </nav>

        <div className="-mr-2 flex items-center gap-1 lg:hidden">
        <ThemeToggle />
        <button
          type="button"
          className="rounded-full p-2 text-ink"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-sand px-5 pb-6 pt-2 lg:hidden" aria-label="Mobile">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-xl px-3 py-3 text-lg font-medium ${
                isActive(item.href) ? "bg-brand-soft text-link-strong" : "text-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/courses"
            className="mt-3 block rounded-full bg-brand px-5 py-3 text-center font-semibold text-white"
          >
            Apply for a course
          </Link>
        </nav>
      )}
    </header>
  );
}
