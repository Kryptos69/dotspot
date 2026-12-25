"use client";
import { useState } from "react";
import { Flag } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, Select } from "./ui";
import type { Report } from "@/lib/types";

const TYPES: { value: Report["type"]; label: string }[] = [
  { value: "expired", label: "Expired listing" },
  { value: "incorrect", label: "Incorrect details" },
  { value: "broken_link", label: "Broken link" },
  { value: "suspicious", label: "Suspicious opportunity" },
  { value: "duplicate", label: "Duplicate listing" },
  { value: "other", label: "Other" },
];

export function ReportForm({ slug, title }: { slug: string; title: string }) {
  const { addReport, pushNotification } = useStore();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<Report["type"]>("expired");
  const [detail, setDetail] = useState("");
  const [done, setDone] = useState(false);

  if (done) return <p className="rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-700 dark:bg-neutral-500/10 dark:text-neutral-300" role="status">Thanks — your report was sent to the moderation queue.</p>;
  if (!open) return (
    <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-red-600 dark:text-neutral-400">
      <Flag size={14} /> Report an issue
    </button>
  );
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); const report: Report = { id: `r_${Date.now()}`, opportunitySlug: slug, opportunityTitle: title, type, detail: detail.trim() || TYPES.find(t => t.value === type)?.label || type, status: "open", createdAt: new Date().toISOString() }; addReport(report); fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(report) }).catch(() => {}); pushNotification({ title: "Report submitted", body: `Thanks for flagging “${title}”.`, kind: "system" }); setDone(true); }}
      className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <p className="text-sm font-semibold text-ink dark:text-white">Report this listing</p>
      <Select value={type} onChange={(e) => setType(e.target.value as Report["type"])} aria-label="Report type">
        {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
      </Select>
      <textarea value={detail} onChange={(e) => setDetail(e.target.value)} rows={3} placeholder="What should moderators check? (optional)" aria-label="Report details"
        className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 dark:border-neutral-700 dark:bg-neutral-900" />
      <div className="flex gap-2">
        <Button type="submit">Submit report</Button>
        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </form>
  );
}
