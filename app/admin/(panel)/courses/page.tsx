import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdmin } from "@/lib/admin";
import {
  courseStatusLabel,
  dateRange,
  dayMonth,
  isAcceptingApplications,
  programTitle,
  type ApplicationStatus,
  type Course,
} from "@/lib/courses";
import { EmptyState, Notice, PageTitle, btn } from "@/components/admin/ui";
import { courseStatusStyle, sunButton } from "@/components/admin/courseStyles";

export const metadata: Metadata = { title: "Courses" };

const FILTERS = ["all", "open", "coming_soon", "draft", "closed", "completed"] as const;

export default async function CoursesAdmin({ searchParams }: PageProps<"/admin/courses">) {
  const { supabase } = await getAdmin();
  if (!supabase) return null;
  const sp = await searchParams;
  const filter = (FILTERS.includes(sp.status as (typeof FILTERS)[number]) ? sp.status : "all") as (typeof FILTERS)[number];

  const [{ data, error }, { data: apps }] = await Promise.all([
    supabase.from("courses").select("*").order("start_date", { ascending: false, nullsFirst: true }),
    supabase.from("applications").select("course_id, status"),
  ]);

  if (error) {
    return (
      <>
        <PageTitle title="Courses" />
        <Notice tone="error">
          The courses tables aren&apos;t set up yet. In Supabase, open the SQL Editor and run the file{" "}
          <code>supabase/04_courses.sql</code>, then refresh this page.
        </Notice>
      </>
    );
  }

  const courses = (data ?? []) as Course[];
  const counts = new Map<string, Record<ApplicationStatus, number>>();
  for (const a of (apps ?? []) as { course_id: string; status: ApplicationStatus }[]) {
    const c = counts.get(a.course_id) ?? { pending: 0, accepted: 0, waitlisted: 0, declined: 0 };
    c[a.status]++;
    counts.set(a.course_id, c);
  }
  const totalPending = [...counts.values()].reduce((n, c) => n + c.pending, 0);
  const shown = filter === "all" ? courses : courses.filter((c) => c.status === filter);

  return (
    <>
      <PageTitle
        title="Courses"
        description="Post a course or workshop, collect applications, and choose your learners."
        actions={
          <Link href="/admin/courses/new" className={btn.primary}>
            <Plus size={16} /> New course
          </Link>
        }
      />
      {sp.deleted && <Notice>Course deleted.</Notice>}

      {courses.length > 0 && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <Stat label="Open now" value={courses.filter(isAcceptingApplications).length} />
          <Stat label="Applications to review" value={totalPending} highlight={totalPending > 0} />
          <Stat
            label="Accepted learners (all courses)"
            value={[...counts.values()].reduce((n, c) => n + c.accepted, 0)}
          />
        </div>
      )}

      {courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          body="Create your first course or workshop. It stays a draft until you open it for applications."
          action={
            <Link href="/admin/courses/new" className={btn.primary}>
              <Plus size={16} /> New course
            </Link>
          }
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const n = f === "all" ? courses.length : courses.filter((c) => c.status === f).length;
              return (
                <Link
                  key={f}
                  href={`/admin/courses?status=${f}`}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${
                    f === filter ? "bg-ink text-sand" : "border border-line bg-card text-muted hover:text-ink"
                  }`}
                >
                  {f === "all" ? "All" : courseStatusLabel[f]} · {n}
                </Link>
              );
            })}
          </div>

          <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card">
            {shown.map((c) => {
              const n = counts.get(c.id) ?? { pending: 0, accepted: 0, waitlisted: 0, declined: 0 };
              const total = n.pending + n.accepted + n.waitlisted + n.declined;
              const closedEarly = c.status === "open" && !isAcceptingApplications(c);
              return (
                <li key={c.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
                  <div className="min-w-0 flex-1 basis-64">
                    <Link href={`/admin/courses/${c.id}`} className="font-semibold hover:text-link">
                      {c.title}
                    </Link>
                    <p className="mt-0.5 text-sm text-muted">
                      {[
                        programTitle(c.program),
                        c.mode === "online" ? "Online" : c.town,
                        dateRange(c.start_date, c.end_date),
                        c.deadline && `closes ${dayMonth(c.deadline)}`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <span className="w-32">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${courseStatusStyle[c.status]}`}>
                      {closedEarly ? "Deadline passed" : courseStatusLabel[c.status]}
                    </span>
                  </span>
                  <div className="w-44 text-sm">
                    {c.status === "draft" || c.status === "coming_soon" ? (
                      <span className="text-muted">—</span>
                    ) : (
                      <>
                        <p>
                          <strong>{total}</strong> applied · <strong>{n.accepted}</strong>
                          {c.capacity ? `/${c.capacity}` : ""} accepted
                        </p>
                        {c.capacity ? (
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand">
                            <div
                              className="h-full rounded-full bg-brand"
                              style={{ width: `${Math.min(100, (n.accepted / c.capacity) * 100)}%` }}
                            />
                          </div>
                        ) : null}
                      </>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {total > 0 && (
                      <Link
                        href={`/admin/courses/${c.id}/applicants`}
                        className={n.pending > 0 ? sunButton : btn.secondary}
                      >
                        {n.pending > 0 ? `Review ${n.pending}` : "Applicants"}
                      </Link>
                    )}
                    <Link href={`/admin/courses/${c.id}`} className={btn.secondary}>
                      Edit
                    </Link>
                  </div>
                </li>
              );
            })}
            {shown.length === 0 && <li className="px-5 py-10 text-center text-muted">No courses here.</li>}
          </ul>
        </>
      )}
    </>
  );
}

function Stat({ label, value, highlight = false }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-card px-5 py-4">
      <p className="text-sm text-muted">{label}</p>
      <p className={`mt-1 font-display text-3xl font-bold ${highlight ? "text-sun-ink" : ""}`}>{value}</p>
    </div>
  );
}
