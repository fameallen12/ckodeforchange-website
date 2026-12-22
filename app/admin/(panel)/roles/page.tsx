import type { Metadata } from "next";
import { getAdmin } from "@/lib/admin";
import type { Role } from "@/lib/roles";
import { Notice, PageTitle } from "@/components/admin/ui";
import RolesManager from "@/components/admin/RolesManager";

export const metadata: Metadata = { title: "Volunteer roles" };

export default async function RolesAdmin() {
  const { supabase } = await getAdmin();
  if (!supabase) return null;

  const [{ data, error }, { data: apps }] = await Promise.all([
    supabase.from("roles").select("*").order("sort_order").order("created_at"),
    supabase.from("submissions").select("data").eq("type", "volunteer"),
  ]);

  // Applications per role title
  const counts: Record<string, number> = {};
  for (const a of (apps ?? []) as { data: { role?: string } }[]) {
    const t = a.data?.role;
    if (t) counts[t] = (counts[t] ?? 0) + 1;
  }

  return (
    <>
      <PageTitle
        title="Volunteer roles"
        description="Volunteer roles shown on the Join the team page, in this order. Applications arrive in Submissions → Volunteer applications."
      />
      {error ? (
        <Notice tone="error">
          The roles table isn&apos;t set up yet. In Supabase, open the SQL Editor and run{" "}
          <code>supabase/07_roles.sql</code> from the website folder, then refresh this page.
        </Notice>
      ) : (
        <RolesManager roles={(data ?? []) as Role[]} applicationCounts={counts} />
      )}
    </>
  );
}
