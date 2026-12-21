"use client";

import { useTransition } from "react";
import { setPostPublished } from "@/app/admin/actions";

// Switch that publishes or hides a post straight from the list.
export default function PublishToggle({ id, published }: { id: string; published: boolean }) {
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={published}
      disabled={pending}
      onClick={() => start(() => setPostPublished(id, !published))}
      className="group inline-flex items-center gap-2 text-sm disabled:opacity-60"
      title={published ? "Visible on the website. Click to hide." : "Draft. Click to publish."}
    >
      <span
        className={`relative h-6 w-10 rounded-full transition-colors ${published ? "bg-brand" : "bg-line"}`}
      >
        <span
          className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${
            published ? "left-[18px]" : "left-0.5"
          }`}
        />
      </span>
      <span className={published ? "font-medium text-link-strong" : "text-muted"}>
        {pending ? "…" : published ? "Published" : "Draft"}
      </span>
    </button>
  );
}
