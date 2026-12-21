"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { youtubeThumb } from "@/lib/youtube";

export type ShowcaseVideo = { id: string; youtube_id: string; title: string };

// Large video player with arrows and a row of thumbnails.
// Videos only start loading when someone presses play, which saves mobile data.
export default function VideoShowcase({ videos }: { videos: ShowcaseVideo[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  if (videos.length === 0) return null;

  const current = videos[index];
  const many = videos.length > 1;
  const go = (i: number) => {
    setIndex((i + videos.length) % videos.length);
    setPlaying(false);
  };

  return (
    <div>
      <div className="relative">
        <div className="relative aspect-video overflow-hidden rounded-[1.5rem] bg-night shadow-2xl shadow-brand/20 md:rounded-[2rem]">
          {playing ? (
            <iframe
              key={current.youtube_id}
              src={`https://www.youtube-nocookie.com/embed/${current.youtube_id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
              title={current.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 size-full"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 size-full text-left"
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
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2 md:mt-5 md:gap-4" role="tablist" aria-label="Choose a video">
          {videos.map((v, i) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              onClick={() => go(i)}
              className={`w-36 shrink-0 overflow-hidden rounded-2xl border-2 bg-card text-left transition md:w-auto md:flex-1 md:basis-0 ${
                i === index ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"
              }`}
              style={{ maxWidth: videos.length < 4 ? undefined : "16rem" }}
            >
              <Thumb id={v.youtube_id} className="aspect-video w-full object-cover" />
              <div className="p-2.5 md:p-3">
                <p className="line-clamp-2 text-xs font-semibold leading-snug md:text-sm">{v.title}</p>
              </div>
            </button>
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
