/* ============================================================
   Finny on the Growth page — replies

   No AI model is connected. A question is matched to one of a few
   topics by its words, and answered from what the page already
   knows: the content library, the schedule, setup and the SAMPLE
   results. Anything else gets an honest "I can't answer that".

   Finny's limits (see components/finny/ai-pattern.tsx) hold here:
   it observes, explains, recommends and prepares. It never
   publishes, schedules or approves, and it gives no stock, fund
   or return advice. Those two checks run first.
   ============================================================ */

import { type ContentItem, TOPIC_LABEL, type Topic } from "@/components/client-suggestions/content-data";
import { audienceOf } from "@/components/client-suggestions/delivery-data";
import { CHANNELS, MIN_REACH, SAMPLE_POSTS, buildIdeas, channelName, engagementRate, pauseReason, profileComplete, publicBlock, totals } from "./growth-data";
import { type GrowthState } from "./growth-store";

export type GrowthTab = "channels" | "publish" | "insights" | "ideas" | "campaigns";

export type FinnyAction =
  | { label: string; tab: GrowthTab }
  | { label: string; publishItemId: string }
  | { label: string; href: string };

export interface FinnyReply {
  text: string;
  points?: string[];
  /** What the answer rests on. */
  basis?: string;
  /** A prepared outline the advisor can copy. */
  draft?: string;
  actions?: FinnyAction[];
}

export const SUGGESTED_QUESTIONS = [
  "What should I post next?",
  "How are my posts doing?",
  "What needs approval?",
  "What’s on my schedule?",
  "Draft a post about retirement",
];

const SAMPLE_BASIS = "From sample results, not your accounts.";

const has = (q: string, pattern: RegExp) => pattern.test(q);

const TOPIC_WORDS: [Topic, RegExp][] = [
  ["retirement", /retire|pension/],
  ["emergency-fund", /emergency|rainy day/],
  ["tax-planning", /\btax/],
  ["insurance", /insurance|cover\b/],
  ["home-purchase", /home|house/],
  ["child-education", /education|child|college/],
  ["investment-basics", /invest/],
  ["financial-planning", /planning|first meeting|advice/],
];

export function finnyReply(question: string, items: ContentItem[], growth: GrowthState): FinnyReply {
  const q = question.toLowerCase();

  /* 1. Advice and promises: never. */
  if (has(q, /(which|what) (stock|share|fund|mutual fund|scheme)|stock tip|multibagger|should i (buy|sell)|buy or sell|price target|guarantee|assured return|promise.*return|best (stock|fund|scheme)/)) {
    return {
      text: "I can’t suggest stocks, funds or schemes, or write anything that promises returns. For public posts, keep to general education and have it checked.",
      actions: [{ label: "See content ideas", tab: "ideas" }],
    };
  }

  /* 2. Acting for the advisor: never. */
  if (has(q, /^(please )?(publish|post|schedule|approve|send|connect)\b|(can|will|could) you (publish|post|schedule|approve|send|connect)|(publish|post|schedule|approve|send) (it|this|that|them) for me/)) {
    return {
      text: "I can’t publish, schedule, approve or connect accounts. Those are your decisions. I can take you to the right place.",
      actions: [{ label: "Go to Publish", tab: "publish" }, { label: "Open Content Management", href: "/content-management" }],
    };
  }

  /* 3. A draft outline. */
  if (has(q, /draft|write|caption|outline/)) {
    const match = TOPIC_WORDS.find(([, pattern]) => pattern.test(q));
    if (!match) return { text: "Which topic should the outline cover? For example: “Draft a post about retirement”." };
    const topic = TOPIC_LABEL[match[0]].toLowerCase();
    return {
      text: `Here’s a starting outline on ${topic}. It’s a fill-in template, not finished wording.`,
      draft: `Headline: One question to ask yourself about ${topic}\n\n1. Why this matters: [one or two general sentences]\n2. Questions to think about: [three questions, no products]\n3. A common misunderstanding: [explain it plainly]\n\nNext step: Book a discovery call to talk about your situation.\n\nGeneral education only. This is not a personal recommendation.`,
      basis: "AI Draft. Add it in Content Management as Public content and get it approved before posting.",
      actions: [{ label: "Open Content Management", href: "/content-management" }],
    };
  }

  /* 4. Approval and compliance. */
  if (has(q, /approv|compliance|pending|waiting|check|blocked|can.?t post/)) {
    const waiting = items.filter((i) => audienceOf(i) === "public" && publicBlock(i));
    const ready = items.filter((i) => audienceOf(i) === "public" && !publicBlock(i)).length;
    return {
      text: waiting.length ? `${waiting.length} public item${waiting.length === 1 ? " is" : "s are"} not ready to post. ${ready} ${ready === 1 ? "is" : "are"} approved.` : `No public items are waiting. ${ready} ${ready === 1 ? "is" : "are"} approved.`,
      points: waiting.map((i) => `${i.title}: ${publicBlock(i)}`),
      basis: "From your content library. “Approved” is the library’s status, not my compliance opinion.",
      actions: waiting.slice(0, 2).map((i) => ({ label: `Review “${i.title}”`, href: `/content-management?open=${i.id}` })),
    };
  }

  /* 5. What to post next. Before the schedule, so "what should I schedule next" lands here. */
  if (has(q, /post next|schedule next|what.*post|idea|suggest|recommend|next content|what should/)) {
    const ideas = buildIdeas(items, growth.posts).slice(0, 3);
    if (ideas.length === 0) return { text: "I don’t have a suggestion right now." };
    const first = ideas[0];
    return {
      text: "Here’s what I’d look at next.",
      points: ideas.map((i) => `${i.title}. ${i.why}`),
      basis: first.basis,
      actions: ["publishItemId" in first.action ? { label: "Schedule the first one", publishItemId: first.action.publishItemId } : first.action, { label: "See all ideas", tab: "ideas" }],
    };
  }

  /* 6. The schedule. */
  if (has(q, /\bschedule[d]?\b.*\?|my schedule|scheduled|calendar|upcoming|paused|going out/)) {
    if (growth.posts.length === 0) return { text: "Nothing is scheduled yet.", actions: [{ label: "Go to Publish", tab: "publish" }] };
    const rows = [...growth.posts].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
    const paused = rows.filter((p) => pauseReason(p, items, growth.channels, growth.profile)).length;
    return {
      text: `You have ${rows.length} scheduled post${rows.length === 1 ? "" : "s"}${paused ? `, ${paused} paused` : ""}.`,
      points: rows.slice(0, 5).map((p) => {
        const why = pauseReason(p, items, growth.channels, growth.profile);
        return `${items.find((i) => i.id === p.itemId)?.title ?? "Removed content"} · ${channelName(p.channelId)} · ${p.date} ${p.time}${why ? ` · Paused: ${why}` : ""}`;
      }),
      basis: "Planned only. Nothing is published in this prototype.",
      actions: [{ label: "Go to Publish", tab: "publish" }],
    };
  }

  /* 7. Results. */
  if (has(q, /how.*(doing|perform)|insight|result|reach|engage|channel.*best|best.*(channel|post)|which channel|top post|leads?\b|calls?\b/)) {
    const perChannel = CHANNELS.map((c) => ({ name: c.name, ...totals(SAMPLE_POSTS.filter((p) => p.channelId === c.id)) })).filter((c) => c.reach > 0);
    const byCalls = [...perChannel].sort((a, b) => b.bookings - a.bookings)[0];
    const top = SAMPLE_POSTS.filter((p) => p.reach >= MIN_REACH.all).sort((a, b) => engagementRate(b) - engagementRate(a))[0];
    return {
      text: `In the sample results, ${byCalls.name} brought the most booked calls (${byCalls.bookings}). “${top.title}” had the highest engagement rate (${engagementRate(top).toFixed(1)}%).`,
      points: perChannel.map((c) => `${c.name}: ${c.reach.toLocaleString("en-IN")} reach · ${c.rate.toFixed(1)}% engagement · ${c.bookings} calls`),
      basis: `${SAMPLE_BASIS} The numbers are too small to prove what works.`,
      actions: [{ label: "Open Insights", tab: "insights" }],
    };
  }

  /* 8. Setting up. */
  if (has(q, /set ?up|start|connect|account|channel|linkedin|instagram|youtube|facebook|whatsapp|registration|sebi/)) {
    const added = CHANNELS.filter((c) => growth.channels[c.id]).map((c) => c.name);
    return {
      text: added.length ? `You’ve added ${added.join(", ")}. None is connected to its platform in this prototype.` : "Create the business account on the platform, then add it under Channels. Never enter a password here.",
      points: [
        profileComplete(growth.profile) ? "Registration details: added" : "Registration details: still needed",
        added.length ? "Social account: added" : "Social account: still needed",
      ],
      basis: "Check current SEBI and platform requirements. I can’t confirm that your profiles meet them.",
      actions: [{ label: "Go to Channels", tab: "channels" }],
    };
  }

  return { text: "I can’t answer that here yet. I can help with what to post next, your sample results, approvals, your schedule, setting up accounts, or a draft outline." };
}
