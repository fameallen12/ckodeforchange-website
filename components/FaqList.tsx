import { Plus } from "lucide-react";
import { faqs } from "@/lib/site";

export default function FaqList() {
  return (
    <div className="divide-y divide-line rounded-3xl border border-line bg-card">
      {faqs.map((f, i) => (
        <details key={f.q} className="group px-6 md:px-8" open={i === 0}>
          <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-left font-display text-lg font-semibold">
            {f.q}
            <Plus size={22} className="faq-icon shrink-0 text-link transition-transform" />
          </summary>
          <p className="-mt-1 pb-6 leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
