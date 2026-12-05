"use client";

/* ============================================================
   TodaysWorkPlanPreview — the advisor's whole day, not just reports.

   Each line is one kind of work, read from the place it lives:
   reports to write, client queries to answer, content to finish and
   send for compliance, Finny's suggested sends to approve, and leads
   to follow up. Urgent work comes first. Every line opens the page
   where that work is done; reordering and the full report plan stay
   on /reports.
   ============================================================ */

import { useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/fincaree/button";
import { formatMinutes } from "@/components/report-queue/data";
import { ChevronRight, ClipboardCheck, FileText, MessageSquare, Send, ShieldCheck, Users } from "lucide-react";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTrigger } from "@/components/fincaree/tabs";
import { onboardingClients, statusOf, useOnboarding } from "@/components/onboarding/onboarding-store";
import { HOME_WORK_PLAN, type WorkItem, type WorkKind } from "./home-data";

const KIND: Record<WorkKind, { icon: React.ReactNode; label: string }> = {
  report: { icon: <FileText size={16} strokeWidth={1.75} />, label: "Report" },
  queries: { icon: <MessageSquare size={16} strokeWidth={1.75} />, label: "Queries" },
  compliance: { icon: <ShieldCheck size={16} strokeWidth={1.75} />, label: "Compliance" },
  send: { icon: <Send size={16} strokeWidth={1.75} />, label: "Send" },
  leads: { icon: <Users size={16} strokeWidth={1.75} />, label: "Leads" },
  onboarding: { icon: <ClipboardCheck size={16} strokeWidth={1.75} />, label: "Onboarding" },
};

/* Each tab is the page the work happens on. */
type TabId = "all" | "clients" | "content" | "leads";
const TABS: { id: TabId; label: string; kinds: WorkKind[] | null; href: string; cta: string }[] = [
  { id: "all", label: "All", kinds: null, href: "/reports", cta: "Open report plan" },
  { id: "clients", label: "Clients", kinds: ["report", "queries", "onboarding"], href: "/clients", cta: "Open clients" },
  { id: "content", label: "Content", kinds: ["compliance", "send"], href: "/content-management", cta: "Open content" },
  { id: "leads", label: "Leads", kinds: ["leads"], href: "/leads", cta: "Open leads" },
];

const MINUTES_PER_ONBOARDING = 3;
/** The All tab shows this many tasks; the rest open on request. */
const ALL_VISIBLE = 4;

/** Onboarding work, read live from the onboarding store: send it, chase it, or start the plan. */
function onboardingTasks(records: ReturnType<typeof useOnboarding>["records"]): WorkItem[] {
  const statuses = onboardingClients.map((c) => statusOf(records[c.id]));
  const count = (...want: string[]) => statuses.filter((st) => want.includes(st)).length;
  const items: WorkItem[] = [];
  const unsent = count("not-sent");
  const open = count("waiting", "in-progress");
  const ready = count("ready");
  if (ready > 0) items.push({ id: "w-onb-ready", kind: "onboarding", title: `${ready} ${ready === 1 ? "client is" : "clients are"} ready for a plan report`, detail: "Every required onboarding step is done", minutes: ready * MINUTES_PER_ONBOARDING, href: "/reports", urgent: false });
  if (unsent > 0) items.push({ id: "w-onb-send", kind: "onboarding", title: `Send onboarding to ${unsent} new ${unsent === 1 ? "client" : "clients"}`, detail: "Paid, and waiting to be asked for their details", minutes: unsent * MINUTES_PER_ONBOARDING, href: "/clients", urgent: false });
  if (open > 0) items.push({ id: "w-onb-open", kind: "onboarding", title: `Remind ${open} ${open === 1 ? "client" : "clients"} to finish onboarding`, detail: "Steps still open on their dashboard", minutes: open * MINUTES_PER_ONBOARDING, href: "/clients", urgent: false });
  return items;
}

export function TodaysWorkPlanPreview() {
  const { records } = useOnboarding();
  const [tab, setTab] = useState<TabId>("all");
  const plan = useMemo(
    () => [...HOME_WORK_PLAN, ...onboardingTasks(records)].sort((a, b) => Number(b.urgent) - Number(a.urgent)),
    [records],
  );
  const itemsFor = (id: TabId) => {
    const kinds = TABS.find((t) => t.id === id)?.kinds;
    return kinds ? plan.filter((w) => kinds.includes(w.kind)) : plan;
  };
  const current = TABS.find((t) => t.id === tab)!;

  return (
    <section id="todays-work-plan" className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-4 scroll-mt-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-base font-semibold text-[var(--text-primary)]">Today&apos;s Tasks</span>
        <Link href={current.href} className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "shrink-0")}>
          <span className="fc-btn-content inline-flex items-center justify-center gap-[inherit]">
            <span className="fc-btn-label">{current.cta}</span>
          </span>
        </Link>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)} variant="line" className="!gap-0">
        <TabsList aria-label="Task type">
          {TABS.map((t) => (
            <TabsTrigger key={t.id} value={t.id} count={itemsFor(t.id).length}>{t.label}</TabsTrigger>
          ))}
          <TabsIndicator />
        </TabsList>
        {TABS.map((t) => (
          <TabsPanel key={t.id} value={t.id} className="pt-3">
            <TaskList items={itemsFor(t.id)} limit={t.id === "all" ? ALL_VISIBLE : undefined} />
          </TabsPanel>
        ))}
      </Tabs>
    </section>
  );
}

function TaskList({ items: all, limit }: { items: WorkItem[]; limit?: number }) {
  const [open, setOpen] = useState(false);
  const hidden = limit !== undefined && !open ? Math.max(all.length - limit, 0) : 0;
  const items = hidden > 0 ? all.slice(0, limit) : all;
  const totalMinutes = all.reduce((sum, w) => sum + w.minutes, 0);
  const canToggle = limit !== undefined && all.length > limit;
  if (all.length === 0) return <p className="py-6 text-center text-sm text-[var(--text-tertiary)]">Nothing here today.</p>;
  return (
    <>
      <p className="text-xs text-[var(--text-tertiary)] mb-1">
        {all.length} task{all.length === 1 ? "" : "s"} · {formatMinutes(totalMinutes)} total
      </p>
      <ol className="divide-y divide-[var(--border-tertiary)]">
        {items.map((w) => (              <li key={w.id}>
                <Link
                  href={w.href}
                  className={cn(
                    "group relative flex items-center gap-3.5 py-3.5 outline-none",
                    /* A pale wash behind the row on hover; nothing moves and the dividers stay straight. */
                    "before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-2 before:rounded-[var(--radius-lg)]",
                    "before:bg-[color-mix(in_srgb,var(--bg-secondary)_40%,transparent)] before:opacity-0",
                    "before:transition-opacity before:duration-150 before:ease-out motion-reduce:before:transition-none",
                    "hover:before:opacity-100 focus-visible:before:opacity-100",
                    "focus-visible:ring-2 focus-visible:ring-[var(--border-brand-primary)] focus-visible:ring-offset-2"
                  )}
                >
                  <span
                    className={cn(
                      "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)]",
                      w.urgent ? "bg-[var(--bg-status-warning-subtle)] text-[var(--icon-status-warning)]" : "bg-[var(--bg-secondary)] text-[var(--icon-tertiary)]"
                    )}
                    aria-hidden="true"
                  >
                    {KIND[w.kind].icon}
                  </span>
                  <div className="relative min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)] truncate transition-colors duration-150 group-hover:text-[var(--text-brand-primary)] motion-reduce:transition-none">
                        {w.title}
                      </span>
                      {w.urgent && <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-[var(--text-status-error)]">Urgent</span>}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--text-tertiary)] truncate">{w.detail}</div>
                  </div>
                  <span className="relative shrink-0 text-xs font-medium text-[var(--text-secondary)] tabular-nums">{formatMinutes(w.minutes)}</span>
                  <ChevronRight
                    size={16}
                    strokeWidth={1.75}
                    className="relative shrink-0 text-[var(--icon-tertiary)] transition-[transform,color] duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-[var(--icon-brand-primary)] motion-reduce:transition-none motion-reduce:transform-none"
                    aria-hidden="true"
                  />
                </Link>
              </li>
        ))}
      </ol>
      {canToggle && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-1 w-full rounded-[var(--radius-md)] border-t border-[var(--border-tertiary)] pt-3 pb-1 text-center text-sm font-semibold text-[var(--text-brand-primary)] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[var(--border-brand-primary)]"
        >
          {open ? "Show fewer" : `Show ${all.length - (limit ?? 0)} more`}
        </button>
      )}
    </>
  );
}
