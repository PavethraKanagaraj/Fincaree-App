"use client";

/* ============================================================
   Lead funnel — the six lead states (funnel-states.ts) as stacked
   trapezoids, in order. Each shape is as wide as its state's lead
   count, runs to the width of the state below at its bottom edge,
   and the last comes to a point. A state can hold more leads than
   the one above it, so the outline follows the counts instead of
   tapering smoothly. The count is also printed in each shape.

   Counts and notes come from the same filtered list the board
   shows, so the two agree. Converted and Not Converted are sample
   data and say so. A row jumps to its column. It shows where leads
   are now, not conversion.
   ============================================================ */

import { cn } from "@/lib/utils";
import { FUNNEL_STATES, countIn, isSampleState, stateNote } from "./funnel-states";
import { type PipelineLead } from "./pipeline-data";

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

/** A trapezoid as wide as `top` at its top edge and `bottom` at its bottom edge (both 0–100%), centred. */
const shape = (top: number, bottom: number) =>
  `polygon(${(100 - top) / 2}% 0, ${(100 + top) / 2}% 0, ${(100 + bottom) / 2}% 100%, ${(100 - bottom) / 2}% 100%)`;

export function LeadFunnelCard({ leads, onSelect }: { leads: PipelineLead[]; onSelect: (columnKey: string) => void }) {
  const rows = FUNNEL_STATES.map((state, i) => ({
    state,
    number: i + 1,
    count: countIn(state, leads),
    note: stateNote(state, leads),
    sample: isSampleState(state),
  }));
  const max = Math.max(...rows.map((r) => r.count), 1);
  const width = (n: number) => (n / max) * 100;
  const total = rows.filter((r) => !r.sample).reduce((n, r) => n + r.count, 0);

  return (
    <section aria-label="Lead funnel" className="flex h-full flex-col rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Lead funnel</h2>
        <span className="text-xs font-medium tabular-nums text-[var(--text-secondary)]">{plural(total, "lead")} in the pipeline</span>
      </div>

      <ul className="mt-3 flex flex-1 flex-col gap-1.5">
        {rows.map(({ state, number, count, note, sample }, i) => {
          const next = rows[i + 1];
          /* Each shape narrows to the width of the state below; the last comes to a point. */
          const polygon = shape(width(count), next ? width(next.count) : 0);
          const label = `${state.label}, ${plural(count, "lead")}${note ? `, ${note.text}` : ""}${sample ? " (sample data)" : ""}`;
          const body = (
            <>
              <span className="flex w-[184px] shrink-0 flex-col justify-center">
                <span className="flex min-w-0 items-start gap-1.5">
                  <span aria-hidden="true" className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-xs font-bold leading-none text-white" style={{ backgroundColor: state.accent }}>{number}</span>
                  <span className="line-clamp-2 text-sm font-medium leading-tight text-[var(--text-primary)] group-hover:text-[var(--text-brand-primary)]">{state.label}</span>
                </span>
                {note && <span className={cn("mt-1 truncate pl-[22px] text-xs leading-tight", note.warn ? "font-medium text-[var(--text-status-warning)]" : "text-[var(--text-tertiary)]")}>{note.text}</span>}
              </span>
              <span aria-hidden="true" className="relative flex min-w-0 flex-1 items-center justify-center">
                {count > 0 && <span className="fc-grow absolute inset-0 transition-opacity group-hover:opacity-85" style={{ backgroundColor: state.accent, clipPath: polygon }} />}
                <span className={cn("relative text-lg font-bold tabular-nums", count > 0 ? "text-white" : "text-[var(--text-tertiary)]")}>{count}</span>
              </span>
            </>
          );
          return (
            <li key={state.id} className="min-h-[56px] flex-1">
              <button type="button" onClick={() => onSelect(state.id)} aria-label={`${label}. Go to column`} className="group flex h-full w-full items-stretch gap-2 rounded-[var(--radius-md)] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">
                {body}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
