import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { getAdmin } from "@/lib/admin";
import { formatDate, statusLabel, type Post } from "@/lib/blog";
import { EmptyState, Notice, PageTitle, btn } from "@/components/admin/ui";
import PublishToggle from "@/components/admin/PublishToggle";

export const metadata: Metadata = { title: "Blog posts" };

export default async function PostsAdmin({ searchParams }: PageProps<"/admin/posts">) {
  const { supabase } = await getAdmin();
  if (!supabase) return null;
  const { deleted } = await searchParams;

  const { data } = await supabase.from("posts").select("*").order("date", { ascending: false });
  const posts = (data ?? []) as Post[];

  return (
    <>
      <PageTitle
        title="Blog posts"
        description="Stories about projects you've done, are running, or are planning."
        actions={
          <Link href="/admin/posts/new" className={btn.primary}>
            <Plus size={16} /> New post
          </Link>
        }
      />
      {deleted && <Notice>Post deleted.</Notice>}

      {posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          body="Write your first post about a project. It stays a draft until you publish it."
          action={
            <Link href="/admin/posts/new" className={btn.primary}>
              <Plus size={16} /> Write a post
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-card">
          <table className="w-full text-left text-[15px]">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Title</th>
                <th className="hidden px-3 py-3 font-semibold md:table-cell">Project</th>
                <th className="hidden px-3 py-3 font-semibold sm:table-cell">Date</th>
                <th className="px-3 py-3 font-semibold">On website</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {posts.map((p) => (
                <tr key={p.id} className="hover:bg-sand/50">
                  <td className="px-5 py-4">
                    <Link href={`/admin/posts/${p.id}`} className="font-semibold hover:text-link">
                      {p.title}
                    </Link>
                    <p className="text-sm text-muted">/blog/{p.slug}</p>
                  </td>
                  <td className="hidden px-3 py-4 text-muted md:table-cell">{statusLabel[p.status]}</td>
                  <td className="hidden whitespace-nowrap px-3 py-4 text-muted sm:table-cell">{formatDate(p.date)}</td>
                  <td className="px-3 py-4">
                    <PublishToggle id={p.id} published={p.published} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      {p.published && (
                        <a
                          href={`/blog/${p.slug}`}
                          target="_blank"
                          className="grid size-9 place-items-center rounded-full text-muted hover:bg-brand-soft hover:text-ink"
                          title="View on website"
                        >
                          <ExternalLink size={16} />
                        </a>
                      )}
                      <Link
                        href={`/admin/posts/${p.id}`}
                        className="grid size-9 place-items-center rounded-full text-muted hover:bg-brand-soft hover:text-ink"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
