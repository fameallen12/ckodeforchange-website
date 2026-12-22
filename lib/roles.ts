import { getPublicClient } from "@/lib/supabase/public";

export type Role = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  responsibilities: string;
  requirements: string;
  perks: string;
  commitment: string;
  location: string;
  status: "open" | "closed";
  sort_order: number;
  created_at: string;
  updated_at: string;
};

// One item per line; leading "-", "*" or "•" are ignored
export function lines(text: string) {
  return text
    .split("\n")
    .map((l) => l.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean);
}

export async function getOpenRoles(): Promise<Role[]> {
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("roles")
    .select("*")
    .eq("status", "open")
    .order("sort_order")
    .order("created_at");
  if (error) {
    console.error("Could not load roles:", error.message);
    return [];
  }
  return (data ?? []) as Role[];
}

export async function getOpenRole(slug: string): Promise<Role | null> {
  const supabase = getPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("roles").select("*").eq("slug", slug).eq("status", "open").maybeSingle();
  if (error) console.error("Could not load role:", error.message);
  return (data as Role | null) ?? null;
}
