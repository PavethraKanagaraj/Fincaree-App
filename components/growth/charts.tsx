/* ============================================================
   Small chart pieces for Growth.
   Horizontal bars: one measure, one hue, every bar labelled with
   its value, so nothing depends on colour or on hovering. Bars
   start at zero. Highlighting greys the others; a bar keeps its
   place and meaning when the filter changes.
   ============================================================ */

import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/fincaree/tooltip";

/** Change against the period before: arrow, sign and number, so it never depends on colour alone. */
export function Delta({ now, before, className }: { now: number; before: number; className?: string }) {
  if (!before) return null;
  const pct = ((now - before) / before) * 100;
  const flat = Math.abs(pct) < 0.5;
  const up = pct > 0;
  const Icon = flat ? Minus : up ? ArrowUp : ArrowDown;
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums", flat ? "text-[var(--text-tertiary)]" : up ? "text-[var(--text-status-success)]" : "text-[var(--text-status-error)]", className)}>
      <Icon size={12} strokeWidth={2.25} aria-hidden="true" />
      <span className="sr-only">{flat ? "No change" : up ? "Up" : "Down"}</span>
      {flat ? "0%" : `${Math.abs(pct).toFixed(1)}%`}
    </span>
  );
}

export interface BarDatum {
  id: string;
  label: string;
  /** Quieter line under the label. */
  sub?: string;
  value: number;
  /** The value as shown. */
  display: string;
  /** The full story, on hover or keyboard focus. */
  tip: string;
  /** Set false to grey this bar while another is the subject. */
  emphasis?: boolean;
  /** Bar colour. Defaults to the chart series colour. */
  color?: string;
  /** Small mark shown before the label, e.g. a channel logo. */
  icon?: React.ReactNode;
  /** Change against the period before, shown under the value. */
  delta?: { now: number; before: number };
}

export function BarList({ label, data, labelWidth = "w-32", average }: { label: string; data: BarDatum[]; labelWidth?: string; /** A dashed line on every bar at the average. */ average?: number }) {
  const max = Math.max(...data.map((d) => d.value), 0);
  return (
    <ul aria-label={label} className="flex flex-col gap-1">
      {data.map((d) => (
        <li key={d.id}>
          <Tooltip>
            <TooltipTrigger
              render={
                <button type="button" aria-label={d.tip} className="group flex w-full items-center gap-3 rounded-[var(--radius-md)] py-1.5 text-left focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">
                  <span className={cn("flex shrink-0 items-center gap-2", labelWidth)}>
                    {d.icon}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-[var(--text-primary)]">{d.label}</span>
                      {d.sub && <span className="block truncate text-xs text-[var(--text-tertiary)]">{d.sub}</span>}
                    </span>
                  </span>
                  <span className="relative flex h-5 min-w-0 flex-1 items-center border-l border-[var(--border-secondary)]">
                    <span
                      className="fc-grow h-full rounded-r-[4px] transition-opacity group-hover:opacity-80"
                      style={{ width: max ? `${(d.value / max) * 100}%` : 0, backgroundColor: d.emphasis === false ? "var(--chart-neutral-2)" : d.color ?? "var(--chart-series-01)" }}
                    />
                    {average !== undefined && max > 0 && (
                      <span aria-hidden="true" className="absolute -top-1 -bottom-1 border-l-2 border-dashed border-[var(--text-primary)] opacity-60" style={{ left: `${Math.min((average / max) * 100, 100)}%` }} />
                    )}
                  </span>
                  <span className="flex w-16 shrink-0 flex-col items-end">
                    <span className="text-sm font-semibold tabular-nums text-[var(--text-primary)]">{d.display}</span>
                    {d.delta && <Delta now={d.delta.now} before={d.delta.before} />}
                  </span>
                </button>
              }
            />
            <TooltipContent side="top">{d.tip}</TooltipContent>
          </Tooltip>
        </li>
      ))}
    </ul>
  );
}

export function ChartCard({ title, note, children, className }: { title: string; note?: string; children: React.ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cn("rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-5", className)}>
      <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
      {note && <p className="mt-1 text-xs text-[var(--text-tertiary)]">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
