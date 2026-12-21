"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Check, ExternalLink, Plus, Trash2 } from "lucide-react";
import { addVideo, deleteVideo, moveVideo, updateVideo, type VideoState } from "@/app/admin/actions";
import { parseYouTubeId, youtubeThumb } from "@/lib/youtube";
import type { Video } from "@/lib/videos";
import { EmptyState, Notice, btn, inputClass, labelClass } from "./ui";

export default function VideoManager({ videos }: { videos: Video[] }) {
  const [state, action, adding] = useActionState<VideoState, FormData>(addVideo, {});
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const previewId = parseYouTubeId(url);

  // Clear the form after a successful add
  useEffect(() => {
    if (state.added) {
      setUrl("");
      setTitle("");
    }
  }, [state.added]);

  return (
    <>
      <form ref={formRef} action={action} className="mb-8 rounded-3xl border border-line bg-card p-6">
        <p className="font-display text-lg font-bold">Add a video</p>
        <p className="mt-1 text-sm text-muted">
          Upload the video to YouTube first (it can be <em>Unlisted</em>), then paste its link here.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <div>
            <label htmlFor="v-url" className={labelClass}>YouTube link</label>
            <input
              id="v-url"
              name="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtu.be/…"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="v-title" className={labelClass}>Title</label>
            <input
              id="v-title"
              name="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Internet Safety at the Ashanti School for the Deaf"
              className={inputClass}
            />
          </div>
          <button type="submit" disabled={adding} className={btn.primary}>
            <Plus size={16} /> {adding ? "Adding…" : "Add video"}
          </button>
        </div>
        {url && (
          <p className={`mt-3 text-sm ${previewId ? "text-link-strong" : "text-red-600 dark:text-red-400"}`}>
            {previewId ? `✓ Video found (${previewId})` : "That doesn't look like a YouTube link yet."}
          </p>
        )}
      </form>

      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.added && <Notice key={state.added}>Video added to the slideshow.</Notice>}

      {videos.length === 0 ? (
        <EmptyState
          title="No videos yet"
          body="Until you add one, the home page shows a photo where the video player would be."
        />
      ) : (
        <ol className="space-y-3">
          {videos.map((v, i) => (
            <VideoRow key={v.id} video={v} index={i} total={videos.length} />
          ))}
        </ol>
      )}
    </>
  );
}

function VideoRow({ video, index, total }: { video: Video; index: number; total: number }) {
  const [title, setTitle] = useState(video.title);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<void>) =>
    start(async () => {
      setError(null);
      try {
        await fn();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong");
      }
    });

  return (
    <li
      className={`flex flex-col gap-4 rounded-3xl border border-line bg-card p-4 sm:flex-row sm:items-center ${
        pending ? "opacity-60" : ""
      } ${video.published ? "" : "border-dashed"}`}
    >
      <div className="flex items-center gap-3">
        <span className="w-6 text-center font-display font-bold text-muted">{index + 1}</span>
        <a
          href={`https://www.youtube.com/watch?v=${video.youtube_id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="relative block w-40 shrink-0 overflow-hidden rounded-xl bg-night"
          title="Open on YouTube"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={youtubeThumb(video.youtube_id)}
            alt=""
            className={`aspect-video w-full object-cover ${video.published ? "" : "opacity-40 grayscale"}`}
          />
          <ExternalLink size={14} className="absolute right-2 top-2 text-white drop-shadow" />
        </a>
      </div>

      <div className="min-w-0 flex-1">
        <label htmlFor={`vt-${video.id}`} className="sr-only">Title</label>
        <div className="flex gap-2">
          <input
            id={`vt-${video.id}`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
          {title !== video.title && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                run(async () => {
                  await updateVideo(video.id, { title: title.trim() });
                  setSaved(true);
                  setTimeout(() => setSaved(false), 2000);
                })
              }
              className={btn.primary}
            >
              Save
            </button>
          )}
          {saved && (
            <span className="inline-flex items-center gap-1 text-sm text-link-strong">
              <Check size={15} /> Saved
            </span>
          )}
        </div>
        <p className="mt-1.5 text-sm text-muted">
          {video.published ? "Showing on the home page" : "Hidden from the home page"}
        </p>
        {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
      </div>

      <div className="flex items-center gap-1 self-end sm:self-auto">
        <IconButton label="Move up" disabled={pending || index === 0} onClick={() => run(() => moveVideo(video.id, "up"))}>
          <ArrowUp size={17} />
        </IconButton>
        <IconButton
          label="Move down"
          disabled={pending || index === total - 1}
          onClick={() => run(() => moveVideo(video.id, "down"))}
        >
          <ArrowDown size={17} />
        </IconButton>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => updateVideo(video.id, { published: !video.published }))}
          className={`${btn.secondary} ml-1`}
        >
          {video.published ? "Hide" : "Show"}
        </button>
        <IconButton
          label="Delete"
          disabled={pending}
          danger
          onClick={() => {
            if (confirm(`Remove “${video.title}” from the slideshow? (It stays on YouTube.)`)) {
              run(() => deleteVideo(video.id));
            }
          }}
        >
          <Trash2 size={17} />
        </IconButton>
      </div>
    </li>
  );
}

function IconButton({
  label,
  children,
  danger = false,
  ...props
}: { label: string; danger?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-10 place-items-center rounded-full transition-colors disabled:opacity-30 ${
        danger
          ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          : "text-muted hover:bg-brand-soft hover:text-ink"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}
