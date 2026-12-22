"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { youtubeThumb } from "@/lib/youtube";

export type ShowcaseVideo = { id: string; youtube_id: string; title: string };

// How long a video sits idle (not started, paused or finished) before moving to the next one.
const IDLE_MS = 3000;

// Minimal typing for the parts of the YouTube IFrame API used here.
type YTPlayer = { destroy: () => void };
type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      host?: string;
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: { onStateChange?: (e: { data: number }) => void };
    },
  ) => YTPlayer;
};
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

// Loads YouTube's player script once, the first time someone presses play.
let ytReady: Promise<YTNamespace> | null = null;
function loadYouTube(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!ytReady) {
    ytReady = new Promise((resolve) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        resolve(window.YT!);
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      document.head.appendChild(s);
    });
  }
  return ytReady;
}

// Large video player with arrows and dots. It moves on to the next video by itself
// after 3 seconds when nobody is watching: before play is pressed, or 3 seconds after
// a video is paused or finishes. Videos only load when someone presses play, which saves mobile data.
export default function VideoShowcase({ videos }: { videos: ShowcaseVideo[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false); // the player is showing (play was pressed)
  const [watching, setWatching] = useState(false); // the video is actually playing or buffering
  const holder = useRef<HTMLDivElement>(null);
  const many = videos.length > 1;

  const go = useCallback(
    (i: number) => {
      setIndex((i + videos.length) % videos.length);
      setPlaying(false);
      setWatching(false);
    },
    [videos.length],
  );

  // Auto-advance: whenever the current video isn't being watched, move on after 3 seconds.
  useEffect(() => {
    if (!many || watching) return;
    const timer = setTimeout(() => go(index + 1), IDLE_MS);
    return () => clearTimeout(timer);
  }, [many, watching, index, go]);

  // Create the YouTube player when play is pressed, and listen for play / pause / end.
  useEffect(() => {
    if (!playing || !holder.current) return;
    let player: YTPlayer | null = null;
    let cancelled = false;
    const el = document.createElement("div");
    holder.current.appendChild(el);
    setWatching(true); // hold the timer while the player loads
    loadYouTube().then((YT) => {
      if (cancelled) return;
      player = new YT.Player(el, {
        host: "https://www.youtube-nocookie.com",
        videoId: videos[index].youtube_id,
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1 },
        events: {
          onStateChange: ({ data }) => {
            // 1 playing, 3 buffering → watching. 2 paused, 0 ended → idle (timer starts).
            if (data === 1 || data === 3) setWatching(true);
            else if (data === 2 || data === 0) setWatching(false);
          },
        },
      });
    });
    return () => {
      cancelled = true;
      player?.destroy();
      el.remove();
    };
  }, [playing, index, videos]);

  if (videos.length === 0) return null;
  const current = videos[index];

  return (
    <div>
      <div className="relative">
        <div className="relative aspect-video overflow-hidden rounded-[1.5rem] bg-night shadow-2xl shadow-brand/20 md:rounded-[2rem]">
          {playing ? (
            <div
              ref={holder}
              className="absolute inset-0 [&>div]:size-full [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:size-full"
            />
          ) : (
            <button
              key={current.id}
              type="button"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 size-full animate-[showcase-in_0.6s_ease-out] text-left"
              aria-label={`Play video: ${current.title}`}
            >
              <Thumb id={current.youtube_id} large className="absolute inset-0 size-full object-cover opacity-85" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-brand shadow-xl transition-transform group-hover:scale-110 md:size-24">
                <Play className="ml-1 size-7 md:size-9" fill="currentColor" />
              </span>
              <span className="absolute inset-x-0 bottom-0 hidden p-8 text-white md:block">
                {many && (
                  <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-sun">
                    Video {index + 1} of {videos.length}
                  </span>
                )}
                <span className="mt-1 block font-display text-3xl font-bold leading-snug">{current.title}</span>
              </span>
            </button>
          )}
        </div>

        {/* On phones the title sits under the video so it doesn't cover the play button */}
        <div className="mt-3 md:hidden">
          {many && (
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-link">
              Video {index + 1} of {videos.length}
            </p>
          )}
          <p className="mt-0.5 font-display text-lg font-bold leading-snug">{current.title}</p>
        </div>

        {many && (
          <>
            <ArrowButton side="left" onClick={() => go(index - 1)} />
            <ArrowButton side="right" onClick={() => go(index + 1)} />
          </>
        )}
      </div>

      {many && (
        <div className="mt-4 flex justify-center gap-2 md:mt-5" aria-label="Choose a video">
          {videos.map((v, i) => (
            <button
              key={v.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Video ${i + 1}: ${v.title}`}
              aria-current={i === index}
              className={`h-2.5 rounded-full transition-all ${
                i === index ? "w-8 bg-brand" : "w-2.5 bg-muted/40 hover:bg-muted"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// YouTube thumbnail; falls back to the smaller size if a high-resolution one doesn't exist
function Thumb({ id, large = false, className }: { id: string; large?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={youtubeThumb(id, large ? "maxresdefault" : "hqdefault")}
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.src.includes("hqdefault")) img.src = youtubeThumb(id, "hqdefault");
      }}
      alt=""
      loading={large ? "eager" : "lazy"}
      className={className}
    />
  );
}

function ArrowButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous video" : "Next video"}
      className={`absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-card text-ink shadow-lg transition hover:scale-105 md:grid ${
        side === "left" ? "-left-5" : "-right-5"
      }`}
    >
      <Icon />
    </button>
  );
}
