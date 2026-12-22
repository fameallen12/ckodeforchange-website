import Link from "next/link";
import { ArrowRight, FileText, GraduationCap, Images, Inbox, Plus } from "lucide-react";
import { getAdmin } from "@/lib/admin";
import { PageTitle, btn, formatDateTime } from "@/components/admin/ui";
import { submissionTypes } from "@/components/admin/submissionTypes";

export default async function Overview() {
  const { supabase } = await getAdmin();
  if (!supabase) return null;

  const head = { count: "exact", head: true } as const;
  const [pub, draft, pics, fresh, recent, toReview, openCourses] = await Promise.all([
    supabase.from("posts").select("id", head).eq("published", true),
    supabase.from("posts").select("id", head).eq("published", false),
    supabase.from("photos").select("id", head),
    supabase.from("submissions").select("id", head).eq("status", "new"),
    supabase
      .from("submissions")
      .select("id, type, name, email, status, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("applications").select("id", head).eq("status", "pending"),
    supabase.from("courses").select("id", head).eq("status", "open"),
  ]);
  const [pendingApps, openCount] = [toReview.count ?? 0, openCourses.count ?? 0];
  const [published, drafts, photos, newSubs] = [pub.count ?? 0, draft.count ?? 0, pics.count ?? 0, fresh.count ?? 0];

  const cards = [
    {
      label: "Applications to review",
      value: pendingApps,
      sub: `${openCount} course${openCount === 1 ? "" : "s"} open`,
      href: "/admin/courses",
      icon: GraduationCap,
    },
    { label: "Published posts", value: published, sub: `${drafts} draft${drafts === 1 ? "" : "s"}`, href: "/admin/posts", icon: FileText },
    { label: "Gallery photos", value: photos, sub: "on the website", href: "/admin/gallery", icon: Images },
    { label: "New submissions", value: newSubs, sub: "waiting for review", href: "/admin/submissions?status=new", icon: Inbox },
  ];

  return (
    <>
      <PageTitle
        title="Overview"
        description="Manage courses, the blog, the gallery and form submissions."
        actions={
          <>
            <Link href="/admin/courses/new" className={btn.primary}>
              <Plus size={16} /> New course
            </Link>
            <Link href="/admin/posts/new" className={btn.secondary}>
              <Plus size={16} /> New post
            </Link>
            <Link href="/admin/gallery" className={btn.secondary}>
              <Images size={16} /> Add photos
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, sub, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-3xl border border-line bg-card p-6 transition hover:border-brand/30 hover:shadow-lg hover:shadow-brand/5"
          >
            <div className="flex items-center justify-between text-muted">
              <span className="text-sm font-medium">{label}</span>
              <Icon size={18} />
            </div>
            <p className="mt-3 font-display text-4xl font-bold">{value}</p>
            <p className="mt-1 text-sm text-muted">{sub}</p>
          </Link>
        ))}
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Latest submissions</h2>
          <Link href="/admin/submissions" className="inline-flex items-center gap-1 text-sm font-semibold text-link">
            See all <ArrowRight size={15} />
          </Link>
        </div>
        {recent.data && recent.data.length > 0 ? (
          <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card">
            {recent.data.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/admin/submissions?type=${s.type}&open=${s.id}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 hover:bg-sand/60"
                >
                  <span className="w-36 shrink-0 text-sm font-semibold text-link">
                    {submissionTypes[s.type as keyof typeof submissionTypes]?.label ?? s.type}
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {s.name || s.email || "(no name)"}
                    {s.name && s.email && <span className="text-muted"> · {s.email}</span>}
                  </span>
                  {s.status === "new" && (
                    <span className="rounded-full bg-sun px-2 py-0.5 text-xs font-bold text-night">New</span>
                  )}
                  <span className="text-sm text-muted">{formatDateTime(s.created_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-3xl border border-dashed border-line px-6 py-10 text-center text-muted">
            No submissions yet. They&apos;ll appear here when people use the forms on the website.
          </p>
        )}
      </section>
    </>
  );
}
