"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef, useState, useTransition } from "react";
import { marked } from "marked";
import { ArrowLeft, ExternalLink, ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { deletePost, savePost, type SaveState } from "@/app/admin/actions";
import { slugify, type Post } from "@/lib/blog";
import { uploadImage } from "@/lib/upload";
import { Notice, btn, inputClass, labelClass } from "./ui";

export default function PostEditor({ post, justCreated = false }: { post: Post | null; justCreated?: boolean }) {
  const [state, action, saving] = useActionState<SaveState, FormData>(savePost, {});
  const [deleting, startDelete] = useTransition();

  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(post));
  const [body, setBody] = useState(post?.body ?? "");
  const [summary, setSummary] = useState(post?.summary ?? "");
  const [status, setStatus] = useState<string>(post?.status ?? "completed");
  const [date, setDate] = useState((post?.date ?? new Date().toISOString()).slice(0, 10));
  const [location, setLocation] = useState(post?.location ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [cover, setCover] = useState(post?.cover_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const preview = useMemo(() => (tab === "preview" ? (marked.parse(body, { async: false }) as string) : ""), [tab, body]);
  const published = post?.published ?? false;

  async function onCoverChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const { url } = await uploadImage(file, "covers");
      setCover(url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={action}>
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <input type="hidden" name="original_slug" value={post?.slug ?? ""} />
      <input type="hidden" name="published" value={String(published)} />
      <input type="hidden" name="cover_url" value={cover} />

      {/* Top bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/posts" className="inline-flex items-center gap-1.5 text-sm font-semibold text-link">
            <ArrowLeft size={15} /> All posts
          </Link>
          <h1 className="mt-2 text-3xl font-bold">{post ? "Edit post" : "New post"}</h1>
          {post && (
            <p className="mt-1 text-sm text-muted">
              {published ? (
                <>
                  <span className="font-semibold text-link-strong">Published</span> ·{" "}
                  <a href={`/blog/${post.slug}`} target="_blank" className="inline-flex items-center gap-1 hover:text-ink">
                    View on website <ExternalLink size={13} />
                  </a>
                </>
              ) : (
                "Draft (not visible on the website)"
              )}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {published ? (
            <>
              <button type="submit" name="intent" value="unpublish" disabled={saving} className={btn.secondary}>
                Unpublish
              </button>
              <button type="submit" name="intent" value="save" disabled={saving} className={btn.primary}>
                {saving ? "Saving…" : "Save changes"}
              </button>
            </>
          ) : (
            <>
              <button type="submit" name="intent" value="save" disabled={saving} className={btn.secondary}>
                {saving ? "Saving…" : "Save draft"}
              </button>
              <button type="submit" name="intent" value="publish" disabled={saving} className={btn.primary}>
                Publish
              </button>
            </>
          )}
        </div>
      </div>

      {justCreated && !state.saved && !state.error && (
        <Notice>
          {published ? "Post created and published." : "Post saved as a draft. Publish it when it's ready."}
        </Notice>
      )}
      {state.saved && <Notice key={state.at}>Saved.</Notice>}
      {state.error && <Notice tone="error">{state.error}</Notice>}

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Main column */}
        <div className="space-y-5">
          <div>
            <label htmlFor="title" className={labelClass}>Title</label>
            <input
              id="title"
              name="title"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugEdited) setSlug(slugify(e.target.value));
              }}
              placeholder="e.g. Coding camp in Kpando"
              className={`${inputClass} text-lg font-semibold`}
            />
          </div>

          <div>
            <label htmlFor="summary" className={labelClass}>
              Summary <span className="font-normal text-muted">(shown on the blog list)</span>
            </label>
            <textarea
              id="summary"
              name="summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One or two sentences about the project."
              className={inputClass}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-end justify-between">
              <span className={labelClass + " mb-0"}>Story</span>
              <div className="flex rounded-full border border-line p-0.5 text-sm">
                {(["write", "preview"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`rounded-full px-3 py-1 font-medium capitalize ${
                      tab === t ? "bg-brand-soft text-link-strong" : "text-muted"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              name="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={20}
              placeholder={"Tell the story of the project…\n\n## A heading\n\nA paragraph with **bold** text and a [link](https://example.com).\n\n- A list item\n- Another item"}
              className={`${inputClass} font-mono text-sm leading-relaxed ${tab === "preview" ? "hidden" : ""}`}
            />
            {tab === "preview" && (
              <div className="min-h-[420px] rounded-xl border border-line bg-card px-6 py-5">
                {body.trim() ? (
                  <div className="post-body" dangerouslySetInnerHTML={{ __html: preview }} />
                ) : (
                  <p className="text-muted">Nothing to preview yet.</p>
                )}
              </div>
            )}
            <p className="mt-2 text-xs text-muted">
              Formatting: <code>## Heading</code> · <code>**bold**</code> · <code>*italic*</code> ·{" "}
              <code>[link text](https://…)</code> · <code>- list item</code> · blank line = new paragraph
            </p>
          </div>
        </div>

        {/* Side column */}
        <aside className="space-y-5">
          <div className="space-y-4 rounded-3xl border border-line bg-card p-5">
            <div>
              <label htmlFor="status" className={labelClass}>Project status</label>
              <select id="status" name="status" value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
                <option value="completed">Completed</option>
                <option value="ongoing">Ongoing</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </div>
            <div>
              <label htmlFor="date" className={labelClass}>Date</label>
              <input
                id="date"
                name="date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
              <p className="mt-1 text-xs text-muted">When it happened, or when it starts if upcoming.</p>
            </div>
            <div>
              <label htmlFor="location" className={labelClass}>
                Location <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="location"
                name="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Kpando, Volta Region"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="slug" className={labelClass}>Web address</label>
              <div className="flex items-center rounded-xl border border-line bg-card focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
                <span className="pl-3.5 text-sm text-muted">/blog/</span>
                <input
                  id="slug"
                  name="slug"
                  value={slug}
                  onChange={(e) => {
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                    setSlugEdited(true);
                  }}
                  className="min-w-0 flex-1 bg-transparent py-2.5 pr-3.5 text-[15px] outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-card p-5">
            <p className={labelClass}>Cover photo</p>
            {cover ? (
              <div className="relative overflow-hidden rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt="Cover" className="aspect-[16/10] w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setCover("")}
                  className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"
                  aria-label="Remove cover photo"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
                className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-sm text-muted hover:border-brand/40 hover:text-ink"
              >
                {uploading ? <Loader2 className="animate-spin" size={22} /> : <ImagePlus size={22} />}
                {uploading ? "Uploading…" : "Choose a photo"}
              </button>
            )}
            {cover && (
              <button type="button" onClick={() => fileInput.current?.click()} className="mt-3 text-sm font-semibold text-link">
                {uploading ? "Uploading…" : "Change photo"}
              </button>
            )}
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={onCoverChosen} />
            {uploadError && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{uploadError}</p>}
          </div>

          {post && (
            <button
              type="button"
              disabled={deleting}
              onClick={() => {
                if (confirm(`Delete “${post.title}”? This can't be undone. Its photos stay in the gallery.`)) {
                  startDelete(() => deletePost(post.id));
                }
              }}
              className={btn.danger}
            >
              <Trash2 size={16} /> {deleting ? "Deleting…" : "Delete post"}
            </button>
          )}
        </aside>
      </div>
    </form>
  );
}
