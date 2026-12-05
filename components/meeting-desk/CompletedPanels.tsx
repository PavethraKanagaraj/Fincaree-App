"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/fincaree/badge";
import { Button } from "@/components/fincaree/button";
import { Input } from "@/components/fincaree/input";
import { ArrowRight, Search } from "lucide-react";
import {
  ADVISOR_NAME,
  CARRIED_LABEL,
  MEETING_TRANSCRIPTS,
  RESULT_COLORS,
  RESULT_LABELS,
  type DecisionRecord,
  type PlanDecision,
  changedTerms,
  countResults,
  decisionGap,
  setDecisionRecord,
} from "./decisions";
import { NotesChecklist } from "./NotesChecklist";
import { AddPlanForm, DecisionControls } from "./DecisionEditor";

/* ============================================================
   Completed meeting — the Decisions and Transcript tabs.
   Rows are separated by lines, not boxed (no cards in cards).
   ============================================================ */

export function ResultBadge({ plan }: { plan: PlanDecision }) {
  return (
    <Badge color={plan.result ? RESULT_COLORS[plan.result] : "gray"} leadingIcon="dot" size="sm">
      {plan.result ? RESULT_LABELS[plan.result] : CARRIED_LABEL}
    </Badge>
  );
}

/** The notes checklist and what was shared, kept with the meeting. */
function MeetingExtras({ meetingId, record }: { meetingId: string; record: DecisionRecord }) {
  const shared = record.shared ?? [];
  return (
    <>
      <NotesChecklist record={record} onChange={(next) => setDecisionRecord(meetingId, next)} />
      {shared.length > 0 && (
        <section aria-label="Content shared with the client" className="border-b border-[var(--border-tertiary)] px-5 py-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">Content shared with the client</h3>
          <ul className="mt-2 flex flex-col gap-1.5">
            {shared.map((s) => (
              <li key={s.id} className="flex gap-3 text-sm">
                <span className="w-10 shrink-0 pt-0.5 text-xs text-[var(--text-tertiary)]">{s.at}</span>
                <span className="min-w-0 break-words text-[var(--text-secondary)]">{s.title}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function DecisionRow({ plan, meetingId, onOpenAt }: { plan: PlanDecision; meetingId: string; onOpenAt: (segmentId: string) => void }) {
  const segment = MEETING_TRANSCRIPTS[meetingId]?.segments.find((s) => s.id === plan.heard);
  const changed = new Set(changedTerms(plan).map((t) => t.id));
  const gap = decisionGap(plan);

  return (
    <li className="border-b border-[var(--border-tertiary)] px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{plan.title}</h3>
        <ResultBadge plan={plan} />
      </div>

      <dl className="mt-2 flex flex-col gap-1">
        {plan.terms.map((t) => (
          <div key={t.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5 text-xs">
            <dt className="w-32 shrink-0 text-[var(--text-tertiary)]">{t.label}</dt>
            {plan.result === "altered" && changed.has(t.id) ? (
              <dd className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[var(--text-tertiary)]">Proposed {t.value}</span>
                <ArrowRight size={12} aria-hidden="true" className="self-center text-[var(--icon-tertiary)]" />
                <span className="font-semibold text-[var(--text-primary)]">Agreed {plan.agreed[t.id]}</span>
              </dd>
            ) : (
              <dd className="text-[var(--text-secondary)]">{t.value}</dd>
            )}
          </div>
        ))}
      </dl>

      {plan.reason && <p className="mt-2 text-xs text-[var(--text-secondary)]">Why: {plan.reason}</p>}
      {plan.result === "altered" && <p className="mt-1.5 text-xs font-semibold text-[var(--text-status-warning)]">Suitability re-check pending</p>}
      {gap && <p className="mt-1.5 text-xs font-semibold text-[var(--text-status-warning)]">{gap}</p>}
      {segment && (
        <Button variant="link-brand" size="sm" className="mt-2 text-xs" onClick={() => onOpenAt(segment.id)} trailingIcon={<ArrowRight size={12} strokeWidth={2} />}>
          Heard at {segment.at} — open in transcript
        </Button>
      )}
    </li>
  );
}

interface DecisionsPanelProps {
  meetingId: string;
  record: DecisionRecord;
  /** The plans being edited, or null when reading. */
  draft: PlanDecision[] | null;
  onDraftChange: (plans: PlanDecision[]) => void;
  onStartEditing: () => void;
  onOpenAt: (segmentId: string) => void;
}

export function DecisionsPanel({ meetingId, record, draft, onDraftChange, onStartEditing, onOpenAt }: DecisionsPanelProps) {
  if (draft) {
    return (
      <div>
        <p className="border-b border-[var(--border-tertiary)] bg-[var(--bg-secondary)] px-5 py-3 text-xs text-[var(--text-secondary)]">
          Editing after the meeting. Each change is added to the change history.
        </p>
        <ul>
          {draft.map((plan) => (
            <li key={plan.id} className="border-b border-[var(--border-tertiary)] px-5 py-4">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{plan.title}</h3>
              <p className="mt-0.5 mb-3 text-xs text-[var(--text-tertiary)]">{plan.terms.map((t) => `${t.label}: ${t.value}`).join(" · ")}</p>
              <DecisionControls plan={plan} onChange={(next) => onDraftChange(draft.map((p) => (p.id === next.id ? next : p)))} />
            </li>
          ))}
        </ul>
        <div className="px-5 py-4">
          <AddPlanForm onAdd={(plan) => onDraftChange([...draft, plan])} />
        </div>
      </div>
    );
  }

  if (record.plans.length === 0) {
    return (
      <div>
        <MeetingExtras meetingId={meetingId} record={record} />
      <div className="flex flex-col items-center gap-3 px-10 py-16 text-center">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">No decisions were recorded</h3>
        <p className="max-w-md text-sm text-[var(--text-secondary)]">You can add what the client decided. It will be marked as entered after the meeting.</p>
        <Button variant="secondary" size="sm" onClick={onStartEditing}>Add decisions</Button>
      </div>
      </div>
    );
  }

  const counts = countResults(record.plans);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-tertiary)] bg-[var(--bg-secondary)] px-5 py-3">
        <Badge color="success" leadingIcon="dot" size="sm">{counts.accepted} accepted</Badge>
        <Badge color="warning" leadingIcon="dot" size="sm">{counts.altered} altered</Badge>
        <Badge color="error" leadingIcon="dot" size="sm">{counts.rejected} rejected</Badge>
        {counts.undecided > 0 && <Badge color="gray" leadingIcon="dot" size="sm">{counts.undecided} carried over</Badge>}
        <span className="ml-auto text-xs font-semibold text-[var(--text-status-warning)]">Not yet confirmed by client</span>
      </div>
      <ul>
        {record.plans.map((plan) => (
          <DecisionRow key={plan.id} plan={plan} meetingId={meetingId} onOpenAt={onOpenAt} />
        ))}
      </ul>
      <MeetingExtras meetingId={meetingId} record={record} />
      <div className="px-5 py-4 text-xs text-[var(--text-tertiary)]">
        <p>Recorded by {ADVISOR_NAME} · saved {record.savedAt}</p>
        {record.history.length > 0 && (
          <details className="mt-2">
            <summary className="cursor-pointer font-medium text-[var(--text-secondary)]">Change history ({record.history.length})</summary>
            <ul className="mt-2 flex flex-col gap-1">
              {record.history.map((entry, i) => (
                <li key={i}>{entry}</li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}

export function TranscriptPanel({ meetingId, plans, focusId, onViewDecisions }: {
  meetingId: string;
  plans: PlanDecision[];
  /** The passage a decision linked to. */
  focusId: string | null;
  onViewDecisions: () => void;
}) {
  const transcript = MEETING_TRANSCRIPTS[meetingId];
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const segments = useMemo(
    () => transcript?.segments.filter((s) => !q || s.text.toLowerCase().includes(q) || s.speaker.toLowerCase().includes(q)) ?? [],
    [transcript, q]
  );

  useEffect(() => {
    if (focusId) document.getElementById(`meeting-segment-${focusId}`)?.scrollIntoView({ block: "center" });
  }, [focusId]);

  if (!transcript) {
    return (
      <div className="flex flex-col items-center gap-3 px-10 py-16 text-center">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">There is no transcript for this meeting</h3>
        <p className="max-w-md text-sm text-[var(--text-secondary)]">
          {plans.length > 0
            ? "Decisions can't link to what was said. Check them in the Decisions tab and ask the client to confirm them."
            : "Nothing was recorded, so there is no record of what was said."}
        </p>
        <Button variant="secondary" size="sm" onClick={onViewDecisions}>View decisions</Button>
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-10 flex flex-col gap-2 border-b border-[var(--border-tertiary)] bg-[var(--bg-primary)] px-5 py-3">
        <Input
          size="sm"
          aria-label="Search the transcript"
          placeholder="Search the transcript…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leadingIcon={<Search size={14} strokeWidth={1.75} />}
        />
        <p className="text-xs text-[var(--text-tertiary)]">{transcript.consent} · {transcript.recordedOn} · {transcript.length} · Read-only</p>
      </div>
      {segments.length === 0 && <p className="px-5 py-8 text-center text-sm text-[var(--text-tertiary)]">Nothing in the transcript matches “{query}”.</p>}
      <ol>
        {segments.map((s) => {
          const linked = plans.filter((p) => p.heard === s.id);
          return (
            <li
              key={s.id}
              id={`meeting-segment-${s.id}`}
              aria-current={focusId === s.id || undefined}
              className={cn("flex gap-3 px-5 py-3", linked.length > 0 && "bg-[var(--bg-secondary)]", focusId === s.id && "bg-[var(--bg-brand-subtle)] shadow-[inset_3px_0_0_var(--bg-brand-primary)]")}
            >
              <span className="w-12 shrink-0 text-xs font-medium text-[var(--text-tertiary)]">{s.at}</span>
              <div className="min-w-0">
                <p className={cn("text-xs font-semibold", s.speaker === "Client" ? "text-[var(--text-brand-primary)]" : "text-[var(--text-secondary)]")}>{s.speaker}</p>
                <p className="mt-0.5 text-sm text-[var(--text-primary)]">{s.text}</p>
                {linked.map((p) => (
                  <p key={p.id} className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <ResultBadge plan={p} />
                    {p.title}
                  </p>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
