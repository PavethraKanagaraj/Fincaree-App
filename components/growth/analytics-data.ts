/* ============================================================
   Performance Analytics data: what each post did, and who it brought in.

   Fincaree would pull the raw numbers from LinkedIn, Instagram and
   YouTube (impressions, views, watch time, likes, dislikes, shares,
   comments, link clicks) and match leads and clients back to the post
   they came from through a tracked link. Here that is invented sample
   data, keyed by the post ids in growth-data.ts.

   Words, used the same way everywhere:
     viewers   anyone who saw, watched or followed a post on social media
     lead      a viewer who booked a discovery call
     client    a lead who took a plan
   The raw platform numbers are boiled down to three plain questions:
     Attention   did viewers see it, and watch it?
     Interest    did viewers react well to it?
     Action      did it bring leads, and did leads become clients?
   ============================================================ */

import { type ChannelId, SAMPLE_POSTS, type SamplePost, channelName } from "./growth-data";
import { TOPIC_LABEL } from "@/components/client-suggestions/content-data";

export const AGES = ["25–34", "35–44", "45–54", "55+"] as const;
export const GROUPS = ["Salaried", "Business owners", "Professionals", "Retired"] as const;
export const PLANS = ["Platinum", "Gold", "Silver"] as const;
export type Plan = (typeof PLANS)[number];

type Four = [number, number, number, number];
type Three = [number, number, number];

export interface PostDetail {
  impressions: number;
  /** Video only. */
  views?: number;
  /** Video only: share of the video people watched, on average. */
  avgWatchPct?: number;
  likes: number;
  dislikes: number;
  shares: number;
  comments: number;
  leads: number;
  clients: number;
  /** Counts in AGES order and GROUPS order. */
  leadAge: Four;
  leadGroup: Four;
  clientAge: Four;
  clientGroup: Four;
  /** Counts in PLANS order. */
  plans: Three;
}

const none: Four = [0, 0, 0, 0];

export const POST_DETAIL: Record<string, PostDetail> = {
  s1: { impressions: 1980, likes: 74, dislikes: 2, shares: 11, comments: 12, leads: 4, clients: 2, leadAge: [0, 1, 2, 1], leadGroup: [1, 1, 1, 1], clientAge: [0, 1, 1, 0], clientGroup: [1, 0, 0, 1], plans: [1, 1, 0] },
  s2: { impressions: 1310, likes: 31, dislikes: 1, shares: 4, comments: 7, leads: 2, clients: 1, leadAge: [0, 1, 1, 0], leadGroup: [0, 1, 1, 0], clientAge: [0, 1, 0, 0], clientGroup: [0, 1, 0, 0], plans: [0, 1, 0] },
  s3: { impressions: 880, likes: 16, dislikes: 1, shares: 2, comments: 3, leads: 0, clients: 0, leadAge: none, leadGroup: none, clientAge: none, clientGroup: none, plans: [0, 0, 0] },
  s4: { impressions: 4600, views: 3200, avgWatchPct: 38, likes: 150, dislikes: 3, shares: 21, comments: 15, leads: 1, clients: 0, leadAge: [1, 0, 0, 0], leadGroup: [1, 0, 0, 0], clientAge: none, clientGroup: none, plans: [0, 0, 0] },
  s5: { impressions: 2100, likes: 58, dislikes: 2, shares: 10, comments: 8, leads: 1, clients: 0, leadAge: [0, 1, 0, 0], leadGroup: [1, 0, 0, 0], clientAge: none, clientGroup: none, plans: [0, 0, 0] },
  s6: { impressions: 70, likes: 3, dislikes: 0, shares: 0, comments: 1, leads: 0, clients: 0, leadAge: none, leadGroup: none, clientAge: none, clientGroup: none, plans: [0, 0, 0] },
  s7: { impressions: 1050, views: 640, avgWatchPct: 54, likes: 40, dislikes: 2, shares: 8, comments: 11, leads: 3, clients: 2, leadAge: [0, 0, 1, 2], leadGroup: [1, 0, 0, 2], clientAge: [0, 0, 0, 2], clientGroup: [0, 0, 0, 2], plans: [1, 1, 0] },
  s8: { impressions: 700, views: 380, avgWatchPct: 31, likes: 16, dislikes: 3, shares: 2, comments: 4, leads: 0, clients: 0, leadAge: none, leadGroup: none, clientAge: none, clientGroup: none, plans: [0, 0, 0] },
};

/** The 30 days before, per channel (invented), so the funnel can show up and down. */
const PREVIOUS: Partial<Record<ChannelId, { reach: number; interactions: number; clicks: number; leads: number; clients: number }>> = {
  linkedin: { reach: 2380, interactions: 138, clicks: 70, leads: 4, clients: 2 },
  instagram: { reach: 2700, interactions: 300, clicks: 61, leads: 2, clients: 1 },
  youtube: { reach: 1290, interactions: 70, clicks: 30, leads: 1, clients: 1 },
};

export const detail = (p: SamplePost): PostDetail => POST_DETAIL[p.id];

const sum = <T,>(rows: T[], f: (r: T) => number) => rows.reduce((n, r) => n + f(r), 0);
const addFour = (rows: Four[]): Four => [0, 1, 2, 3].map((i) => sum(rows, (r) => r[i])) as Four;
const addThree = (rows: Three[]): Three => [0, 1, 2].map((i) => sum(rows, (r) => r[i])) as Three;

export function funnel(posts: SamplePost[]) {
  const d = posts.map(detail);
  return {
    reach: sum(posts, (p) => p.reach),
    engaged: sum(posts, (p) => p.interactions),
    clicks: sum(posts, (p) => p.clicks),
    leads: sum(d, (x) => x.leads),
    clients: sum(d, (x) => x.clients),
    impressions: sum(d, (x) => x.impressions),
    likes: sum(d, (x) => x.likes),
    dislikes: sum(d, (x) => x.dislikes),
    leadAge: addFour(d.map((x) => x.leadAge)),
    leadGroup: addFour(d.map((x) => x.leadGroup)),
    clientAge: addFour(d.map((x) => x.clientAge)),
    clientGroup: addFour(d.map((x) => x.clientGroup)),
    plans: addThree(d.map((x) => x.plans)),
  };
}

export function previousFunnel(ids: ChannelId[]) {
  const rows = ids.map((id) => PREVIOUS[id]).filter((r): r is NonNullable<typeof r> => Boolean(r));
  return { reach: sum(rows, (r) => r.reach), engaged: sum(rows, (r) => r.interactions), clicks: sum(rows, (r) => r.clicks), leads: sum(rows, (r) => r.leads), clients: sum(rows, (r) => r.clients) };
}

/* ---- Three plain questions per channel ---- */

export type Verdict = "strong" | "average" | "weak";

/** Strong or weak is judged against the average across channels, not against a made-up benchmark. */
const verdict = (value: number, avg: number): Verdict => (avg === 0 ? "average" : value >= avg * 1.15 ? "strong" : value <= avg * 0.85 ? "weak" : "average");

export interface ChannelScore {
  id: ChannelId;
  name: string;
  attention: { verdict: Verdict; line: string };
  interest: { verdict: Verdict; line: string };
  action: { verdict: Verdict; line: string };
  leads: number;
  clients: number;
}

const num = (n: number) => n.toLocaleString("en-IN");

export function channelScores(ids: ChannelId[]): ChannelScore[] {
  const rows = ids.map((id) => {
    const posts = SAMPLE_POSTS.filter((p) => p.channelId === id);
    const f = funnel(posts);
    const d = posts.map(detail);
    const videos = d.filter((x) => x.views !== undefined);
    const views = sum(videos, (x) => x.views ?? 0);
    const watch = videos.length ? sum(videos, (x) => (x.avgWatchPct ?? 0) * (x.views ?? 0)) / (views || 1) : undefined;
    return { id, posts, f, views, watch, perPost: f.reach / posts.length, rate: (f.engaged / f.reach) * 100, positive: (f.likes / Math.max(f.likes + f.dislikes, 1)) * 100, perK: (f.leads / f.reach) * 1000 };
  });
  const avg = (g: (r: (typeof rows)[number]) => number) => sum(rows, g) / rows.length;
  const avgReach = avg((r) => r.perPost), avgRate = avg((r) => r.rate), avgPerK = avg((r) => r.perK);
  return rows.map((r) => ({
    id: r.id,
    name: channelName(r.id),
    attention: { verdict: verdict(r.perPost, avgReach), line: `${num(r.f.impressions)} impressions${r.watch !== undefined ? ` · watched ${Math.round(r.watch)}% on average` : ""}` },
    interest: { verdict: verdict(r.rate, avgRate), line: `${r.rate.toFixed(1)}% of viewers reacted · ${Math.round(r.positive)}% positive` },
    action: { verdict: verdict(r.perK, avgPerK), line: `${r.perK.toFixed(1)} leads per 1,000 viewers` },
    leads: r.f.leads,
    clients: r.f.clients,
  }));
}

/* ---- Content by channel: where leads come from ---- */

export function contentByChannel(ids: ChannelId[]) {
  const topics = [...new Set(SAMPLE_POSTS.map((p) => p.topic))];
  return topics
    .map((topic) => ({
      topic,
      label: TOPIC_LABEL[topic],
      cells: ids.map((id) => {
        const posts = SAMPLE_POSTS.filter((p) => p.topic === topic && p.channelId === id);
        const f = funnel(posts);
        return { id, posts: posts.length, reach: f.reach, leads: f.leads, clients: f.clients, perK: f.reach ? (f.leads / f.reach) * 1000 : 0 };
      }),
    }))
    .sort((a, b) => sum(b.cells, (c) => c.leads) - sum(a.cells, (c) => c.leads));
}

/* ---- What to do next ---- */

export interface Recommendation {
  id: string;
  kind: "create" | "target" | "fix";
  title: string;
  why: string;
}

/** Plain rules over the numbers above. Not a live model, and the sample is small. */
export function recommendations(ids: ChannelId[]): Recommendation[] {
  const out: Recommendation[] = [];
  const grid = contentByChannel(ids);
  const cells = grid.flatMap((row) => row.cells.map((c) => ({ ...c, topic: row.topic, label: row.label })));

  const best = [...cells].filter((c) => c.reach >= 500 && c.leads > 0).sort((a, b) => b.perK - a.perK)[0];
  if (best) {
    out.push({
      id: "best",
      kind: "create",
      title: `Make more ${best.label.toLowerCase()} content for ${channelName(best.id)}`,
      why: `It brought ${best.leads} ${best.leads === 1 ? "lead" : "leads"} (booked a discovery call) and ${best.clients} ${best.clients === 1 ? "client" : "clients"} from ${num(best.reach)} viewers, the most for its reach (${best.perK.toFixed(1)} per 1,000).`,
    });
  }

  const all = funnel(SAMPLE_POSTS);
  const topAge = AGES.map((a, i) => ({ a, leads: all.leadAge[i], clients: all.clientAge[i] })).sort((x, y) => y.leads - x.leads)[0];
  const topGroup = GROUPS.map((g, i) => ({ g, leads: all.leadGroup[i], clients: all.clientGroup[i] })).sort((x, y) => y.leads - x.leads)[0];
  out.push({
    id: "audience",
    kind: "target",
    title: `Aim at ${topAge.a} year olds, especially ${topGroup.g.toLowerCase()}`,
    why: `${topAge.leads} of ${all.leads} leads who booked a call are ${topAge.a}, and ${topGroup.leads} are ${topGroup.g.toLowerCase()}. Write for their questions and the places they spend time.`,
  });

  const plan = PLANS.map((p, i) => ({ p, n: all.plans[i] })).sort((x, y) => y.n - x.n)[0];
  const planSource = ids
    .map((id) => ({ id, n: funnel(SAMPLE_POSTS.filter((p) => p.channelId === id)).plans[PLANS.indexOf(plan.p)] }))
    .sort((x, y) => y.n - x.n)[0];
  if (plan.n > 0) {
    out.push({
      id: "plan",
      kind: "target",
      title: `${plan.p} clients mostly come from ${channelName(planSource.id)}`,
      why: `${planSource.n} of your ${plan.n} ${plan.p} ${plan.n === 1 ? "client" : "clients"} found you there. Keep it up to bring in more.`,
    });
  }

  const weak = [...cells].filter((c) => c.reach >= 900 && c.perK <= 2).sort((a, b) => b.reach - a.reach)[0];
  if (weak) {
    out.push({
      id: "weak",
      kind: "fix",
      title: `${weak.label} on ${channelName(weak.id)} gets viewers but few leads`,
      why: `${num(weak.reach)} viewers, ${weak.leads} ${weak.leads === 1 ? "lead" : "leads"}. Add a clear next step, such as a discovery call link, or put the effort into a topic that converts.`,
    });
  }
  return out;
}
