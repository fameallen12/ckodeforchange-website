import type { Metadata } from "next";
import Link from "next/link";
import { getAdmin } from "@/lib/admin";
import { PageTitle } from "@/components/admin/ui";
import SubmissionsList, { type Submission } from "@/components/admin/SubmissionsList";
import { submissionTypes, type SubmissionType } from "@/components/admin/submissionTypes";

export const metadata: Metadata = { title: "Submissions" };

const STATUSES = ["new", "reviewed", "archived", "all"] as const;
type StatusFilter = (typeof STATUSES)[number];

export default async function SubmissionsAdmin({ searchParams }: PageProps<"/admin/submissions">) {
  const { supabase } = await getAdmin();
  if (!supabase) return null;

  const sp = await searchParams;
  const type = (Object.keys(submissionTypes).includes(String(sp.type)) ? sp.type : "registration") as SubmissionType;
  const status = (STATUSES.includes(sp.status as StatusFilter) ? sp.status : "all") as StatusFilter;
  const open = typeof sp.open === "string" ? sp.open : null;

  let query = supabase
    .from("submissions")
    .select("*")
    .eq("type", type)
    .order("created_at", { ascending: false })
    .limit(500);
  if (status !== "all") query = query.eq("status", status);

  // New-item counts for each tab
  const [{ data }, ...counts] = await Promise.all([
    query,
    ...Object.keys(submissionTypes).map((t) =>
      supabase.from("submissions").select("id", { count: "exact", head: true }).eq("type", t).eq("status", "new"),
    ),
  ]);
  const newCounts = Object.fromEntries(Object.keys(submissionTypes).map((t, i) => [t, counts[i].count ?? 0]));

  const href = (next: Partial<{ type: string; status: string }>) =>
    `/admin/submissions?type=${next.type ?? type}&status=${next.status ?? status}`;

  return (
    <>
      <PageTitle title="Submissions" description="Everything sent through the forms on the website." />

      {/* Type tabs */}
      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
        {(Object.keys(submissionTypes) as SubmissionType[]).map((t) => (
          <Link
            key={t}
            href={href({ type: t })}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-[15px] font-medium ${
              t === type ? "border-brand text-link-strong" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {submissionTypes[t].label}
            {newCounts[t] > 0 && (
              <span className="rounded-full bg-sun px-2 py-0.5 text-xs font-bold text-night">{newCounts[t]}</span>
            )}
          </Link>
        ))}
      </div>

      {/* Status filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <Link
            key={s}
            href={href({ status: s })}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium capitalize ${
              s === status ? "bg-ink text-sand" : "bg-card text-muted hover:text-ink"
            }`}
          >
            {s}
          </Link>
        ))}
      </div>

      <SubmissionsList key={`${type}-${status}`} type={type} items={(data ?? []) as Submission[]} openId={open} />
    </>
  );
}
