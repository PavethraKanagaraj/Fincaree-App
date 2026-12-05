"use client";

/* ============================================================
   Finny Suggestions: a board of what to create, edit or send, and to
   which leads or clients, with a Later column for what you park for now.
   No charts: results live in Performance Analytics. Suggestions come from fixed rules (suggestions.ts).
   Sending to leads opens the same review sheet as the Leads page.
   ============================================================ */

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/fincaree/button";
import { Tag } from "@/components/fincaree/tag";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Clock, FilePlus2, Send, SquarePen, Sparkles, Undo2, Users } from "lucide-react";
import { type ContentItem } from "@/components/client-suggestions/content-data";
import { PIPELINE_LEADS } from "@/components/leads/pipeline-data";
import { contentGaps, sendQueue } from "@/components/leads/finny-conversion-data";
import { ContentReviewSheet } from "@/components/leads/ContentReviewSheet";
import { type Suggestion, type SuggestionAction, buildSuggestions } from "./suggestions";

type Column = SuggestionAction | "later";

const COLUMNS: { id: Column; label: string; note: string; icon: React.ReactNode }[] = [
  { id: "send", label: "Send", note: "Ready to go out", icon: <Send size={16} strokeWidth={1.75} /> },
  { id: "create", label: "Create", note: "New content to make", icon: <FilePlus2 size={16} strokeWidth={1.75} /> },
  { id: "edit", label: "Edit", note: "Content to fix first", icon: <SquarePen size={16} strokeWidth={1.75} /> },
  { id: "later", label: "Later", note: "Parked for now", icon: <Clock size={16} strokeWidth={1.75} /> },
];

const ACTION = {
  create: { label: "Create", color: "brand", icon: <FilePlus2 size={16} strokeWidth={1.75} />, tile: "bg-[var(--bg-brand-subtle)] text-[var(--icon-brand-primary)]" },
  edit: { label: "Edit", color: "warning", icon: <SquarePen size={16} strokeWidth={1.75} />, tile: "bg-[var(--bg-status-warning-subtle)] text-[var(--icon-status-warning)]" },
  send: { label: "Send", color: "success", icon: <Send size={16} strokeWidth={1.75} />, tile: "bg-[var(--bg-status-success-subtle)] text-[var(--icon-status-success)]" },
} as const;

function Audience({ s }: { s: Suggestion }) {
  const { audience } = s;
  const text = (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]">
      <Users size={14} strokeWidth={1.75} className="text-[var(--icon-tertiary)]" aria-hidden="true" />
      {audience.label}
    </span>
  );
  if (audience.names.length === 0) return text;
  const shown = audience.names.slice(0, 12);
  return (
    <Popover>
      <PopoverTrigger render={<button type="button" className="inline-flex items-center gap-2 rounded-[var(--radius-md)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]" aria-label={`View the list: ${audience.label}`} />}>
        {text}
        <span className="text-xs font-semibold text-[var(--text-brand-primary)] underline underline-offset-2">View list</span>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" className="w-64">
        <p className="text-xs font-semibold text-[var(--text-secondary)]">{audience.label}</p>
        <ul className="mt-2 flex flex-col gap-1 text-sm text-[var(--text-primary)]">
          {shown.map((n) => <li key={n}>{n}</li>)}
        </ul>
        {audience.names.length > shown.length && <p className="mt-2 text-xs text-[var(--text-tertiary)]">and {audience.names.length - shown.length} more</p>}
      </PopoverContent>
    </Popover>
  );
}

export function IdeasPanel({ items, onPublish }: { items: ContentItem[]; onPublish: (id: string) => void }) {
  const router = useRouter();
  const [later, setLater] = useState<string[]>([]);
  const [sheet, setSheet] = useState(false);
  const [tab, setTab] = useState<"send" | "create">("send");
  const all = useMemo(() => buildSuggestions(items), [items]);
  const inColumn = (c: Column) => all.filter((s) => (c === "later" ? later.includes(s.id) : s.action === c && !later.includes(s.id)));
  const toggleLater = (id: string) => setLater((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));

  return (
    <div className="space-y-5">
      <p className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        <Sparkles size={16} strokeWidth={1.75} className="text-[var(--icon-brand-primary)]" aria-hidden="true" />
        Finny reads your lead notes, client goals and library, then suggests what to create, edit or send.
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const cards = inColumn(col.id);
          return (
            <section key={col.id} aria-label={col.label} className="flex flex-col rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-secondary)]">
              <header className="flex items-center gap-2.5 px-4 pt-4 pb-3">
                <span aria-hidden="true" className="text-[var(--icon-secondary)]">{col.icon}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">{col.label}</h2>
                  <p className="text-xs text-[var(--text-tertiary)]">{col.note}</p>
                </div>
                <span className="rounded-full bg-[var(--bg-primary)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--text-secondary)]">{cards.length}</span>
              </header>
              <ul className="flex flex-col gap-3 px-3 pb-3">
                {cards.map((s) => {
                  const a = ACTION[s.action];
                  const parked = later.includes(s.id);
                  return (
                    <li key={s.id} className="flex flex-col gap-2 rounded-[var(--radius-lg)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-3.5">
                      <div className="flex items-center gap-2">
                        <Tag color={a.color} size="sm">{a.label}</Tag>
                        {parked && <Tag color="grey" size="sm">Later</Tag>}
                      </div>
                      <h3 className="text-sm font-semibold leading-snug text-[var(--text-primary)]">{s.title}</h3>
                      <Audience s={s} />
                      <p className="text-sm text-[var(--text-secondary)]">{s.why}</p>
                      <p className="text-xs text-[var(--text-tertiary)]">{s.basis}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        {parked ? (
                          <Button variant="tertiary" size="sm" leadingIcon={<Undo2 size={13} strokeWidth={1.75} />} onClick={() => toggleLater(s.id)}>Move back</Button>
                        ) : (
                          <>
                            {s.cta.kind === "link" ? (
                              <Link href={s.cta.href} aria-label={`${s.cta.label}: ${s.title}`} className={buttonVariants({ variant: s.action === "send" ? "primary" : "secondary", size: "sm" })}>
                                <span className="fc-btn-content inline-flex items-center justify-center gap-[inherit]"><span className="fc-btn-label">{s.cta.label}</span></span>
                              </Link>
                            ) : s.cta.kind === "schedule" ? (
                              <Button variant="secondary" size="sm" aria-label={`${s.cta.label}: ${s.title}`} onClick={() => onPublish(s.cta.kind === "schedule" ? s.cta.itemId : "")}>{s.cta.label}</Button>
                            ) : (
                              <Button variant="primary" size="sm" aria-label={`${s.cta.label}: ${s.title}`} onClick={() => { setTab("send"); setSheet(true); }}>{s.cta.label}</Button>
                            )}
                            <Button variant="tertiary" size="sm" aria-label={`Not now: ${s.title}`} onClick={() => toggleLater(s.id)}>Not now</Button>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
                {cards.length === 0 && <li className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-secondary)] px-4 py-8 text-center text-sm text-[var(--text-tertiary)]">{col.id === "later" ? "Nothing parked." : "Nothing to do here."}</li>}
              </ul>
            </section>
          );
        })}
      </div>

      <ContentReviewSheet
        open={sheet}
        onOpenChange={setSheet}
        tab={tab}
        onTabChange={setTab}
        leads={PIPELINE_LEADS}
        queue={sendQueue(PIPELINE_LEADS)}
        gaps={contentGaps(PIPELINE_LEADS)}
        onSend={() => {}}
        onOpenLead={() => router.push("/leads")}
      />
    </div>
  );
}
