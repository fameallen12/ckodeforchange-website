import { getPublicClient } from "@/lib/supabase/public";

export type Video = {
  id: string;
  youtube_id: string;
  title: string;
  sort_order: number;
  published: boolean;
  created_at: string;
};

// Videos shown in the home page slideshow, in the order set in the dashboard.
export async function getPublishedVideos(): Promise<Video[]> {
  const supabase = getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    console.error("Could not load videos:", error.message);
    return [];
  }
  return data as Video[];
}

export { parseYouTubeId, youtubeThumb } from "./youtube";
