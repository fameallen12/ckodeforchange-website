import { getPublicClient } from "@/lib/supabase/public";
import { team as fallbackTeam } from "@/lib/site";

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  photo_url: string | null;
  photo_path: string | null;
  sort_order: number;
  published: boolean;
  created_at: string;
};

// Team shown on the About page, in the order set in the dashboard.
// Until the database is connected (or the team update hasn't been run yet),
// the list in lib/site.ts is used instead.
export async function getTeam(): Promise<Pick<TeamMember, "id" | "name" | "role" | "photo_url">[]> {
  const fallback = fallbackTeam.map((m) => ({ id: m.name, name: m.name, role: m.role, photo_url: m.photo }));
  const supabase = getPublicClient();
  if (!supabase) return fallback;
  const { data, error } = await supabase
    .from("team_members")
    .select("id, name, role, photo_url")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    console.error("Could not load team (showing the built-in list):", error.message);
    return fallback;
  }
  return data;
}
