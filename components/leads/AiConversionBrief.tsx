"use client";

/* ============================================================
   AiConversionBrief: Finny on the Leads board

   Why leads hesitate, and what to do about it. Finny reads what the
   advisor wrote after each discovery call (meeting notes, conversion
   notes, keywords), finds the worries that come up again and again,
   and checks the content library against them. Worries the library
   answers become suggestions to send; worries it cannot answer
   become content for the advisor to create. Both are handled in
   the ContentReviewSheet.

   It deliberately does not rank follow-ups by silence: the cards on
   the board already carry that.
   ============================================================ */

import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { AIHeader, FinnyReasoning } from "@/components/finny/ai-pattern";
import { Button } from "@/components/fincaree/button";
import { Tag } from "@/components/fincaree/tag";
import { cn } from "@/lib/utils";
import { ContentReviewSheet } from "./ContentReviewSheet";
import { PIPELINE_LEADS, PipelineLead } from "./pipeline-data";
import { SENTIMENT_CONSIDERED, contentGaps, readLeads, sendQueue, type Tone } from "./finny-conversion-data";
import type { LeadContent } from "./lead-content";

/** How many worries the card lists. The rest are in the sheet. */
const SHOWN = 4;

const TONE: Record<Tone, { label: string; bar: string }> = {
  positive: { label: "Positive", bar: "bg-[var(--color-success-600)]" },
  mixed: { label: "Mixed", bar: "bg-[var(--bg-status-warning-solid)]" },
  hesitant: { label: "Hesitant", bar: "bg-[var(--bg-status-error-solid)]" },
};

interface AiConversionBriefProps {
  onOpenLead?: (lead: PipelineLead) => void;
  /** Every lead on the board now, so the read follows accepts, moves and notes. */
  leads?: PipelineLead[];
  /** Records content as shared with a lead. */
  onSendContent?: (lead: PipelineLead, content: LeadContent, channel: "whatsapp" | "email", message: string) => void;
}

export function AiConversionBrief({ onOpenLead, leads = PIPELINE_LEADS, onSendContent }: AiConversionBriefProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"send" | "create">("send");
  const read = readLeads(leads);
  const queue = sendQueue(leads);
  const gaps = contentGaps(leads);
  const { total, counts, themes } = read;

  function openSheet(to: "send" | "create") {
    setTab(to);
    setOpen(true);
  }

  if (total === 0) {
    return (
      <section aria-label="Finny lead sentiment" className="flex h-full flex-col gap-3 rounded-[var(--radius-xl)] border border-[var(--border-brand-secondary)] bg-[var(--bg-primary)] p-4">
        <AIHeader context="Lead Sentiment" />
        <p className="py-6 text-center text-sm text-[var(--text-secondary)]">No leads have notes after a discovery call yet, so there is nothing to read.</p>
      </section>
    );
  }

  const top = themes[0];

  return (
    <>
      <section aria-label="Finny lead sentiment" className="flex h-full flex-col gap-3 rounded-[var(--radius-xl)] border border-[var(--border-brand-secondary)] bg-[var(--bg-primary)] p-4">
        <AIHeader context="Lead Sentiment" />

        {/* The pattern: what holds leads back most. Plain type, no box: the card is already the container. */}
        <div role="status">
          <p className="text-base font-semibold leading-snug text-[var(--text-primary)]">
            {top ? `${top.theme.short} holds the most leads back` : `${total} leads sound positive`}
          </p>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            {top ? `${top.leads.length} of ${total} leads, across your notes and keywords` : "Nothing in your notes points to a worry"}
          </p>
        </div>

        {/* The split. Text carries the meaning; colour only backs it up. */}
        <div>
          <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={`Sentiment of ${total} leads: ${counts.positive} positive, ${counts.mixed} mixed, ${counts.hesitant} hesitant`}>
            {(Object.keys(TONE) as Tone[]).filter((t) => counts[t] > 0).map((t) => (
              <span key={t} className={TONE[t].bar} style={{ width: `${(counts[t] / total) * 100}%` }} />
            ))}
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {(Object.keys(TONE) as Tone[]).map((t) => (
              <li key={t} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <span aria-hidden="true" className={cn("size-2 rounded-full", TONE[t].bar)} />
                {TONE[t].label} <span className="font-semibold tabular-nums text-[var(--text-primary)]">{counts[t]}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* The worries, and whether the library already answers each. */}
        <div className="flex-1">
          <div className="mb-1 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[var(--text-tertiary)]">Why leads hesitate</p>
            <FinnyReasoning considered={SENTIMENT_CONSIDERED} />
          </div>
          <ul className="divide-y divide-[var(--border-brand-tint)]">
            {themes.slice(0, SHOWN).map((t) => (
              <li key={t.theme.id} className="flex items-center gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{t.theme.short}</p>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--bg-tertiary)]" aria-hidden="true">
                    <div className="h-full rounded-full bg-[var(--icon-tertiary)]" style={{ width: `${(t.leads.length / themes[0].leads.length) * 100}%` }} />
                  </div>
                </div>
                <span className="w-14 shrink-0 text-right text-xs tabular-nums text-[var(--text-secondary)]">{t.leads.length} {t.leads.length === 1 ? "lead" : "leads"}</span>
                <span className="flex w-[104px] shrink-0 justify-end"><Tag color={t.covered ? "success" : "warning"} size="sm">{t.covered ? "Have content" : "Create new"}</Tag></span>
              </li>
            ))}
          </ul>
        </div>

        {/* What to do about it, all in one place. */}
        <div className="flex flex-col gap-2 border-t border-[var(--border-brand-tint)] pt-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button variant="primary" size="md" leadingIcon={<Sparkles size={14} strokeWidth={2} />} onClick={() => openSheet("send")} disabled={queue.length === 0 && gaps.length === 0}>
              Review content for {queue.length} {queue.length === 1 ? "lead" : "leads"}
            </Button>
            {gaps.length > 0 && (
              <button type="button" onClick={() => openSheet("create")} className="flex items-center gap-1 rounded-[var(--radius-sm)] text-xs font-semibold text-[var(--text-brand-primary)] cursor-pointer hover:underline focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">
                {gaps.length} {gaps.length === 1 ? "piece" : "pieces"} to create <ArrowRight size={12} strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="text-xs text-[var(--text-tertiary)]">Finny reads your meeting notes, conversion notes and keywords. You accept, edit, change or reject each suggestion. Nothing is sent without you.</p>
        </div>
      </section>

      <ContentReviewSheet
        open={open}
        onOpenChange={setOpen}
        tab={tab}
        onTabChange={setTab}
        leads={leads}
        queue={queue}
        gaps={gaps}
        onSend={(lead, content, channel, message) => onSendContent?.(lead, content, channel, message)}
        onOpenLead={(lead) => { setOpen(false); onOpenLead?.(lead); }}
      />
    </>
  );
}
