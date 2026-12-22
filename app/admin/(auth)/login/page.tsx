import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import LoginForm from "@/components/admin/LoginForm";
import { supabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" className="mx-auto flex w-fit items-center gap-2.5">
          <Image src="/mark.png" alt="" width={20} height={32} className="h-9 w-auto" />
          <span className="font-display text-xl font-bold text-link-strong">
            C4C <span className="font-medium text-muted">admin</span>
          </span>
        </Link>
        <div className="mt-8 rounded-3xl border border-line bg-card p-7 shadow-xl shadow-brand/5">
          <h1 className="text-2xl font-bold">Sign in</h1>
          <p className="mt-1 text-sm text-muted">For Ckode For Change team members only.</p>
          {supabaseConfigured ? (
            <LoginForm />
          ) : (
            <p className="mt-6 rounded-xl bg-sun-soft p-4 text-sm text-sun-ink">
              The dashboard isn&apos;t connected to Supabase yet. Add the Supabase settings to <code>.env.local</code>{" "}
              (see the README), then restart the site.
            </p>
          )}
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          <Link href="/" className="hover:text-ink">
            ← Back to the website
          </Link>
        </p>
      </div>
    </div>
  );
}
