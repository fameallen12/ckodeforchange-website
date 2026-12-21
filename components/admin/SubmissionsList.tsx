"use client";

import { useState, useTransition } from "react";
import { Archive, ChevronDown, Download, Mail, MessageCircle, RotateCcw, Trash2 } from "lucide-react";
import { deleteSubmission, setSubmissionStatus } from "@/app/admin/actions";
import { EmptyState, btn, formatDateTime } from "./ui";
import { submissionTypes, type SubmissionType } from "./submissionTypes";

export type Submission = {
  id: string;
  type: SubmissionType;
  name: string | null;
  email: string | null;
  phone: string | null;
  data: Record<string, string>;
  status: "new" | "reviewed" | "archived";
  created_at: string;
};

const statusStyle = {
  new: "bg-sun text-night",
  reviewed: "bg-brand-soft text-link-strong",
  archived: "bg-line text-muted",
};

export default function SubmissionsList({
  type,
  items,
  openId,
}: {
  type: SubmissionType;
  items: Submission[];
  openId: string | null;
}) {
  const [open, setOpen] = useState<string | null>(openId);
  const fieldLabels = submissionTypes[type].fields as Record<string, string>;

  function exportCsv() {
    const extraKeys = Array.from(new Set([...Object.keys(fieldLabels), ...items.flatMap((i) => Object.keys(i.data ?? {}))]));
    const header = ["Date", "Status", "Name", "Email", "Phone", ...extraKeys.map((k) => fieldLabels[k] ?? k)];
    const rows = items.map((i) => [
      formatDateTime(i.created_at),
      i.status,
      i.name ?? "",
      i.email ?? "",
      i.phone ?? "",
      ...extraKeys.map((k) => i.data?.[k] ?? ""),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `ckode-${type}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (items.length === 0) {
    return <EmptyState title="Nothing here" body="No submissions match this filter yet." />;
  }

  return (
    <>
      <div className="mb-3 flex items-center justify-between text-sm text-muted">
        <span>
          {items.length} submission{items.length === 1 ? "" : "s"}
        </span>
        <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 font-semibold text-link">
          <Download size={15} /> Export to spreadsheet (CSV)
        </button>
      </div>
      <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card">
        {items.map((s) => (
          <Row
            key={s.id}
            s={s}
            fieldLabels={fieldLabels}
            isOpen={open === s.id}
            onToggle={() => setOpen(open === s.id ? null : s.id)}
          />
        ))}
      </ul>
    </>
  );
}

function Row({
  s,
  fieldLabels,
  isOpen,
  onToggle,
}: {
  s: Submission;
  fieldLabels: Record<string, string>;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const [pending, start] = useTransition();
  const extra = Object.entries(s.data ?? {}).filter(([, v]) => String(v).trim() !== "");
  const preview = s.data?.program || s.data?.areas || s.data?.message || "";
  const whatsapp = s.phone ? s.phone.replace(/[^\d+]/g, "").replace(/^0/, "+233").replace(/^\+/, "") : null;

  const setStatus = (status: Submission["status"]) => start(() => setSubmissionStatus(s.id, status));

  return (
    <li className={pending ? "opacity-60" : ""}>
      <button
        type="button"
        onClick={() => {
          onToggle();
          if (!isOpen && s.status === "new") setStatus("reviewed");
        }}
        aria-expanded={isOpen}
        className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 text-left hover:bg-sand/60"
      >
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold capitalize ${statusStyle[s.status]}`}>{s.status}</span>
        <span className="min-w-0 flex-1">
          <span className={s.status === "new" ? "font-semibold" : ""}>{s.name || s.email || "(no name)"}</span>
          {preview && <span className="ml-2 text-sm text-muted">{String(preview).slice(0, 80)}</span>}
        </span>
        <span className="text-sm text-muted">{formatDateTime(s.created_at)}</span>
        <ChevronDown size={18} className={`text-muted transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="border-t border-line bg-sand/40 px-5 py-5">
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-[180px_1fr]">
            {s.name && <Field label="Name" value={s.name} />}
            {s.email && <Field label="Email" value={s.email} />}
            {s.phone && <Field label="Phone" value={s.phone} />}
            {extra.map(([k, v]) => (
              <Field key={k} label={fieldLabels[k] ?? k.replace(/_/g, " ")} value={String(v)} />
            ))}
            <Field label="Received" value={formatDateTime(s.created_at)} />
          </dl>

          <div className="mt-5 flex flex-wrap gap-2">
            {s.email && (
              <a href={`mailto:${s.email}`} className={btn.secondary}>
                <Mail size={15} /> Email
              </a>
            )}
            {whatsapp && (
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className={btn.secondary}>
                <MessageCircle size={15} /> WhatsApp
              </a>
            )}
            {s.status !== "archived" ? (
              <button type="button" onClick={() => setStatus("archived")} disabled={pending} className={btn.secondary}>
                <Archive size={15} /> Archive
              </button>
            ) : (
              <button type="button" onClick={() => setStatus("reviewed")} disabled={pending} className={btn.secondary}>
                <RotateCcw size={15} /> Restore
              </button>
            )}
            {s.status !== "new" && (
              <button type="button" onClick={() => setStatus("new")} disabled={pending} className={btn.secondary}>
                Mark as new
              </button>
            )}
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (confirm("Delete this submission permanently?")) start(() => deleteSubmission(s.id));
              }}
              className={btn.danger}
            >
              <Trash2 size={15} /> Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-sm font-medium text-muted">{label.charAt(0).toUpperCase() + label.slice(1)}</dt>
      <dd className="whitespace-pre-wrap break-words">
        {/^https?:\/\//.test(value) ? (
          <a href={value} target="_blank" rel="noopener noreferrer" className="text-link underline">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </>
  );
}
