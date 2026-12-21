"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { slugify, type ProjectStatus } from "@/lib/blog";
import { MEDIA_BUCKET } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { parseYouTubeId } from "@/lib/youtube";

// Refresh the public pages so changes show up immediately.
function refreshSite(slug?: string) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/gallery");
  if (slug) revalidatePath(`/blog/${slug}`);
}

// ── Blog posts ──────────────────────────────────────────────────────────

export type SaveState = { error?: string; saved?: boolean; at?: number };

const STATUSES: ProjectStatus[] = ["completed", "ongoing", "upcoming"];

export async function savePost(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const { supabase } = await requireAdmin();

  const id = String(formData.get("id") ?? "") || null;
  const title = String(formData.get("title") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? "") || title);
  const status = String(formData.get("status") ?? "completed") as ProjectStatus;
  const intent = String(formData.get("intent") ?? "save");

  if (!title) return { error: "Please add a title." };
  if (!slug) return { error: "Please add a web address (slug) using letters or numbers." };
  if (!STATUSES.includes(status)) return { error: "Choose a valid status." };

  const fields = {
    title,
    slug,
    status,
    summary: String(formData.get("summary") ?? "").trim(),
    body: String(formData.get("body") ?? ""),
    date: String(formData.get("date") ?? "") || new Date().toISOString().slice(0, 10),
    location: String(formData.get("location") ?? "").trim() || null,
    cover_url: String(formData.get("cover_url") ?? "").trim() || null,
    published: intent === "publish" ? true : intent === "unpublish" ? false : formData.get("published") === "true",
  };

  const query = id
    ? supabase.from("posts").update(fields).eq("id", id).select("id, slug").single()
    : supabase.from("posts").insert(fields).select("id, slug").single();
  const { data, error } = await query;

  if (error) {
    if (error.code === "23505") return { error: `Another post already uses the address “${slug}”. Change the slug.` };
    return { error: error.message };
  }

  // If the address changed, the old page should disappear too
  const oldSlug = String(formData.get("original_slug") ?? "");
  if (oldSlug && oldSlug !== data.slug) revalidatePath(`/blog/${oldSlug}`);
  refreshSite(data.slug);
  revalidatePath("/admin", "layout");

  if (!id) redirect(`/admin/posts/${data.id}?created=1`);
  return { saved: true, at: Date.now() };
}

export async function deletePost(id: string) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("posts").select("slug").eq("id", id).maybeSingle();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshSite(data?.slug);
  revalidatePath("/admin", "layout");
  redirect("/admin/posts?deleted=1");
}

export async function setPostPublished(id: string, published: boolean) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("posts").update({ published }).eq("id", id).select("slug").single();
  if (error) throw new Error(error.message);
  refreshSite(data.slug);
  revalidatePath("/admin", "layout");
}

// ── Gallery photos ──────────────────────────────────────────────────────

export type NewPhoto = { url: string; path: string; alt: string; caption: string | null; post_id: string | null };

export async function addPhotos(photos: NewPhoto[]) {
  const { supabase } = await requireAdmin();
  if (photos.length === 0) return;
  const { error } = await supabase.from("photos").insert(photos);
  if (error) throw new Error(error.message);
  refreshSite();
  revalidatePath("/admin", "layout");
}

export async function updatePhoto(id: string, fields: { alt: string; caption: string | null; post_id: string | null }) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("photos").update(fields).eq("id", id);
  if (error) throw new Error(error.message);
  refreshSite();
  revalidatePath("/admin", "layout");
}

export async function deletePhoto(id: string) {
  const { supabase } = await requireAdmin();
  const { data: photo } = await supabase.from("photos").select("path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("photos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  // Also remove the image file from storage
  if (photo?.path) await supabase.storage.from(MEDIA_BUCKET).remove([photo.path]);
  refreshSite();
  revalidatePath("/admin", "layout");
}

// ── Form submissions ────────────────────────────────────────────────────

export async function setSubmissionStatus(id: string, status: "new" | "reviewed" | "archived") {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("submissions").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin", "layout");
}

export async function deleteSubmission(id: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("submissions").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin", "layout");
}

// ── Sign out ────────────────────────────────────────────────────────────

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ── Home page videos ────────────────────────────────────────────────────

export type VideoState = { error?: string; added?: number };

export async function addVideo(_prev: VideoState, formData: FormData): Promise<VideoState> {
  const { supabase } = await requireAdmin();
  const youtubeId = parseYouTubeId(String(formData.get("url") ?? ""));
  const title = String(formData.get("title") ?? "").trim();
  if (!youtubeId) return { error: "That doesn't look like a YouTube link. Copy it from the Share button on YouTube." };
  if (!title) return { error: "Please add a title." };

  // New videos go to the end of the slideshow
  const { data: last } = await supabase
    .from("videos")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase
    .from("videos")
    .insert({ youtube_id: youtubeId, title, sort_order: (last?.sort_order ?? -1) + 1 });
  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/admin", "layout");
  return { added: Date.now() };
}

export async function updateVideo(id: string, fields: { title?: string; published?: boolean }) {
  const { supabase } = await requireAdmin();
  if (fields.title !== undefined && !fields.title.trim()) throw new Error("Title can't be empty");
  const { error } = await supabase.from("videos").update(fields).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}

export async function moveVideo(id: string, direction: "up" | "down") {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("videos")
    .select("id, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  const list = data ?? [];
  const i = list.findIndex((v) => v.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  // Renumber everything so the order is always clean (0, 1, 2…)
  await Promise.all(
    list.map((v, index) =>
      v.sort_order === index ? null : supabase.from("videos").update({ sort_order: index }).eq("id", v.id),
    ),
  );
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}

export async function deleteVideo(id: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("videos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}

// ── Team members ────────────────────────────────────────────────────────

export type TeamFields = { name: string; role: string; photo_url: string | null; photo_path: string | null };

function refreshTeam() {
  revalidatePath("/about");
  revalidatePath("/admin", "layout");
}

export async function addTeamMember(fields: TeamFields) {
  const { supabase } = await requireAdmin();
  if (!fields.name.trim()) throw new Error("Please add a name.");
  const { data: last } = await supabase
    .from("team_members")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase.from("team_members").insert({
    ...fields,
    name: fields.name.trim(),
    role: fields.role.trim(),
    sort_order: (last?.sort_order ?? -1) + 1,
  });
  if (error) throw new Error(error.message);
  refreshTeam();
}

export async function updateTeamMember(id: string, fields: Partial<TeamFields> & { published?: boolean }) {
  const { supabase } = await requireAdmin();
  if (fields.name !== undefined && !fields.name.trim()) throw new Error("Name can't be empty.");

  // When the photo is replaced, remove the old uploaded file from storage
  let oldPath: string | null = null;
  if (fields.photo_url !== undefined) {
    const { data } = await supabase.from("team_members").select("photo_path").eq("id", id).maybeSingle();
    oldPath = data?.photo_path ?? null;
  }
  const { error } = await supabase.from("team_members").update(fields).eq("id", id);
  if (error) throw new Error(error.message);
  if (oldPath && oldPath !== fields.photo_path) await supabase.storage.from(MEDIA_BUCKET).remove([oldPath]);
  refreshTeam();
}

export async function moveTeamMember(id: string, direction: "up" | "down") {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("team_members")
    .select("id, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  const list = data ?? [];
  const i = list.findIndex((m) => m.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  await Promise.all(
    list.map((m, index) =>
      m.sort_order === index ? null : supabase.from("team_members").update({ sort_order: index }).eq("id", m.id),
    ),
  );
  refreshTeam();
}

export async function deleteTeamMember(id: string) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("team_members").select("photo_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("team_members").delete().eq("id", id);
  if (error) throw new Error(error.message);
  if (data?.photo_path) await supabase.storage.from(MEDIA_BUCKET).remove([data.photo_path]);
  refreshTeam();
}
