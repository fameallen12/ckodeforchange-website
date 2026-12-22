"use client";

import { useState, useTransition } from "react";
import { Download, Trash2 } from "lucide-react";
import { deleteSmsAlert } from "@/app/admin/courseActions";
import { btn, formatDateTime } from "./ui";

export type AlertRow = { id: string; phone: string; program: string; created_at: string; programLabel?: string };

export default function SmsAlertsList({ rows: initial }: { rows: AlertRow[] }) {
  const [rows, setRows] = useState(initial);
  const [pending, start] = useTransition();

  function exportCsv() {
    const csv = [["Signed up", "Phone", "Interested in"], ...rows.map((r) => [formatDateTime(r.created_at), r.phone, r.programLabel ?? r.program])]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `ckode-sms-alerts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-muted">
          {rows.length} sign-up{rows.length === 1 ? "" : "s"}
        </p>
        <button type="button" onClick={exportCsv} className={btn.secondary}>
          <Download size={15} /> Export CSV
        </button>
      </div>
      <ul className={`divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card ${pending ? "opacity-60" : ""}`}>
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-3.5">
            <span className="w-40 font-semibold">{r.phone}</span>
            <span className="flex-1 text-muted">{r.programLabel ?? r.program}</span>
            <span className="text-sm text-muted">{formatDateTime(r.created_at)}</span>
            <button
              type="button"
              aria-label={`Remove ${r.phone}`}
              title="Remove"
              onClick={() => {
                if (!confirm(`Remove ${r.phone} from the list?`)) return;
                start(async () => {
                  await deleteSmsAlert(r.id);
                  setRows((prev) => prev.filter((x) => x.id !== r.id));
                });
              }}
              className="grid size-9 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
            >
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
