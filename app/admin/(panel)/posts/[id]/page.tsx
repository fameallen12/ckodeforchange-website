import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/admin";
import type { Post } from "@/lib/blog";
import PostEditor from "@/components/admin/PostEditor";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPost({ params, searchParams }: PageProps<"/admin/posts/[id]">) {
  const { id } = await params;
  const { created } = await searchParams;
  const { supabase } = await getAdmin();
  if (!supabase) return null;

  // Not a valid id → 404 instead of a database error
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  return <PostEditor post={data as Post} justCreated={Boolean(created)} />;
}
