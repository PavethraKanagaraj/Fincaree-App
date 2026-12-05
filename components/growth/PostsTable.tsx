"use client";

/* ============================================================
   All posts, grouped. One flat table is hard to scan, so the posts
   are sorted into groups the advisor can act on:
     Result   bringing clients / bringing leads / seen but no leads / too early
     Channel  LinkedIn, Instagram, YouTube
     Topic    retirement, emergency fund, ...
   Each group shows its own totals and a one-line hint, and can be folded.
   Prototype: sample numbers (growth-data.ts, analytics-data.ts).
   ============================================================ */

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { SegmentControl } from "@/components/fincaree/segment-control";
import { TOPIC_LABEL } from "@/components/client-suggestions/content-data";
import { ChannelLogo } from "./ChannelLogo";
import { detail } from "./analytics-data";
import { CHANNELS, MIN_REACH, type SamplePost, channelName, engagementRate } from "./growth-data";

type By = "result" | "channel" | "topic";
interface Group { key: string; title: string; hint?: string; posts: SamplePost[]; tone?: string }

const num = (n: number) => n.toLocaleString("en-IN");
const per1k = (p: SamplePost) => (p.reach ? (detail(p).leads / p.reach) * 1000 : 0);
const enough = (p: SamplePost) => p.reach >= MIN_REACH.all;
const sum = (ps: SamplePost[], f: (p: SamplePost) => number) => ps.reduce((n, p) => n + f(p), 0);

function group(posts: SamplePost[], by: By): Group[] {
  const sorted = [...posts].sort((a, b) => detail(b).clients - detail(a).clients || detail(b).leads - detail(a).leads || engagementRate(b) - engagementRate(a));
  if (by === "channel") {
    return CHANNELS.map((c) => ({ key: c.id, title: c.name, posts: sorted.filter((p) => p.channelId === c.id) })).filter((g) => g.posts.length);
  }
  if (by === "topic") {
    const topics = [...new Set(sorted.map((p) => p.topic))];
    return topics
      .map((t) => ({ key: t, title: TOPIC_LABEL[t], posts: sorted.filter((p) => p.topic === t) }))
      .sort((a, b) => sum(b.posts, (p) => detail(p).leads) - sum(a.posts, (p) => detail(p).leads));
  }
  const rank = sorted.filter(enough);
  return [
    { key: "clients", title: "Bringing clients", hint: "Make more like these.", tone: "bg-[var(--bg-status-success-subtle)] text-[var(--text-status-success)]", posts: rank.filter((p) => detail(p).clients > 0) },
    { key: "leads", title: "Bringing leads", hint: "Booking calls, not yet clients. Follow up on these leads.", tone: "bg-[var(--bg-brand-subtle)] text-[var(--text-brand-primary)]", posts: rank.filter((p) => detail(p).clients === 0 && detail(p).leads > 0) },
    { key: "none", title: "Seen, but no leads yet", hint: "People watch, nobody books. Try a clearer call to action.", tone: "bg-[var(--bg-status-warning-subtle)] text-[var(--text-status-warning)]", posts: rank.filter((p) => detail(p).leads === 0) },
    { key: "early", title: "Too early to judge", hint: `Under ${MIN_REACH.all} viewers, so the rates mean little. Check again later.`, tone: "bg-[var(--bg-secondary)] text-[var(--text-tertiary)]", posts: sorted.filter((p) => !enough(p)) },
  ].filter((g) => g.posts.length);
}

export function PostsTable({ posts }: { posts: SamplePost[] }) {
  const [by, setBy] = useState<By>("result");
  const [folded, setFolded] = useState<Set<string>>(new Set());
  const groups = group(posts, by);
  const toggle = (k: string) => setFolded((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const heads = ["Post", "Viewers", "Engagement", "Leads per 1,000 viewers", "Leads", "Clients"];

  return (
    <section aria-label="All posts" className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">All posts</h2>
          <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{posts.length} posts, grouped so you can see what to repeat and what to change.</p>
        </div>
        <SegmentControl
          size="sm"
          aria-label="Group posts by"
          value={by}
          onChange={(v) => { setBy(v as By); setFolded(new Set()); }}
          options={[{ value: "result", label: "Result" }, { value: "channel", label: "Channel" }, { value: "topic", label: "Topic" }]}
        />
      </div>

      <div className="overflow-x-auto border-t border-[var(--border-tertiary)]">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-tertiary)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
              {heads.map((h, i) => <th key={h} scope="col" className={cn("px-5 py-2.5 font-semibold", i > 0 && "text-right")}>{h}</th>)}
            </tr>
          </thead>
          {groups.map((g) => {
            const open = !folded.has(g.key);
            const leads = sum(g.posts, (p) => detail(p).leads);
            const clients = sum(g.posts, (p) => detail(p).clients);
            return (
              <tbody key={g.key} className="border-b border-[var(--border-tertiary)] last:border-b-0">
                <tr className="bg-[var(--bg-secondary)]">
                  <th scope="colgroup" colSpan={heads.length} className="p-0 text-left font-normal">
                    <button type="button" onClick={() => toggle(g.key)} aria-expanded={open} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-5 py-2.5 text-left">
                      <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" className={cn("shrink-0 text-[var(--icon-secondary)] transition-transform", !open && "-rotate-90")} />
                      {by === "channel" && <ChannelLogo id={g.key as never} size={16} />}
                      <span className="text-sm font-semibold text-[var(--text-primary)]">{g.title}</span>
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", g.tone ?? "bg-[var(--bg-primary)] text-[var(--text-tertiary)]")}>{g.posts.length} {g.posts.length === 1 ? "post" : "posts"}</span>
                      <span className="text-xs text-[var(--text-tertiary)]">{g.hint ? `${g.hint} ` : ""}{leads} {leads === 1 ? "lead" : "leads"} · {clients} {clients === 1 ? "client" : "clients"}</span>
                    </button>
                  </th>
                </tr>
                {open && g.posts.map((p) => {
                  const d = detail(p);
                  const ok = enough(p);
                  return (
                    <tr key={p.id} className="border-t border-[var(--border-tertiary)]">
                      <td className="px-5 py-3">
                        <p className="flex items-center gap-2 font-semibold text-[var(--text-primary)]"><ChannelLogo id={p.channelId} size={16} />{p.title}</p>
                        <p className="text-xs text-[var(--text-tertiary)]">{[by !== "channel" && channelName(p.channelId), p.format, by !== "topic" && TOPIC_LABEL[p.topic]].filter(Boolean).join(" · ")}</p>
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-[var(--text-secondary)]">{num(p.reach)}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-[var(--text-secondary)]">{ok ? `${engagementRate(p).toFixed(1)}%` : "—"}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-[var(--text-secondary)]">{ok ? per1k(p).toFixed(1) : "—"}</td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums text-[var(--text-primary)]">{d.leads}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-[var(--text-secondary)]">{d.clients}</td>
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
        </table>
      </div>
    </section>
  );
}
