import { marked } from "marked";
import { getPublicClient } from "@/lib/supabase/public";

export type ProjectStatus = "completed" | "ongoing" | "upcoming";

export type Post = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  status: ProjectStatus;
  date: string; // YYYY-MM-DD
  location: string | null;
  cover_url: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type Photo = {
  id: string;
  url: string;
  path: string | null;
  alt: string;
  caption: string | null;
  post_id: string | null;
  created_at: string;
};

// ── Public reads (only published posts are visible to visitors) ─────────

export async function getPublishedPosts(limit?: number): Promise<Post[]> {
  const supabase = getPublicClient();
  if (!supabase) return [];
  let query = supabase.from("posts").select("*").eq("published", true).order("date", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) {
    console.error("Could not load posts:", error.message);
    return [];
  }
  return data as Post[];
}

export async function getPublishedPost(slug: string): Promise<Post | null> {
  const supabase = getPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) console.error("Could not load post:", error.message);
  return (data as Post | null) ?? null;
}

export async function getPhotos(postId?: string): Promise<Photo[]> {
  const supabase = getPublicClient();
  if (!supabase) return [];
  let query = supabase
    .from("photos")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id", { ascending: true }); // tie-breaker: photos uploaded together keep a stable order
  if (postId) query = query.eq("post_id", postId);
  const { data, error } = await query;
  if (error) {
    console.error("Could not load photos:", error.message);
    return [];
  }
  return data as Photo[];
}

// ── Helpers ─────────────────────────────────────────────────────────────

export function renderMarkdown(md: string) {
  return marked.parse(md, { async: false }) as string;
}

export const statusLabel: Record<ProjectStatus, string> = {
  ongoing: "Ongoing",
  upcoming: "Upcoming",
  completed: "Completed",
};

export function formatDate(date: string) {
  const d = new Date(date.slice(0, 10) + "T00:00:00");
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
