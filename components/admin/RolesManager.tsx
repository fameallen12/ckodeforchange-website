"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Inbox, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteRole, moveRole, saveRole, setRoleStatus, type RoleFields } from "@/app/admin/roleActions";
import type { Role } from "@/lib/roles";
import { EmptyState, Notice, btn, inputClass, labelClass } from "./ui";

const EMPTY: RoleFields = {
  title: "",
  summary: "",
  responsibilities: "",
  requirements: "",
  perks:
    "A certificate and a recommendation letter from the founders\nA real title for your CV and LinkedIn, and a profile on our website\nFree access to our courses and any training partners give us\nFirst consideration when paid roles open up",
  commitment: "",
  location: "",
  status: "open",
};

export default function RolesManager({ roles, applicationCounts }: { roles: Role[]; applicationCounts: Record<string, number> }) {
  const [editing, setEditing] = useState<string | "new" | null>(roles.length === 0 ? "new" : null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<void>, ok: string) =>
    start(async () => {
      try {
        await fn();
        setMessage({ tone: "success", text: ok });
      } catch (e) {
        setMessage({ tone: "error", text: e instanceof Error ? e.message : "Something went wrong" });
      }
    });

  return (
    <>
      {message && (
        <Notice key={message.text} tone={message.tone}>
          {message.text}
        </Notice>
      )}

      {editing === "new" ? (
        <RoleForm
          initial={EMPTY}
          onCancel={roles.length ? () => setEditing(null) : undefined}
          onSaved={(title) => {
            setEditing(null);
            setMessage({ tone: "success", text: `“${title}” added and open for applications.` });
          }}
        />
      ) : (
        <button type="button" onClick={() => setEditing("new")} className={`${btn.primary} mb-6`}>
          <Plus size={16} /> New role
        </button>
      )}

      {roles.length === 0 && editing !== "new" ? (
        <EmptyState title="No roles yet" body="Add a volunteer role to show it on the Join the team page." />
      ) : (
        <ul className={`space-y-3 ${pending ? "opacity-60" : ""}`}>
          {roles.map((r, i) =>
            editing === r.id ? (
              <li key={r.id}>
                <RoleForm
                  id={r.id}
                  initial={r}
                  onCancel={() => setEditing(null)}
                  onSaved={(title) => {
                    setEditing(null);
                    setMessage({ tone: "success", text: `“${title}” saved.` });
                  }}
                />
              </li>
            ) : (
              <li key={r.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-3xl border border-line bg-card px-5 py-4">
                <div className="flex flex-col">
                  <button type="button" aria-label={`Move ${r.title} up`} disabled={i === 0 || pending} onClick={() => run(() => moveRole(r.id, "up"), "Order updated.")} className="grid size-7 place-items-center rounded-lg text-muted hover:bg-sand disabled:opacity-30">
                    <ArrowUp size={15} />
                  </button>
                  <button type="button" aria-label={`Move ${r.title} down`} disabled={i === roles.length - 1 || pending} onClick={() => run(() => moveRole(r.id, "down"), "Order updated.")} className="grid size-7 place-items-center rounded-lg text-muted hover:bg-sand disabled:opacity-30">
                    <ArrowDown size={15} />
                  </button>
                </div>
                <div className="min-w-0 flex-1 basis-60">
                  <p className="font-semibold">{r.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{[r.commitment, r.location].filter(Boolean).join(" · ") || r.summary}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${r.status === "open" ? "bg-brand text-white" : "bg-sand text-muted"}`}>
                  {r.status === "open" ? "Open" : "Closed"}
                </span>
                <Link
                  href="/admin/submissions?type=volunteer&status=all"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-link"
                  title="Applications arrive in Submissions"
                >
                  <Inbox size={15} /> {applicationCounts[r.title] ?? 0} applied
                </Link>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      run(
                        () => setRoleStatus(r.id, r.status === "open" ? "closed" : "open"),
                        r.status === "open" ? `“${r.title}” closed and hidden from the website.` : `“${r.title}” is open again.`,
                      )
                    }
                    className={btn.secondary}
                  >
                    {r.status === "open" ? "Close" : "Reopen"}
                  </button>
                  <button type="button" onClick={() => setEditing(r.id)} className={btn.secondary}>
                    <Pencil size={14} /> Edit
                  </button>
                  {r.status === "open" && (
                    <a href={`/join/${r.slug}`} target="_blank" className={btn.secondary} aria-label={`View ${r.title} on the website`}>
                      <ExternalLink size={14} />
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={pending}
                    aria-label={`Delete ${r.title}`}
                    onClick={() => {
                      if (confirm(`Delete the role “${r.title}”? Applications already received stay in Submissions.`)) {
                        run(() => deleteRole(r.id), `“${r.title}” deleted.`);
                      }
                    }}
                    className="grid size-10 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </>
  );
}

function RoleForm({
  id,
  initial,
  onCancel,
  onSaved,
}: {
  id?: string;
  initial: RoleFields;
  onCancel?: () => void;
  onSaved: (title: string) => void;
}) {
  const [f, setF] = useState<RoleFields>({
    title: initial.title,
    summary: initial.summary,
    responsibilities: initial.responsibilities,
    requirements: initial.requirements,
    perks: initial.perks,
    commitment: initial.commitment,
    location: initial.location,
    status: initial.status,
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, start] = useTransition();
  const set = (k: keyof RoleFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));
  const p = id ?? "new";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const r = await saveRole(id ?? null, f);
          if (r.error) setError(r.error);
          else onSaved(f.title.trim());
        });
      }}
      className="mb-6 space-y-4 rounded-3xl border border-brand/30 bg-card p-6"
    >
      <p className="font-display text-lg font-bold">{id ? `Edit “${initial.title}”` : "New role"}</p>
      {error && <Notice tone="error">{error}</Notice>}
      <div>
        <label htmlFor={`${p}-title`} className={labelClass}>Title</label>
        <input id={`${p}-title`} required value={f.title} onChange={set("title")} placeholder="e.g. Course Coordinator" className={inputClass} />
      </div>
      <div>
        <label htmlFor={`${p}-summary`} className={labelClass}>Short summary <span className="font-normal text-muted">(one or two sentences)</span></label>
        <textarea id={`${p}-summary`} rows={2} value={f.summary} onChange={set("summary")} className={inputClass} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${p}-commitment`} className={labelClass}>Time commitment</label>
          <input id={`${p}-commitment`} value={f.commitment} onChange={set("commitment")} placeholder="e.g. 3–5 hours a week · 6-month term" className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${p}-location`} className={labelClass}>Where</label>
          <input id={`${p}-location`} value={f.location} onChange={set("location")} placeholder="e.g. Remote, or Kumasi" className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor={`${p}-resp`} className={labelClass}>What they&apos;ll do <span className="font-normal text-muted">(one per line)</span></label>
        <textarea id={`${p}-resp`} rows={5} value={f.responsibilities} onChange={set("responsibilities")} className={inputClass} />
      </div>
      <div>
        <label htmlFor={`${p}-req`} className={labelClass}>Good fit if <span className="font-normal text-muted">(one per line)</span></label>
        <textarea id={`${p}-req`} rows={4} value={f.requirements} onChange={set("requirements")} className={inputClass} />
      </div>
      <div>
        <label htmlFor={`${p}-perks`} className={labelClass}>What they get <span className="font-normal text-muted">(one per line)</span></label>
        <textarea id={`${p}-perks`} rows={4} value={f.perks} onChange={set("perks")} className={inputClass} />
      </div>
      <label className="flex items-center gap-3 text-[15px]">
        <input
          type="checkbox"
          checked={f.status === "open"}
          onChange={(e) => setF((x) => ({ ...x, status: e.target.checked ? "open" : "closed" }))}
          className="size-4 accent-[#087095]"
        />
        Open for applications (shown on the website)
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={saving} className={btn.primary}>
          {saving ? "Saving…" : id ? "Save role" : "Add role"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={btn.secondary}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
