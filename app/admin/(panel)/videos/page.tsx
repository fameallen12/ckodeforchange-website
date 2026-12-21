import type { Metadata } from "next";
import { getAdmin } from "@/lib/admin";
import type { Video } from "@/lib/videos";
import { PageTitle } from "@/components/admin/ui";
import VideoManager from "@/components/admin/VideoManager";

export const metadata: Metadata = { title: "Videos" };

export default async function VideosAdmin() {
  const { supabase } = await getAdmin();
  if (!supabase) return null;

  const { data } = await supabase
    .from("videos")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <>
      <PageTitle
        title="Videos"
        description="These appear in the video player near the top of the home page, in this order. Visitors can switch between them with the arrows or thumbnails and press play to watch."
      />
      <VideoManager videos={(data ?? []) as Video[]} />
    </>
  );
}
