"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageFrame } from "@/components/layout/PageFrame";
import { KpiCard, type KpiEmphasis } from "@/components/layout/KpiCard";
import { Avatar } from "@/components/fincaree/avatar";
import { Badge } from "@/components/fincaree/badge";
import { Input } from "@/components/fincaree/input";
import { Tabs, TabsIndicator, TabsList, TabsTrigger } from "@/components/fincaree/tabs";
import { DataTable, type DataTableColumn } from "@/components/fincaree/data-table";
import { OnboardingPanel } from "@/components/onboarding/OnboardingPanel";
import { onboardingClients, statusOf, useOnboarding } from "@/components/onboarding/onboarding-store";
import { CountUp } from "@/components/ui/count-up";
import { GOAL_LIMIT_BY_PLAN, clientSummary, formatRupees, type RiskProfile } from "@/components/client-profile/client-summary";
import { AlertTriangle, CheckCircle2, Send, UserPlus, ArrowDown, ArrowDownRight, ArrowUp, ArrowUpRight, CalendarClock, ChevronRight, Search, TrendingUp, Users } from "lucide-react";
import {
  CLIENTS,
  ENGAGEMENT_STATE_LABEL,
  TOPIC_LABEL,
  type AdvisoryContext,
  type Client,
  type ClientPlan,
  type EngagementState4,
} from "@/components/client-suggestions/content-data";

/* ============================================================
   Clients — /clients
   Everyone you advise, across the three subscriptions. Silver is
   the advisory plan; Gold and Platinum are wealth management.

   Four KPI cards (the same style as Meetings) say what needs doing
   across the clients shown. The tabs split the list by plan, and the plan column is only
   drawn on "All", since under a plan tab every row would say the same.
   Each row carries what an advisor scans for: main goal, engagement,
   anything needing attention, and when the next review is due. A row
   opens that client's profile.
   ============================================================ */

type PlanTab = "all" | "onboarding" | ClientPlan;

const PLAN_ORDER: ClientPlan[] = ["Silver", "Gold", "Platinum"];
const PLAN_BADGE: Record<ClientPlan, "brand" | "warning" | "gray"> = { Platinum: "brand", Gold: "warning", Silver: "gray" };
const PLAN_DOT: Record<ClientPlan, string> = { Platinum: "var(--icon-brand-primary)", Gold: "var(--icon-status-warning)", Silver: "var(--icon-tertiary)" };
const PLAN_SERVICE: Record<ClientPlan, string> = { Platinum: "Wealth management", Gold: "Wealth management", Silver: "Advisory" };

/* The arrow says which way the relationship is leaning: up for highly engaged, down for inactive. */
const ENGAGEMENT_ARROW: Record<EngagementState4, { icon: typeof ArrowUp; color: string }> = {
  "highly-engaged": { icon: ArrowUp, color: "var(--icon-status-success)" },
  active: { icon: ArrowUpRight, color: "var(--icon-status-info)" },
  "needs-attention": { icon: ArrowDownRight, color: "var(--icon-status-warning)" },
  inactive: { icon: ArrowDown, color: "var(--icon-tertiary)" },
};

const LIFE_STAGE_LABEL: Record<Client["lifeStage"], string> = { working: "Working", "pre-retirement": "Pre-retirement", retired: "Retired" };

const ATTENTION: Record<AdvisoryContext, { label: string; color: "warning" | "error" | "brand" }> = {
  "review-due": { label: "Review due", color: "warning" },
  "goal-off-track": { label: "Goal off track", color: "error" },
  "new-client": { label: "New client", color: "brand" },
};

const RISK_LABEL: Record<RiskProfile, string> = { conservative: "Conservative", moderate: "Moderate", aggressive: "Aggressive" };
const RISK_DOT: Record<RiskProfile, string> = {
  conservative: "var(--icon-status-success)",
  moderate: "var(--icon-status-warning)",
  aggressive: "var(--icon-status-error)",
};
/* Only the Gold profile is built so far, so only Gold clients open it. The rest stay as plain rows
   until their profiles exist. */
const hasProfile = (c: Client) => c.plan === "Gold";

const RISK_RANK: Record<RiskProfile, number> = { conservative: 0, moderate: 1, aggressive: 2 };
const ENGAGEMENT_RANK: Record<EngagementState4, number> = { "highly-engaged": 0, active: 1, "needs-attention": 2, inactive: 3 };
const AUA_BANDS: Record<string, { label: string; test: (rupees: number) => boolean }> = {
  under50: { label: "Under ₹50 L", test: (r) => r < 50_00_000 },
  mid: { label: "₹50 L to ₹1 Cr", test: (r) => r >= 50_00_000 && r <= 1_00_00_000 },
  over1: { label: "Over ₹1 Cr", test: (r) => r > 1_00_00_000 },
};
const RENEWAL_BANDS: Record<string, { label: string; test: (days: number) => boolean }> = {
  soon: { label: "Within 30 days", test: (d) => d >= 0 && d <= 30 },
  quarter: { label: "31 to 90 days", test: (d) => d > 30 && d <= 90 },
  later: { label: "More than 90 days", test: (d) => d > 90 },
  ended: { label: "Already ended", test: (d) => d < 0 },
};
const options = (m: Record<string, { label: string }>) => Object.entries(m).map(([value, { label }]) => ({ value, label }));
const GOAL_KEYS = Array.from(new Set(CLIENTS.flatMap((c) => c.goals)));

const countOf = (plan: ClientPlan) => CLIENTS.filter((c) => c.plan === plan).length;

function buildColumns(showPlan: boolean): DataTableColumn<Client>[] {
  const cols: DataTableColumn<Client>[] = [
    {
      id: "client",
      header: "Client",
      sort: { compare: (a, b) => a.name.localeCompare(b.name), labels: ["A to Z", "Z to A"] },
      search: { placeholder: "Name or ID", getText: (c) => [c.name, c.id] },
      cell: (c) => (
        <div className="flex items-center gap-3 min-w-0">
          <Avatar size="md" initials={c.initials} className="shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{c.name}</p>
            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
              {c.id} · {LIFE_STAGE_LABEL[c.lifeStage]}
            </p>
          </div>
        </div>
      ),
    },
  ];
  if (showPlan) {
    cols.push({
      id: "plan",
      header: "Plan",
      width: "w-44",
      cell: (c) => (
        <div>
          <Badge size="sm" color={PLAN_BADGE[c.plan]} leadingIcon="dot">
            {c.plan}
          </Badge>
          <p className="mt-1 text-xs text-[var(--text-tertiary)]">{PLAN_SERVICE[c.plan]}</p>
        </div>
      ),
    });
  }
  cols.push(
    {
      id: "aua",
      header: "Assets under advice",
      sort: { compare: (a, b) => clientSummary(a).assetsUnderAdvice - clientSummary(b).assetsUnderAdvice },
      filter: { label: "Assets under advice", allLabel: "Any amount", options: options(AUA_BANDS), match: (c, v) => AUA_BANDS[v].test(clientSummary(c).assetsUnderAdvice) },
      width: "w-44",
      className: "whitespace-nowrap",
      cell: (c) => <span className="text-sm font-semibold tabular-nums text-[var(--text-primary)]">{formatRupees(clientSummary(c).assetsUnderAdvice)}</span>,
    },
    {
      id: "goal",
      header: "Goals",
      filter: { label: "Goal", allLabel: "All goals", options: GOAL_KEYS.map((g) => ({ value: g, label: TOPIC_LABEL[g] })), match: (c, v) => c.goals.includes(v as Client["primaryGoal"]) },
      width: "w-72",
      cell: (c) => {
        const limit = GOAL_LIMIT_BY_PLAN[c.plan];
        const over = c.goals.length > limit;
        /* Every goal as a tag, the main one first and tinted; then how much of the plan's limit is used. */
        return (
          <div>
            <div className="flex flex-wrap gap-1.5">
              {c.goals.map((g) => (
                <span
                  key={g}
                  className={
                    g === c.primaryGoal
                      ? "inline-flex items-center rounded-full bg-[var(--bg-brand-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-brand-primary)]"
                      : "inline-flex items-center rounded-full bg-[var(--bg-secondary)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]"
                  }
                >
                  {TOPIC_LABEL[g]}
                </span>
              ))}
            </div>
            <p className={over ? "mt-1.5 text-xs font-semibold text-[var(--text-status-warning)] tabular-nums" : "mt-1.5 text-xs text-[var(--text-tertiary)] tabular-nums"}>
              {c.goals.length} of {limit} goals{over ? " · over the plan limit" : ""}
            </p>
          </div>
        );
      },
    },
    {
      id: "risk",
      header: "Risk profile",
      sort: { compare: (a, b) => RISK_RANK[clientSummary(a).risk] - RISK_RANK[clientSummary(b).risk], labels: ["Conservative first", "Aggressive first"] },
      filter: { label: "Risk profile", allLabel: "All profiles", options: (Object.keys(RISK_LABEL) as RiskProfile[]).map((r) => ({ value: r, label: RISK_LABEL[r] })), match: (c, v) => clientSummary(c).risk === v },
      width: "w-40",
      cell: (c) => {
        const risk = clientSummary(c).risk;
        return (
          <span className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: RISK_DOT[risk] }} />
            {RISK_LABEL[risk]}
          </span>
        );
      },
    },
    {
      id: "engagement",
      header: "Engagement",
      sort: { compare: (a, b) => ENGAGEMENT_RANK[a.engagement] - ENGAGEMENT_RANK[b.engagement], labels: ["Most engaged first", "Least engaged first"] },
      filter: { label: "Engagement", allLabel: "All levels", options: (Object.keys(ENGAGEMENT_STATE_LABEL) as EngagementState4[]).map((e) => ({ value: e, label: ENGAGEMENT_STATE_LABEL[e] })), match: (c, v) => c.engagement === v },
      width: "w-44",
      cell: (c) => {
        const { icon: Arrow, color } = ENGAGEMENT_ARROW[c.engagement];
        return (
          <span className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <Arrow size={16} strokeWidth={2.25} aria-hidden="true" style={{ color }} />
            {ENGAGEMENT_STATE_LABEL[c.engagement]}
          </span>
        );
      },
    },
    {
      id: "attention",
      header: "Needs attention",
      filter: {
        label: "Needs attention",
        allLabel: "Everyone",
        options: [...(Object.keys(ATTENTION) as AdvisoryContext[]).map((a) => ({ value: a, label: ATTENTION[a].label })), { value: "none", label: "Nothing open" }],
        match: (c, v) => (v === "none" ? c.advisoryContext.length === 0 : c.advisoryContext.includes(v as AdvisoryContext)),
      },
      width: "w-52",
      cell: (c) =>
        c.advisoryContext.length === 0 ? (
          <span className="text-sm text-[var(--text-tertiary)]">Nothing open</span>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {c.advisoryContext.map((a) => (
              <Badge key={a} size="sm" color={ATTENTION[a].color}>
                {ATTENTION[a].label}
              </Badge>
            ))}
          </div>
        ),
    },
    {
      id: "renewal",
      header: "Renewal",
      sort: { compare: (a, b) => clientSummary(a).planInDays - clientSummary(b).planInDays, labels: ["Soonest first", "Latest first"] },
      filter: { label: "Renewal", allLabel: "Any time", options: options(RENEWAL_BANDS), match: (c, v) => RENEWAL_BANDS[v].test(clientSummary(c).planInDays) },
      width: "w-40",
      className: "whitespace-nowrap",
      cell: (c) => {
        const d = clientSummary(c).planInDays;
        const soon = d <= 30;
        return (
          <div>
            <p className={soon ? "text-sm font-semibold tabular-nums text-[var(--text-status-warning)]" : "text-sm tabular-nums text-[var(--text-secondary)]"}>
              {d < 0 ? `Ended ${Math.abs(d)} days ago` : c.plan === "Silver" ? `Ends in ${d} days` : `Renews in ${d} days`}
            </p>
          </div>
        );
      },
    },
    {
      id: "open",
      header: <span className="sr-only">Open profile</span>,
      width: "w-10",
      cell: (c) => (hasProfile(c) ? <ChevronRight size={16} strokeWidth={1.75} className="text-[var(--icon-tertiary)]" aria-hidden="true" /> : null),
    }
  );
  return cols;
}

export default function ClientsPage() {
  return (
    <Suspense fallback={null}>
      <ClientsView />
    </Suspense>
  );
}

/* The Clients menu opens on Onboarding. A ?tab= in the link can ask for another. */
function initialTab(param: string | null): PlanTab {
  const wanted = (["all", ...PLAN_ORDER] as string[]).find((t) => t.toLowerCase() === param?.toLowerCase());
  return (wanted as PlanTab | undefined) ?? "onboarding";
}

function ClientsView() {
  const router = useRouter();
  const [plan, setPlan] = useState<PlanTab>(initialTab(useSearchParams().get("tab")));
  const [query, setQuery] = useState("");

  const { records } = useOnboarding();
  const onboardingStatuses = onboardingClients.map((c) => statusOf(records[c.id]));
  const notSent = onboardingStatuses.filter((s) => s === "not-sent").length;
  const waiting = onboardingStatuses.filter((s) => s === "waiting" || s === "in-progress").length;
  const ready = onboardingStatuses.filter((s) => s === "ready").length;
  const onboarding = plan === "onboarding";

  const rows = useMemo(() => (plan === "all" || plan === "onboarding" ? CLIENTS : CLIENTS.filter((c) => c.plan === plan)), [plan]);
  const columns = useMemo(() => buildColumns(plan === "all"), [plan]);

  const renewals = rows
    .map((c) => ({ name: c.name, days: clientSummary(c).planInDays }))
    .filter((r) => r.days >= 0 && r.days <= 30)
    .sort((x, y) => x.days - y.days);
  const offTrack = rows.filter((c) => c.advisoryContext.includes("goal-off-track"));

  /* Same cards as Meetings: warning only for the numbers that need action. */
  const stats: { id: string; icon: React.ReactNode; label: string; value: number; detail: string; emphasis?: KpiEmphasis }[] = [
    {
      id: "clients",
      icon: <Users size={18} strokeWidth={1.75} />,
      label: plan === "all" ? "Clients" : `${plan} clients`,
      value: rows.length,
      detail: plan === "all" || plan === "onboarding" ? PLAN_ORDER.map((p) => `${countOf(p)} ${p}`).join(" · ") : PLAN_SERVICE[plan],
    },
    {
      id: "engaged",
      icon: <TrendingUp size={18} strokeWidth={1.75} />,
      label: "Highly engaged",
      value: rows.filter((c) => c.engagement === "highly-engaged").length,
      detail: `Out of ${rows.length} clients`,
    },
    {
      id: "renewals",
      icon: <CalendarClock size={18} strokeWidth={1.75} />,
      label: "Renewing or ending in 30 days",
      value: renewals.length,
      detail: renewals[0]
        ? `Next: ${renewals[0].name}, ${renewals[0].days === 0 ? "today" : `in ${renewals[0].days} ${renewals[0].days === 1 ? "day" : "days"}`}`
        : "No plans due in the next 30 days",
      emphasis: renewals.length > 0 ? "warning" : "default",
    },
    {
      id: "off-track",
      icon: <AlertTriangle size={18} strokeWidth={1.75} />,
      label: "Goals off track",
      value: offTrack.length,
      detail: offTrack[0]
        ? `${offTrack[0].name}${offTrack.length > 1 ? ` and ${offTrack.length - 1} more` : ""}`
        : "No goals off track",
      emphasis: offTrack.length > 0 ? "warning" : "default",
    },
  ];

  const onboardingStats: typeof stats = [
    { id: "ob-new", icon: <UserPlus size={18} strokeWidth={1.75} />, label: "New clients", value: onboardingClients.length, detail: "Paid, and still to finish onboarding" },
    { id: "ob-unsent", icon: <Send size={18} strokeWidth={1.75} />, label: "Not sent yet", value: notSent, detail: notSent > 0 ? "Send them what to complete" : "Everyone has been asked", emphasis: notSent > 0 ? "warning" : "default" },
    { id: "ob-wait", icon: <CalendarClock size={18} strokeWidth={1.75} />, label: "Waiting on client", value: waiting, detail: waiting > 0 ? "Remind them on WhatsApp" : "Nobody is waiting" },
    { id: "ob-ready", icon: <CheckCircle2 size={18} strokeWidth={1.75} />, label: "Ready for plan report", value: ready, detail: "Every required step is done" },
  ];
  const shownStats = onboarding ? onboardingStats : stats;

  return (
    <AppShell>
      <PageFrame width="full" title="Clients" description="Everyone you advise, across Silver, Gold and Platinum">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {shownStats.map((x) => (
            <KpiCard
              key={x.id}
              icon={x.icon}
              label={x.label}
              value={<CountUp key={`${plan}-${x.id}`} value={x.value} duration={600} />}
              detail={x.detail}
              emphasis={x.emphasis}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-[var(--border-tertiary)]">
          <Tabs value={plan} onValueChange={(v) => setPlan(v as PlanTab)} variant="line">
            <TabsList aria-label="Plan">
              <TabsTrigger value="onboarding" count={notSent + waiting}>Send onboarding</TabsTrigger>
              <TabsTrigger value="all" count={CLIENTS.length}>All</TabsTrigger>
              {PLAN_ORDER.map((p) => (
                <TabsTrigger key={p} value={p} count={countOf(p)}>
                  <span aria-hidden="true" className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: PLAN_DOT[p] }} />
                  {p}
                </TabsTrigger>
              ))}
              <TabsIndicator />
            </TabsList>
          </Tabs>
          <div className="mb-2 w-[300px]">
            <Input
              size="sm"
              aria-label="Search clients"
              placeholder="Search by name, ID or goal…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leadingIcon={<Search size={14} strokeWidth={1.75} />}
            />
          </div>
        </div>

        {onboarding ? (
          <OnboardingPanel query={query} onQueryChange={setQuery} />
        ) : (
        <DataTable
          key={plan}
          query={query}
          onQueryChange={setQuery}
          rows={rows}
          columns={columns}
          getRowId={(c) => c.id}
          noun="clients"
          pageSize={12}
          search={{ placeholder: "Search by name, ID or goal…", width: "w-[300px]", getText: (c) => [c.name, c.id, TOPIC_LABEL[c.primaryGoal], c.plan] }}
          onRowClick={(c) => router.push(`/client-profile?client=${c.id}`)}
          isRowClickable={hasProfile}
          aria-label="Clients"
        />
        )}
      </PageFrame>
    </AppShell>
  );
}
