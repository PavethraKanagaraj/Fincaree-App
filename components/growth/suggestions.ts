/* ============================================================
   Finny's suggestions: what to create, edit or send, and to whom.

   One list. Each suggestion names the action, the audience (a list of
   leads or clients, or the public) and the signal behind it. The
   signals are things the app already holds:
     leads    the worries Finny reads in meeting and conversion notes
     clients  goals, engagement, reviews due
     library  what is approved, what needs fixes
     results  the topic that brings calls (sample data)
   Fixed rules, not a live model. Lead notes, client details and results
   are sample data.
   ============================================================ */

import { CLIENTS, TOPIC_LABEL, type Client, type ContentItem, type Topic } from "@/components/client-suggestions/content-data";
import { audienceOf, contentStatus } from "@/components/client-suggestions/delivery-data";
import { PIPELINE_LEADS } from "@/components/leads/pipeline-data";
import { contentGaps, readLeads } from "@/components/leads/finny-conversion-data";
import { MIN_REACH, publicBlock, topicStats } from "./growth-data";

export type SuggestionAction = "create" | "edit" | "send";
export type AudienceKind = "leads" | "clients" | "public";

export interface Suggestion {
  id: string;
  action: SuggestionAction;
  title: string;
  audience: { kind: AudienceKind; label: string; names: string[] };
  why: string;
  /** What it rests on, so the advisor can judge how far to trust it. */
  basis: string;
  cta:
    | { kind: "review-leads"; label: string }
    | { kind: "link"; label: string; href: string }
    | { kind: "schedule"; label: string; itemId: string };
}

const CREATE_HREF = "/content-management";
const open = (id: string) => `/content-management?open=${id}`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const lower = (t: Topic) => TOPIC_LABEL[t].toLowerCase();

/** Most common primary goal in a group, with the clients who share it. */
function topGoal(clients: Client[]): { topic: Topic; group: Client[] } | null {
  const counts = new Map<Topic, Client[]>();
  clients.forEach((c) => counts.set(c.primaryGoal, [...(counts.get(c.primaryGoal) ?? []), c]));
  const best = [...counts.entries()].sort((a, b) => b[1].length - a[1].length)[0];
  return best ? { topic: best[0], group: best[1] } : null;
}

export function buildSuggestions(items: ContentItem[]): Suggestion[] {
  const out: Suggestion[] = [];
  const approved = (topic: Topic, to: AudienceKind) => items.find((i) => i.topic === topic && audienceOf(i) === to && contentStatus(i) === "approved");

  /* ---- Leads: send what answers a worry ---- */
  const read = readLeads(PIPELINE_LEADS);
  for (const t of read.themes.filter((x) => x.covered)) {
    out.push({
      id: `lead-send-${t.theme.id}`,
      action: "send",
      title: `Send your library’s answer on “${t.theme.short.toLowerCase()}” to ${plural(t.leads.length, "lead")}`,
      audience: { kind: "leads", label: plural(t.leads.length, "lead"), names: t.leads.map((l) => l.name) },
      why: `${t.theme.label}. Your notes and keywords after the discovery call point to it.`,
      basis: "From your meeting notes, conversion notes and keywords. Accept, change or reject each piece before it goes.",
      cta: { kind: "review-leads", label: "Review and send" },
    });
  }

  /* ---- Leads: a worry nothing in the library answers ---- */
  for (const g of contentGaps(PIPELINE_LEADS)) {
    out.push({
      id: `lead-create-${g.theme.id}`,
      action: "create",
      title: `Create “${g.suggestion.title}”`,
      audience: { kind: "leads", label: plural(g.leads.length, "lead"), names: g.leads.map((l) => l.name) },
      why: `${g.theme.label}, and nothing approved in your library answers it.`,
      basis: g.suggestion.brief,
      cta: { kind: "link", label: "Create in Content", href: CREATE_HREF },
    });
  }

  /* ---- Clients ---- */
  const segments: { id: string; people: Client[]; why: (topic: string) => string; title: (t: string, n: number) => string }[] = [
    { id: "quiet", people: CLIENTS.filter((c) => c.engagement === "needs-attention" || c.engagement === "inactive"), why: (t: string) => `They have gone quiet and their main goal is ${t}.`, title: (t: string, n: number) => `Re-engage ${plural(n, "client")} with ${t}` },
    { id: "off-track", people: CLIENTS.filter((c) => c.advisoryContext.includes("goal-off-track")), why: (t: string) => `Their ${t} goal is off track.`, title: (t: string, n: number) => `Help ${plural(n, "client")} get their ${t} back on track` },
    { id: "review", people: CLIENTS.filter((c) => c.advisoryContext.includes("review-due") && c.nextReviewInDays <= 14), why: (t: string) => `A review is due within two weeks and ${t} is their main goal.`, title: (t: string, n: number) => `Prepare ${plural(n, "client")} for their ${t} review` },
  ];
  for (const seg of segments) {
    const top = topGoal(seg.people);
    if (!top) continue;
    const t = lower(top.topic);
    const names = top.group.map((c) => c.name);
    const piece = approved(top.topic, "clients");
    const audience = { kind: "clients" as const, label: plural(names.length, "client"), names };
    out.push(
      piece
        ? {
            id: `client-send-${seg.id}`,
            action: "send",
            title: `${seg.title(t, names.length)}: send “${piece.title}”`,
            audience,
            why: seg.why(t),
            basis: "From client goals, engagement and review dates. The piece is approved for clients.",
            cta: { kind: "link", label: "Assign in Content", href: open(piece.id) },
          }
        : {
            id: `client-create-${seg.id}`,
            action: "create",
            title: `Create a client piece on ${t}`,
            audience,
            why: `${seg.why(t)} Nothing approved for clients covers it.`,
            basis: "From client goals, engagement and review dates, and your library.",
            cta: { kind: "link", label: "Create in Content", href: CREATE_HREF },
          }
    );
  }

  /* ---- Library: fix what is stuck ---- */
  for (const item of items.filter((i) => audienceOf(i) !== "public" && contentStatus(i) === "needs-fixes").slice(0, 2)) {
    out.push({
      id: `edit-${item.id}`,
      action: "edit",
      title: `Edit “${item.title}”`,
      audience: { kind: audienceOf(item) === "leads" ? "leads" : "clients", label: `Written for ${audienceOf(item)}`, names: [] },
      why: "It has open flags, so it can’t be sent until they are fixed.",
      basis: "From your library’s review status.",
      cta: { kind: "link", label: "Edit in Content", href: open(item.id) },
    });
  }
  for (const item of items.filter((i) => audienceOf(i) === "public" && contentStatus(i) !== "approved").slice(0, 1)) {
    out.push({
      id: `edit-public-${item.id}`,
      action: "edit",
      title: `Finish “${item.title}” for public posting`,
      audience: { kind: "public", label: "Public followers", names: [] },
      why: "It is written for the public but can’t be posted until it is approved.",
      basis: `From your library: ${publicBlock(item) ?? "not approved"}.`,
      cta: { kind: "link", label: "Review in Content", href: open(item.id) },
    });
  }

  /* ---- Public: the topic that brings calls ---- */
  const best = topicStats().filter((t) => t.reach >= MIN_REACH.all && t.bookings > 0)[0];
  if (best) {
    const ready = items.find((i) => i.topic === best.topic && audienceOf(i) === "public" && !publicBlock(i));
    out.push(
      ready
        ? { id: "public-send", action: "send", title: `Post “${ready.title}”`, audience: { kind: "public", label: "Public followers", names: [] }, why: `${TOPIC_LABEL[best.topic]} brought the most discovery calls for its reach.`, basis: `Sample results: ${best.bookings} calls from ${best.reach.toLocaleString("en-IN")} viewers. Too few to be sure.`, cta: { kind: "schedule", label: "Schedule it", itemId: ready.id } }
        : { id: "public-create", action: "create", title: `Create another public piece on ${lower(best.topic)}`, audience: { kind: "public", label: "Public followers", names: [] }, why: `${TOPIC_LABEL[best.topic]} brought the most discovery calls for its reach.`, basis: `Sample results: ${best.bookings} calls from ${best.reach.toLocaleString("en-IN")} viewers. Too few to be sure.`, cta: { kind: "link", label: "Create in Content", href: CREATE_HREF } }
    );
  }

  return out;
}
