"use client";

import { useRef, useState, useTransition } from "react";
import { Check, ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { addPhotos, deletePhoto, updatePhoto, type NewPhoto } from "@/app/admin/actions";
import type { Photo } from "@/lib/blog";
import { uploadImage } from "@/lib/upload";
import { EmptyState, Notice, btn, inputClass, labelClass } from "./ui";

type PostOption = { id: string; title: string };

export default function GalleryManager({ photos, posts }: { photos: Photo[]; posts: PostOption[] }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [linkTo, setLinkTo] = useState("");
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [dragging, setDragging] = useState(false);

  async function handleFiles(list: FileList | File[]) {
    const files = Array.from(list).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;
    setMessage(null);
    setProgress({ done: 0, total: files.length });

    const uploaded: NewPhoto[] = [];
    const failed: string[] = [];
    for (const file of files) {
      try {
        const { url, path } = await uploadImage(file, "gallery");
        uploaded.push({ url, path, alt: "", caption: null, post_id: linkTo || null });
      } catch (err) {
        failed.push(`${file.name}: ${err instanceof Error ? err.message : "failed"}`);
      }
      setProgress((p) => (p ? { ...p, done: p.done + 1 } : p));
    }

    try {
      await addPhotos(uploaded);
      setMessage(
        failed.length
          ? { tone: "error", text: `Added ${uploaded.length}, but ${failed.length} failed: ${failed.join("; ")}` }
          : { tone: "success", text: `Added ${uploaded.length} photo${uploaded.length === 1 ? "" : "s"}. Add captions below.` },
      );
    } catch (err) {
      setMessage({ tone: "error", text: err instanceof Error ? err.message : "Could not save the photos." });
    } finally {
      setProgress(null);
    }
  }

  return (
    <>
      {/* Upload area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`mb-8 rounded-3xl border-2 border-dashed p-6 transition-colors md:p-8 ${
          dragging ? "border-brand bg-brand-soft" : "border-line bg-card"
        }`}
      >
        <div className="flex flex-col items-center gap-5 text-center md:flex-row md:text-left">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-soft text-link">
            {progress ? <Loader2 className="animate-spin" size={26} /> : <UploadCloud size={26} />}
          </span>
          <div className="flex-1">
            <p className="font-display text-lg font-bold">
              {progress ? `Uploading ${progress.done + 1 > progress.total ? progress.total : progress.done + 1} of ${progress.total}…` : "Add photos"}
            </p>
            <p className="text-sm text-muted">
              Drag photos here or choose them. Large photos are shrunk automatically.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <select
              value={linkTo}
              onChange={(e) => setLinkTo(e.target.value)}
              className={`${inputClass} sm:w-56`}
              aria-label="Link new photos to a blog post"
            >
              <option value="">Not linked to a post</option>
              {posts.map((p) => (
                <option key={p.id} value={p.id}>
                  Link to: {p.title}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => fileInput.current?.click()} disabled={Boolean(progress)} className={btn.primary}>
              <ImagePlus size={16} /> Choose photos
            </button>
          </div>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {message && <Notice tone={message.tone}>{message.text}</Notice>}

      {photos.length === 0 ? (
        <EmptyState title="No photos yet" body="Upload photos from your projects. They'll show on the Gallery page straight away." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {photos.map((p) => (
            <PhotoCard key={p.id} photo={p} posts={posts} />
          ))}
        </div>
      )}
    </>
  );
}

function PhotoCard({ photo, posts }: { photo: Photo; posts: PostOption[] }) {
  const [caption, setCaption] = useState(photo.caption ?? "");
  const [alt, setAlt] = useState(photo.alt);
  const [postId, setPostId] = useState(photo.post_id ?? "");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const dirty = caption !== (photo.caption ?? "") || alt !== photo.alt || postId !== (photo.post_id ?? "");

  function save() {
    setError(null);
    start(async () => {
      try {
        await updatePhoto(photo.id, { caption: caption.trim() || null, alt: alt.trim(), post_id: postId || null });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not save");
      }
    });
  }

  function remove() {
    if (!confirm("Delete this photo from the website? This can't be undone.")) return;
    start(async () => {
      try {
        await deletePhoto(photo.id);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not delete");
      }
    });
  }

  const id = photo.id.slice(0, 8);
  return (
    <div className={`overflow-hidden rounded-3xl border border-line bg-card ${pending ? "opacity-70" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.url} alt={alt || caption || ""} loading="lazy" className="aspect-[4/3] w-full bg-brand-soft object-cover" />
      <div className="space-y-3 p-4">
        <div>
          <label htmlFor={`cap-${id}`} className={labelClass}>Caption</label>
          <input
            id={`cap-${id}`}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shown under the photo"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`alt-${id}`} className={labelClass}>
            Description <span className="font-normal text-muted">(for screen readers)</span>
          </label>
          <input
            id={`alt-${id}`}
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="e.g. Students building a robot car"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`post-${id}`} className={labelClass}>Blog post</label>
          <select id={`post-${id}`} value={postId} onChange={(e) => setPostId(e.target.value)} className={inputClass}>
            <option value="">Not linked</option>
            {posts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <div className="flex items-center justify-between pt-1">
          <button type="button" onClick={remove} disabled={pending} className={`${btn.danger} -ml-3`}>
            <Trash2 size={15} /> Delete
          </button>
          <button type="button" onClick={save} disabled={pending || !dirty} className={btn.primary}>
            {saved ? (
              <>
                <Check size={15} /> Saved
              </>
            ) : pending ? (
              "Saving…"
            ) : (
              "Save"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
