// Accepts any usual YouTube link (or a bare 11-character id) and returns the video id.
//   https://youtu.be/UIS29--VeD8
//   https://www.youtube.com/watch?v=UIS29--VeD8&t=10s
//   https://www.youtube.com/shorts/UIS29--VeD8
//   https://www.youtube.com/embed/UIS29--VeD8
//   https://www.youtube.com/live/UIS29--VeD8
export function parseYouTubeId(input: string): string | null {
  const text = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(text)) return text;
  try {
    const url = new URL(text.startsWith("http") ? text : `https://${text}`);
    const host = url.hostname.replace(/^www\.|^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = url.pathname.split("/")[1] ?? null;
    else if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
      id = url.searchParams.get("v");
      if (!id) {
        const m = url.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?#]+)/);
        id = m?.[1] ?? null;
      }
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export const youtubeThumb = (id: string, quality: "maxresdefault" | "hqdefault" = "hqdefault") =>
  `https://i.ytimg.com/vi/${id}/${quality}.jpg`;
