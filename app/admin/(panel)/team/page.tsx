import type { Metadata } from "next";
import { getAdmin } from "@/lib/admin";
import type { TeamMember } from "@/lib/team";
import { Notice, PageTitle } from "@/components/admin/ui";
import TeamManager from "@/components/admin/TeamManager";

export const metadata: Metadata = { title: "Team" };

export default async function TeamAdmin() {
  const { supabase } = await getAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("team_members")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <>
      <PageTitle
        title="Team"
        description="The people shown on the About page, in this order. Square photos of the face and shoulders work best."
      />
      {error ? (
        <Notice tone="error">
          The team table isn&apos;t set up yet. In Supabase, open the SQL Editor and run{" "}
          <code>supabase/03_team.sql</code> from the website folder, then refresh this page.
        </Notice>
      ) : (
        <TeamManager members={(data ?? []) as TeamMember[]} />
      )}
    </>
  );
}
