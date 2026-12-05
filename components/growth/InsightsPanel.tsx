"use client";

/* ============================================================
   Performance Analytics: from content to leads to clients.
   The advisor does not need every platform number. This page keeps the
   few that answer "what is working, for whom, and what next":
     funnel     viewers, engaged viewers, link clicks, leads (booked a discovery call), clients
     channels   leads by channel; a plain scorecard instead of raw metrics
     converts   which content, on which channel, brings leads and clients
     audience   which age group and user group they are; which plan they pick
     next       what to create and who to aim at
   Prototype: all numbers are invented sample data (analytics-data.ts).
   ============================================================ */

import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, ChevronRight, Eye, Handshake, Heart, Lightbulb, MousePointerClick, Target, UserPlus, Wand2 } from "lucide-react";
import { Button } from "@/components/fincaree/button";
import { Tag } from "@/components/fincaree/tag";
import { type ContentItem } from "@/components/client-suggestions/content-data";
import { FinnyLogo } from "./FinnyLogo";
import { ChannelLogo } from "./ChannelLogo";
import { buildSuggestions } from "./suggestions";
import { PostsTable } from "./PostsTable";
import { BarList, ChartCard, Delta, type BarDatum } from "./charts";
import { AGES, GROUPS, PLANS, type Verdict, channelScores, contentByChannel, funnel, previousFunnel, recommendations } from "./analytics-data";
import { CHANNELS, CHANNEL_COLOR, SAMPLE_POSTS, channelName } from "./growth-data";

const SAMPLE_CHANNELS = CHANNELS.filter((c) => SAMPLE_POSTS.some((p) => p.channelId === c.id));
const IDS = SAMPLE_CHANNELS.map((c) => c.id);
const num = (n: number) => n.toLocaleString("en-IN");
const share = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1)}%` : "—");

const PLAN_COLOR = { Platinum: "var(--bg-brand-primary)", Gold: "var(--color-warning-500)", Silver: "var(--color-grey-400)" } as const;

const VERDICT: Record<Verdict, { label: string; icon: React.ReactNode; cls: string }> = {
  strong: { label: "Strong", icon: <ArrowUp size={12} strokeWidth={2.25} aria-hidden="true" />, cls: "text-[var(--text-status-success)]" },
  average: { label: "Average", icon: null, cls: "text-[var(--text-tertiary)]" },
  weak: { label: "Weak", icon: <ArrowDown size={12} strokeWidth={2.25} aria-hidden="true" />, cls: "text-[var(--text-status-error)]" },
};

function Signal({ v, line }: { v: Verdict; line: string }) {
  const s = VERDICT[v];
  return (
    <div>
      <span className={cn("inline-flex items-center gap-1 text-sm font-semibold", s.cls)}>{s.icon}{s.label}</span>
      <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{line}</p>
    </div>
  );
}

/** One hue, darker for more. The number is always printed, so shade is only a guide. */
const shade = (n: number): React.CSSProperties | undefined =>
  n === 0 ? undefined : { backgroundColor: `color-mix(in srgb, var(--chart-series-01) ${n <= 1 ? 12 : n <= 3 ? 26 : n <= 6 ? 42 : 58}%, var(--bg-primary))` };

const REC = {
  create: { icon: <Wand2 size={18} strokeWidth={1.75} />, tile: "bg-[var(--bg-brand-subtle)] text-[var(--icon-brand-primary)]", label: "Create" },
  target: { icon: <Target size={18} strokeWidth={1.75} />, tile: "bg-[var(--bg-status-success-subtle)] text-[var(--icon-status-success)]", label: "Target" },
  fix: { icon: <Lightbulb size={18} strokeWidth={1.75} />, tile: "bg-[var(--bg-status-warning-subtle)] text-[var(--icon-status-warning)]", label: "Improve" },
} as const;

export function InsightsPanel({ items, onSuggest }: { items: ContentItem[]; onSuggest?: () => void }) {
  const suggestions = buildSuggestions(items);
  const count = (a: "create" | "edit" | "send") => suggestions.filter((x) => x.action === a).length;
  const t = funnel(SAMPLE_POSTS);
  const prev = previousFunnel(IDS);
  const steps = [
    { label: "Viewers", now: t.reach, before: prev.reach, icon: <Eye size={18} strokeWidth={1.75} />, note: "people who saw your posts" },
    { label: "Engaged viewers", now: t.engaged, before: prev.engaged, icon: <Heart size={18} strokeWidth={1.75} />, note: `${share(t.engaged, t.reach)} of viewers` },
    { label: "Link clicks", now: t.clicks, before: prev.clicks, icon: <MousePointerClick size={18} strokeWidth={1.75} />, note: `${share(t.clicks, t.reach)} of viewers` },
    { label: "Leads", now: t.leads, before: prev.leads, icon: <UserPlus size={18} strokeWidth={1.75} />, note: `Booked a discovery call · ${share(t.leads, t.clicks)} of link clicks` },
    { label: "Clients", now: t.clients, before: prev.clients, icon: <Handshake size={18} strokeWidth={1.75} />, note: `${share(t.clients, t.leads)} of leads` },
  ];

  const perChannel = SAMPLE_CHANNELS.map((c) => {
    const f = funnel(SAMPLE_POSTS.filter((p) => p.channelId === c.id));
    return { ...c, ...f, prev: previousFunnel([c.id]) };
  });
  const avgLeads = perChannel.reduce((n, c) => n + c.leads, 0) / perChannel.length;
  const leadBars: BarDatum[] = [...perChannel]
    .sort((a, b) => b.leads - a.leads)
    .map((c) => ({ id: c.id, label: c.name, value: c.leads, display: String(c.leads), color: CHANNEL_COLOR[c.id], icon: <ChannelLogo id={c.id} size={18} />, delta: { now: c.leads, before: c.prev.leads }, tip: `${c.name}: ${c.leads} leads and ${c.clients} clients from ${num(c.reach)} viewers` }));

  const ageBars: BarDatum[] = AGES.map((a, i) => ({ id: a, label: a, sub: `${t.clientAge[i]} ${t.clientAge[i] === 1 ? "client" : "clients"}`, value: t.leadAge[i], display: String(t.leadAge[i]), tip: `${a}: ${t.leadAge[i]} leads, ${t.clientAge[i]} clients` }));
  const groupBars: BarDatum[] = GROUPS.map((g, i) => ({ id: g, label: g, sub: `${t.clientGroup[i]} ${t.clientGroup[i] === 1 ? "client" : "clients"}`, value: t.leadGroup[i], display: String(t.leadGroup[i]), tip: `${g}: ${t.leadGroup[i]} leads, ${t.clientGroup[i]} clients` }));

  const grid = contentByChannel(IDS);
  const scores = channelScores(IDS);
  const recs = recommendations(IDS);
  const planTotal = t.plans.reduce((n, x) => n + x, 0);

  return (
    <div className="space-y-5">
      {/* A short look at Finny's suggestions, leading to the full board. */}
      {onSuggest && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSuggest}
            aria-label={`Finny suggestions: ${count("send")} to send, ${count("create")} to create, ${count("edit")} to edit. Open the full list.`}
            className="group inline-flex items-center gap-3 rounded-[var(--radius-xl)] border border-[var(--border-brand-secondary)] bg-[var(--bg-brand-subtle)] px-4 py-2.5 text-left transition-colors hover:bg-[var(--bg-primary)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]"
          >
            <FinnyLogo size={18} className="text-[var(--icon-brand-primary)]" />
            <span className="text-sm font-semibold text-[var(--text-primary)]">Finny suggests</span>
            <span className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
              {([["Send", count("send")], ["Create", count("create")], ["Edit", count("edit")]] as const).map(([label, n]) => (
                <span key={label}><span className="font-bold tabular-nums text-[var(--text-primary)]">{n}</span> {label}</span>
              ))}
            </span>
            <ChevronRight size={16} strokeWidth={2} className="text-[var(--icon-brand-primary)] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Funnel: viewers to clients. Not drawn to scale: clients would be too small to see. */}
      <ol aria-label="From viewers to clients" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {steps.map((s, i) => (
          <li key={s.label} className={cn("rounded-[var(--radius-xl)] border p-4", i >= steps.length - 2 ? "border-[var(--border-brand-secondary)] bg-[var(--bg-brand-subtle)]" : "border-[var(--border-tertiary)] bg-[var(--bg-primary)]")}>
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--bg-brand-subtle)] text-[var(--icon-brand-primary)]">{s.icon}</span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">{s.label}</span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <p className="text-3xl font-bold leading-none tabular-nums text-[var(--text-primary)]">{num(s.now)}</p>
              <Delta now={s.now} before={s.before} />
            </div>
            <p className="mt-2 text-xs text-[var(--text-tertiary)]">{s.note}</p>
          </li>
        ))}
      </ol>

      {/* What to do next */}
      <section aria-labelledby="growth-next" className="rounded-[var(--radius-xl)] border border-[var(--border-brand-secondary)] bg-[linear-gradient(135deg,var(--bg-brand-subtle),var(--bg-primary)_75%)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="growth-next" className="text-base font-semibold text-[var(--text-primary)]">What to do next</h2>
            <p className="mt-1 text-xs text-[var(--text-tertiary)]">From the numbers above. The sample is small, so treat these as a starting point.</p>
          </div>
          {onSuggest && <Button variant="secondary" size="sm" onClick={onSuggest}>See Finny Suggestions</Button>}
        </div>
        <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {recs.map((r) => {
            const k = REC[r.kind];
            return (
              <li key={r.id} className="flex gap-3 rounded-[var(--radius-lg)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-4">
                <span aria-hidden="true" className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-lg)]", k.tile)}>{k.icon}</span>
                <div className="min-w-0">
                  <Tag color={r.kind === "create" ? "brand" : r.kind === "target" ? "success" : "warning"} size="sm">{k.label}</Tag>
                  <h3 className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">{r.title}</h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{r.why}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Who and where */}
      <div className="grid grid-cols-12 gap-4">
        <ChartCard className="col-span-12 lg:col-span-4" title="Leads by channel" note="Viewers who booked a discovery call. Dashed line is the channel average">
          <BarList label="Leads by channel" labelWidth="w-24" average={avgLeads} data={leadBars} />
        </ChartCard>
        <ChartCard className="col-span-12 lg:col-span-4" title="Leads by age group" note="Who booked a discovery call. Clients underneath">
          <BarList label="Leads by age group" labelWidth="w-24" data={ageBars} />
        </ChartCard>
        <ChartCard className="col-span-12 lg:col-span-4" title="Leads by user group" note="Who booked a discovery call. Clients underneath">
          <BarList label="Leads by user group" labelWidth="w-32" data={groupBars} />
        </ChartCard>
      </div>

      {/* What converts, and which plan */}
      <div className="grid grid-cols-12 gap-4">
        <ChartCard className="col-span-12 lg:col-span-7" title="Which content brings leads, on which channel" note="Discovery calls booked (leads) for each topic and channel. Clients in brackets. Darker means more.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] table-fixed border-separate border-spacing-1 text-sm">
              <caption className="sr-only">Leads and clients for each topic and channel</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-36 text-left text-xs font-semibold text-[var(--text-tertiary)]">Topic</th>
                  {SAMPLE_CHANNELS.map((c) => (
                    <th key={c.id} scope="col" className="text-xs font-semibold text-[var(--text-tertiary)]">
                      <span className="inline-flex items-center gap-1.5"><ChannelLogo id={c.id} size={14} />{c.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {grid.map((row) => (
                  <tr key={row.topic}>
                    <th scope="row" className="truncate text-left text-sm font-medium text-[var(--text-primary)]">{row.label}</th>
                    {row.cells.map((c) => (
                      <td key={c.id} title={c.posts ? `${row.label} on ${channelName(c.id)}: ${c.leads} leads, ${c.clients} clients from ${num(c.reach)} viewers` : "No posts"} style={shade(c.leads)} className={cn("rounded-[var(--radius-md)] px-2 py-2.5 text-center", c.posts === 0 && "bg-[var(--bg-secondary)]")}>
                        {c.posts === 0 ? <span className="text-xs text-[var(--text-tertiary)]">No posts</span> : <><span className="font-semibold tabular-nums text-[var(--text-primary)]">{c.leads}</span><span className="ml-1 text-xs tabular-nums text-[var(--text-secondary)]">({c.clients})</span></>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>

        <ChartCard className="col-span-12 lg:col-span-5" title="Which plan clients choose" note="By the channel they first came from">
          <ul aria-label="Plan mix by channel" className="flex flex-col gap-3">
            {[{ id: "all", name: "All channels", plans: t.plans }, ...perChannel.map((c) => ({ id: c.id, name: c.name, plans: c.plans }))].map((row) => {
              const total = row.plans.reduce((n, x) => n + x, 0);
              return (
                <li key={row.id} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 text-sm font-medium text-[var(--text-primary)]">{row.name}</span>
                  <span className="flex h-5 min-w-0 flex-1 overflow-hidden rounded-[4px] bg-[var(--bg-secondary)]" role="img" aria-label={`${row.name}: ${PLANS.map((p, i) => `${row.plans[i]} ${p}`).join(", ")}`}>
                    {PLANS.map((p, i) => (row.plans[i] > 0 ? <span key={p} style={{ width: `${(row.plans[i] / total) * 100}%`, backgroundColor: PLAN_COLOR[p] }} /> : null))}
                  </span>
                  <span className="w-8 shrink-0 text-right text-sm font-semibold tabular-nums text-[var(--text-primary)]">{total}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--text-secondary)]">
            {PLANS.map((p, i) => (
              <span key={p} className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: PLAN_COLOR[p] }} />
                {p} · {t.plans[i]} ({share(t.plans[i], planTotal)})
              </span>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Raw platform numbers, boiled down */}
      <ChartCard title="How each channel is doing" note="Watch time, impressions, likes and dislikes boiled down to three questions. Strong or weak is against your own channel average.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-tertiary)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                <th scope="col" className="px-3 py-2.5 font-semibold">Channel</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Do viewers see it?</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Do viewers like it?</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Does it bring leads?</th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">Leads · Clients</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((s) => (
                <tr key={s.id} className="border-b border-[var(--border-tertiary)] last:border-b-0">
                  <th scope="row" className="px-3 py-3.5 text-left"><span className="inline-flex items-center gap-2 font-semibold text-[var(--text-primary)]"><ChannelLogo id={s.id} size={18} />{s.name}</span></th>
                  <td className="px-3 py-3.5"><Signal v={s.attention.verdict} line={s.attention.line} /></td>
                  <td className="px-3 py-3.5"><Signal v={s.interest.verdict} line={s.interest.line} /></td>
                  <td className="px-3 py-3.5"><Signal v={s.action.verdict} line={s.action.line} /></td>
                  <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-[var(--text-primary)]">{s.leads} · {s.clients}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>

      <PostsTable posts={SAMPLE_POSTS} />
    </div>
  );
}
