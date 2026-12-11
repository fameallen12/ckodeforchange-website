import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { formatDate, statusLabel, type Post, type ProjectStatus } from "@/lib/blog";

const statusStyle: Record<ProjectStatus, string> = {
  ongoing: "bg-brand text-white",
  upcoming: "bg-sun text-night",
  completed: "bg-brand-soft text-link-strong",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[status]}`}>
      {status === "ongoing" && <span className="size-1.5 animate-pulse rounded-full bg-white" />}
      {statusLabel[status]}
    </span>
  );
}

export function DraftBadge() {
  return (
    <span className="rounded-full border border-dashed border-muted px-3 py-1 text-xs font-semibold text-muted">
      Draft · only visible locally
    </span>
  );
}

export function PostMeta({ post }: { post: Post }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays size={15} />
        {post.status === "upcoming" ? "Starts " : ""}
        {formatDate(post.date)}
      </span>
      {post.location && (
        <span className="inline-flex items-center gap-1.5">
          <MapPin size={15} />
          {post.location}
        </span>
      )}
    </div>
  );
}

export function PostCard({ post }: { post: Post }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-card transition hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/5"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-brand-soft">
        {post.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.cover}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid size-full place-items-center font-display text-5xl font-bold text-link/30">CKODE</div>
        )}
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <StatusBadge status={post.status} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        {post.draft && (
          <div className="mb-3">
            <DraftBadge />
          </div>
        )}
        <h3 className="text-xl font-bold leading-snug">{post.title}</h3>
        <div className="mt-2">
          <PostMeta post={post} />
        </div>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{post.summary}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-link">
          Read more <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
