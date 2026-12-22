"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { slugify } from "@/lib/blog";

export type RoleFields = {
  title: string;
  slug?: string;
  summary: string;
  responsibilities: string;
  requirements: string;
  perks: string;
  commitment: string;
  location: string;
  status: "open" | "closed";
};

function refresh(...slugs: (string | undefined)[]) {
  revalidatePath("/join");
  for (const s of slugs) if (s) revalidatePath(`/join/${s}`);
  revalidatePath("/admin/roles");
}

function clean(f: RoleFields) {
  const title = f.title.trim().slice(0, 120);
  if (!title) throw new Error("Please add a title.");
  const slug = slugify(f.slug?.trim() || title);
  if (!slug) throw new Error("Please use letters or numbers in the title.");
  return {
    title,
    slug,
    summary: f.summary.trim().slice(0, 400),
    responsibilities: f.responsibilities.trim().slice(0, 4000),
    requirements: f.requirements.trim().slice(0, 4000),
    perks: f.perks.trim().slice(0, 4000),
    commitment: f.commitment.trim().slice(0, 200),
    location: f.location.trim().slice(0, 200),
    status: f.status === "closed" ? "closed" : "open",
  } as const;
}

export async function saveRole(id: string | null, fields: RoleFields): Promise<{ error?: string; id?: string }> {
  const { supabase } = await requireAdmin();
  let row;
  try {
    row = clean(fields);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Check the form." };
  }

  if (id) {
    const { data: old } = await supabase.from("roles").select("slug").eq("id", id).maybeSingle();
    const { error } = await supabase.from("roles").update(row).eq("id", id);
    if (error) return { error: error.code === "23505" ? "Another role already has this title." : error.message };
    refresh(old?.slug, row.slug);
    return { id };
  }

  const { data: last } = await supabase.from("roles").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const { data, error } = await supabase
    .from("roles")
    .insert({ ...row, sort_order: (last?.[0]?.sort_order ?? 0) + 1 })
    .select("id")
    .single();
  if (error) return { error: error.code === "23505" ? "Another role already has this title." : error.message };
  refresh(row.slug);
  return { id: data.id };
}

export async function setRoleStatus(id: string, status: "open" | "closed") {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("roles").update({ status }).eq("id", id).select("slug").single();
  if (error) throw new Error(error.message);
  refresh(data.slug);
}

export async function moveRole(id: string, direction: "up" | "down") {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("roles").select("id, sort_order").order("sort_order").order("created_at");
  const list = data ?? [];
  const i = list.findIndex((r) => r.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  // Re-number everything so equal sort_order values can't get stuck
  const order = list.map((r) => r.id);
  [order[i], order[j]] = [order[j], order[i]];
  await Promise.all(order.map((rid, n) => supabase.from("roles").update({ sort_order: n + 1 }).eq("id", rid)));
  refresh();
}

export async function deleteRole(id: string) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("roles").select("slug").eq("id", id).maybeSingle();
  const { error } = await supabase.from("roles").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refresh(data?.slug);
}
