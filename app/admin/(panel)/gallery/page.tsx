import type { Metadata } from "next";
import { getAdmin } from "@/lib/admin";
import type { Photo } from "@/lib/blog";
import { PageTitle } from "@/components/admin/ui";
import GalleryManager from "@/components/admin/GalleryManager";

export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryAdmin() {
  const { supabase } = await getAdmin();
  if (!supabase) return null;

  const [{ data: photos }, { data: posts }] = await Promise.all([
    supabase.from("photos").select("*").order("created_at", { ascending: false }).order("id", { ascending: true }),
    supabase.from("posts").select("id, title").order("date", { ascending: false }),
  ]);

  return (
    <>
      <PageTitle
        title="Gallery"
        description="Photos appear on the Gallery page. Link a photo to a blog post to also show it at the bottom of that post."
      />
      <GalleryManager photos={(photos ?? []) as Photo[]} posts={posts ?? []} />
    </>
  );
}
