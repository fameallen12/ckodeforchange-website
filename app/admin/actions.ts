"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { slugify, type ProjectStatus } from "@/lib/blog";
import { MEDIA_BUCKET } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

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
