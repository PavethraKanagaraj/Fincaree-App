"use client";

/* ============================================================
   ClientEngagementHealth — two separate readings, never one score.

   Planning engagement: is the client learning, understanding and
   following through on the plan? (Learning + Action.)
   Monitoring signals: clients whose portfolio checking looks unusual
   for them. That is a prompt to offer guidance, not a verdict: it is
   not shown as good or bad, and logins are not rewarded as engagement.

   Every indicator shows its change against the period before. Today
   applies to monitoring only: planning steps such as workshops do not
   happen daily, so that card stays on the week.

   Finny suggests an action for each pattern and never names a
   client's feelings.

   The figures are advisor-specified samples, the same honesty note as
   the other Home widgets: no behaviour tracking feeds them yet.
   ============================================================ */

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, BookOpen, ChevronRight, Info, ListChecks, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { CountUp } from "@/components/ui/count-up";
import { SegmentControl } from "@/components/fincaree/segment-control";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/fincaree/tooltip";
import { ENGAGEMENT_PERIOD_LABEL, ENGAGEMENT_TOTAL_CLIENTS, type EngagementPeriod as BasePeriod } from "./home-data";

type EngagementPeriod = "today" | BasePeriod;
const PERIOD_LABEL: Record<EngagementPeriod, string> = { today: "Today", ...ENGAGEMENT_PERIOD_LABEL };

const PERIODS: EngagementPeriod[] = ["today", "week", "month", "year"];

const VS: Record<EngagementPeriod, string> = { today: "yesterday", week: "last week", month: "last month", year: "last year" };

/* Planning indicators: share of clients (%) who did it in the period, and the same for the
   period before. Planning has no Today figure. */
type PlanningPeriod = Exclude<EngagementPeriod, "today">;
const PLANNING: { id: string; label: string; hint: string; by: Record<PlanningPeriod, [number, number]> }[] = [
  { id: "content", label: "Content consumption", hint: "Read what you shared", by: { week: [58, 55], month: [71, 67], year: [76, 72] } },
  { id: "workshops", label: "Workshop attendance", hint: "Attended an awareness session", by: { week: [36, 41], month: [49, 45], year: [63, 58] } },
  { id: "execution", label: "Plan execution", hint: "Carried out the agreed steps", by: { week: [79, 77], month: [82, 80], year: [84, 82] } },
  { id: "assessments", label: "Assessment completion", hint: "Finished readiness assessments", by: { week: [64, 60], month: [74, 71], year: [81, 78] } },
  { id: "communication", label: "Advisor communication", hint: "Replied to follow-ups", by: { week: [83, 84], month: [88, 86], year: [90, 89] } },
];

/* Monitoring indicators: clients whose pattern is above their own usual, now and in the period
   before. A client can be in several, so the headline counts distinct clients, not the sum. */
const MONITORING: { id: string; label: string; hint: string; by: Record<EngagementPeriod, [number, number]> }[] = [
  { id: "visits", label: "Portfolio visit frequency", hint: "Visits more often than usual", by: { today: [1, 0], week: [2, 1], month: [4, 3], year: [6, 4] } },
  { id: "allocation", label: "Repeated allocation-page visits", hint: "Reopens the allocation page", by: { today: [1, 0], week: [1, 1], month: [3, 2], year: [5, 3] } },
  { id: "change", label: "Changes in visit frequency", hint: "A sudden rise or fall", by: { today: [0, 0], week: [2, 1], month: [3, 3], year: [4, 2] } },
  { id: "market", label: "Visits around significant market movements", hint: "Checks when markets move", by: { today: [2, 1], week: [3, 2], month: [5, 4], year: [7, 5] } },
  { id: "queries", label: "Related client queries or concerns", hint: "Asked about their portfolio", by: { today: [0, 0], week: [1, 1], month: [2, 2], year: [3, 2] } },
];
const MONITORING_DISTINCT: Record<EngagementPeriod, number> = { today: 2, week: 4, month: 6, year: 8 };

const SUGGESTIONS: { id: string; pattern: string; action: string; clients: number }[] = [
  { id: "read-not-acted", pattern: "Reads content but has not acted on the plan", action: "Check whether they need clarification", clients: 3 },
  { id: "monitoring", pattern: "Checks portfolio allocation repeatedly", action: "Offer a portfolio review or a reassurance call", clients: 3 },
  { id: "silent", pattern: "Stopped replying to your messages", action: "Schedule a personal follow-up", clients: 2 },
  { id: "workshops", pattern: "Missed several workshops", action: "Share a recording of the one they missed", clients: 4 },
];

function Change({ now, before, unit, good, versus }: { now: number; before: number; unit: string; good: "up" | "neutral"; versus: string }) {
  const d = now - before;
  if (d === 0) return <span className="shrink-0 text-xs text-[var(--text-tertiary)]">No change vs {versus}</span>;
  const up = d > 0;
  const tone = good === "neutral" ? "text-[var(--text-secondary)]" : up ? "text-[var(--text-status-success)]" : "text-[var(--text-status-warning)]";
  const Arrow = up ? ArrowUp : ArrowDown;
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold tabular-nums", tone)}>
      <Arrow size={12} strokeWidth={2} aria-hidden="true" />
      {Math.abs(d)}{unit}
      <span className="ml-1 font-normal text-[var(--text-tertiary)]">vs {versus}</span>
    </span>
  );
}

function Row({ label, display, hint, change, children }: { label: string; display: string; hint: string; change: React.ReactNode; children: React.ReactNode }) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm text-[var(--text-secondary)]">{label}</span>
        <span className="shrink-0 text-sm font-semibold tabular-nums text-[var(--text-primary)]">{display}</span>
      </div>
      <div className="mt-1.5">{children}</div>
      <div className="mt-1 flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-xs text-[var(--text-tertiary)]">{hint}</span>
        {change}
      </div>
    </li>
  );
}

/** Length is relative to the biggest indicator, so it reads the same at 14 clients or 300. */
function RelativeBar({ label, flagged, max }: { label: string; flagged: number; max: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-tertiary)]" role="img" aria-label={`${label}: ${flagged} of ${ENGAGEMENT_TOTAL_CLIENTS} clients`}>
      <div className="h-full rounded-full bg-[var(--icon-status-info)]" style={{ width: flagged === 0 ? 0 : `${Math.max((flagged / max) * 100, 4)}%` }} />
    </div>
  );
}

export function ClientEngagementHealth() {
  const [period, setPeriod] = useState<EngagementPeriod>("month");
  const planningPeriod: PlanningPeriod = period === "today" ? "week" : period;
  const planning = PLANNING.map((i) => ({ ...i, now: i.by[planningPeriod][0], before: i.by[planningPeriod][1] }));
  const lowest = planning.reduce((a, b) => (b.now < a.now ? b : a));
  const monitoring = MONITORING_DISTINCT[period];
  const monitoringMax = Math.max(1, ...MONITORING.map((i) => i.by[period][0]));

  return (
    <section className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-base font-semibold text-[var(--text-primary)]">Client Engagement Health</span>
            <Tooltip>
              <TooltipTrigger
                render={
                  <button type="button" className="text-[var(--icon-tertiary)] hover:text-[var(--icon-secondary)]" aria-label="About this widget">
                    <Info size={14} strokeWidth={1.75} />
                  </button>
                }
              />
              <TooltipContent side="top">
                Planning engagement is about following the plan. Monitoring is how clients watch their portfolio. They are kept apart on purpose: more logins is not better engagement.
              </TooltipContent>
            </Tooltip>
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">Following the plan, and how clients watch their money · {ENGAGEMENT_TOTAL_CLIENTS} clients</p>
        </div>
        <SegmentControl
          size="sm"
          options={PERIODS.map((p) => ({ value: p, label: PERIOD_LABEL[p] }))}
          value={period}
          onChange={(v) => setPeriod(v as EngagementPeriod)}
          aria-label="Time range for client engagement health"
          className="shrink-0"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-[var(--radius-lg)] border border-[var(--border-tertiary)] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <ListChecks size={16} strokeWidth={1.5} className="text-[var(--icon-brand-primary)]" aria-hidden="true" />
            Planning engagement
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold leading-none tabular-nums text-[var(--text-primary)]"><CountUp key={lowest.id + planningPeriod} value={lowest.now} delay={200} />%</span>
            <span className="text-xs text-[var(--text-tertiary)]">lowest: <span className="font-semibold text-[var(--text-secondary)]">{lowest.label}</span></span>
          </div>
          <p className="mt-1 text-xs text-[var(--text-tertiary)]">Share of clients{period === "today" ? ", shown for this week" : ""}</p>
          <ul className="mt-4 space-y-3.5" aria-label="Planning engagement indicators, share of clients">
            {planning.map((i) => (
              <Row
                key={i.id}
                label={i.label}
                display={`${i.now}%`}
                hint={i.hint}
                change={<Change now={i.now} before={i.before} unit=" pts" good="up" versus={VS[planningPeriod]} />}
              >
                <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-tertiary)]" role="img" aria-label={`${i.label}: ${i.now}%`}>
                  <div className="h-full rounded-full bg-[var(--icon-brand-primary)]" style={{ width: `${i.now}%` }} />
                </div>
              </Row>
            ))}
          </ul>
        </div>

        <div className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--border-tertiary)] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Eye size={16} strokeWidth={1.5} className="text-[var(--icon-status-info)]" aria-hidden="true" />
            Monitoring signals
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold leading-none tabular-nums text-[var(--text-primary)]"><CountUp key={period} value={monitoring} delay={250} /></span>
            <span className="text-xs text-[var(--text-tertiary)]">of {ENGAGEMENT_TOTAL_CLIENTS} clients checking more than usual</span>
          </div>
          <p className="mt-1 text-xs text-[var(--text-tertiary)]">Bars compare the indicators with each other. A client can show in several rows.</p>
          <ul className="mt-4 space-y-3.5" aria-label="Monitoring behaviour indicators, clients">
            {MONITORING.map((i) => {
              const [now, before] = i.by[period];
              return (
                <Row
                  key={i.id}
                  label={i.label}
                  display={`${now} ${now === 1 ? "client" : "clients"}`}
                  hint={i.hint}
                  change={<Change now={now} before={before} unit="" good="neutral" versus={VS[period]} />}
                >
                  <RelativeBar label={i.label} flagged={now} max={monitoringMax} />
                </Row>
              );
            })}
          </ul>
          <Link href="/clients" className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-[var(--text-brand-primary)] hover:underline">
            See these clients <ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mt-5 border-t border-[var(--border-tertiary)] pt-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <BookOpen size={16} strokeWidth={1.5} className="text-[var(--icon-brand-primary)]" aria-hidden="true" />
          Finny suggests
        </div>
        <ul className="mt-1 divide-y divide-[var(--border-tertiary)]">
          {SUGGESTIONS.map((s) => (
            <li key={s.id}>
              <Link
                href="/clients"
                className="group relative flex items-center gap-3 py-3 outline-none before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-2 before:rounded-[var(--radius-lg)] before:bg-[color-mix(in_srgb,var(--bg-secondary)_40%,transparent)] before:opacity-0 before:transition-opacity before:duration-150 hover:before:opacity-100 focus-visible:before:opacity-100 focus-visible:ring-2 focus-visible:ring-[var(--border-brand-primary)] focus-visible:ring-offset-2 motion-reduce:before:transition-none"
              >
                <div className="relative min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--text-brand-primary)]">{s.action}</p>
                  <p className="mt-0.5 truncate text-xs text-[var(--text-tertiary)]">{s.pattern}</p>
                </div>
                <span className="relative shrink-0 text-xs font-semibold tabular-nums text-[var(--text-secondary)]">{s.clients} clients</span>
                <ChevronRight size={16} strokeWidth={1.75} className="relative shrink-0 text-[var(--icon-tertiary)] transition-[transform,color] duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--icon-brand-primary)] motion-reduce:transition-none motion-reduce:transform-none" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
