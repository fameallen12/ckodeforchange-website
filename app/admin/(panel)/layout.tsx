import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/admin/Sidebar";
import { getAdmin } from "@/lib/admin";
import { signOut } from "@/app/admin/actions";

// Always load fresh data for the dashboard (never cache it)
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · CKODE admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { supabase, user, isAdmin } = await getAdmin();
  if (!supabase || !user) redirect("/admin/login");

  // Logged in, but this email isn't on the admin list
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center px-5">
        <div className="max-w-md rounded-3xl border border-line bg-card p-8 text-center">
          <h1 className="text-2xl font-bold">No admin access</h1>
          <p className="mt-3 text-muted">
            You&apos;re signed in as <strong className="text-ink">{user.email}</strong>, but this email isn&apos;t on
            the admin list. Ask an existing admin to add it.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <form action={signOut}>
              <button className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">Sign out</button>
            </form>
            <Link href="/" className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold">
              Go to website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [{ count }, { count: pendingApplications }] = await Promise.all([
    supabase.from("submissions").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("applications").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);

  return (
    <div className="min-h-screen md:pl-64">
      <Sidebar email={user.email ?? ""} newCount={count ?? 0} pendingApplications={pendingApplications ?? 0} />
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-12">{children}</div>
    </div>
  );
}
