"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellRing, BriefcaseBusiness, Clapperboard, ExternalLink, FileText, GraduationCap, Images, Inbox, LayoutDashboard, LogOut, Users } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { signOut } from "@/app/admin/actions";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/courses", label: "Courses", icon: GraduationCap },
  { href: "/admin/posts", label: "Blog posts", icon: FileText },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/videos", label: "Videos", icon: Clapperboard },
  { href: "/admin/team", label: "Team", icon: Users },
  { href: "/admin/roles", label: "Volunteer roles", icon: BriefcaseBusiness },
  { href: "/admin/submissions", label: "Submissions", icon: Inbox },
  { href: "/admin/sms-alerts", label: "SMS alerts list", icon: BellRing },
];

export default function Sidebar({
  email,
  newCount,
  pendingApplications,
}: {
  email: string;
  newCount: number;
  pendingApplications: number;
}) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <aside className="sticky top-0 z-40 border-b border-line bg-card md:fixed md:inset-y-0 md:left-0 md:w-64 md:border-b-0 md:border-r">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-5 py-4 md:py-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Image src="/mark.png" alt="" width={20} height={32} className="h-8 w-auto" />
            <span className="font-display text-lg font-bold text-link-strong">
              C4C <span className="font-medium text-muted">admin</span>
            </span>
          </Link>
          <div className="flex items-center gap-1 md:hidden">
            <ThemeToggle />
            <form action={signOut}>
              <button
                type="submit"
                aria-label="Sign out"
                title="Sign out"
                className="grid size-10 place-items-center rounded-full text-muted hover:bg-brand-soft hover:text-ink"
              >
                <LogOut size={18} />
              </button>
            </form>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:px-3 md:pb-0" aria-label="Admin">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors ${
                isActive(href) ? "bg-brand-soft text-link-strong" : "text-muted hover:bg-sand hover:text-ink"
              }`}
            >
              <Icon size={18} />
              {label}
              {href === "/admin/submissions" && newCount > 0 && (
                <span className="ml-auto rounded-full bg-sun px-2 py-0.5 text-xs font-bold text-night">{newCount}</span>
              )}
              {href === "/admin/courses" && pendingApplications > 0 && (
                <span className="ml-auto rounded-full bg-sun px-2 py-0.5 text-xs font-bold text-night">{pendingApplications}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className="mt-auto hidden space-y-1 border-t border-line p-3 md:block">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium text-muted hover:bg-sand hover:text-ink"
          >
            <ExternalLink size={18} /> View website
          </Link>
          <div className="flex items-center justify-between gap-2 px-3 pt-2">
            <p className="truncate text-xs text-muted" title={email}>
              {email}
            </p>
            <ThemeToggle />
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium text-muted hover:bg-sand hover:text-ink"
            >
              <LogOut size={18} /> Sign out
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
