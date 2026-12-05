/* ============================================================
   Content Finny suggests sharing with a lead, to build trust and
   help them decide: before the discovery call, and as they decide.

   Every piece is a real item in the content library (the Content
   Management page), and its link opens that item there. Finny only
   suggests items that are published or scheduled and approved for use. A paid webinar is one of
   the advisor's own workshops: the lead pays the advisor, and the
   fee below is the advisor's to set (the library has no fee field).

   PROTOTYPE. Nothing is sent; the advisor reviews first.
   ============================================================ */

import { CONTENT_ITEMS, LEARNING_FORMAT_LABEL, type ContentItem } from "@/components/client-suggestions/content-data";
import type { PipelineLead } from "./pipeline-data";
import { themeOf, type ThemeId } from "./hesitation-themes";

export type ContentKind = "article" | "video" | "webinar";

export interface LeadContent {
  /** The content library item's id. */
  id: string;
  /** Drives the icon. */
  kind: ContentKind;
  /** What it is, as the library names it: Video, PDF, Online workshop. */
  label: string;
  title: string;
  /** Where the item lives: the Content Management page, opened on this item. */
  url: string;
  /** Rupees the lead pays the advisor; unset means free. */
  price?: number;
  /** When a workshop runs. */
  when?: string;
  /** Why this one, for this lead. */
  why: string;
}

/** What the advisor charges for a workshop. The library holds no fee, so these are the advisor's own. */
const WORKSHOP_FEE: Record<string, number> = { "ct-110": 499, "ct-014": 499, "ct-019": 299 };

/** Ready to share: published or scheduled, and approved for use by the advisor. Unapproved items are never suggested. */
const usable = (i: ContentItem) => (i.publication === "published" || i.publication === "scheduled") && i.compliance.status === "approved-for-use";
const ITEMS = new Map(CONTENT_ITEMS.map((i) => [i.id, i]));

function fromItem(item: ContentItem, why: string): LeadContent {
  const base = { id: item.id, title: item.title, url: `/content-management?open=${item.id}`, why };
  if (item.category === "workshop") {
    return { ...base, kind: "webinar", label: item.mode === "online" ? "Online workshop" : "In-person workshop", when: item.scheduledFor, price: WORKSHOP_FEE[item.id] };
  }
  if (item.category === "simulation") return { ...base, kind: "article", label: "Simulation" };
  return { ...base, kind: item.format === "video" ? "video" : "article", label: LEARNING_FORMAT_LABEL[item.format] };
}

/** A library item as a suggestion, or null if it is missing or not ready to share. */
function pick(id: string, why: string): LeadContent | null {
  const item = ITEMS.get(id);
  return item && usable(item) ? fromItem(item, why) : null;
}

/** Everything in the library the advisor can share. The picker in Finny offers these. */
export const LIBRARY: LeadContent[] = CONTENT_ITEMS.filter(usable).map((i) => fromItem(i, "From your library"));
const BY_ID = new Map(LIBRARY.map((c) => [c.id, c]));
export const contentById = (id: string) => BY_ID.get(id);

/* Before the call, matched to the lead's goal. */
const BEFORE_CALL: Record<string, string> = { "Retirement": "ct-017", "Buy a home": "ct-115", "Wealth building": "ct-101", "Child's education": "ct-113" };
const BEFORE_CALL_DEFAULT = "ct-108";
/* After the call, for a lead we have not heard back from. */
const AFTER_CALL: Record<string, string> = { "Retirement": "ct-117", "Buy a home": "ct-108", "Wealth building": "ct-001", "Child's education": "ct-009" };
const AFTER_CALL_DEFAULT = "ct-109";

/** Library items that answer a worry, best first. An empty list is a gap: nothing to send, something to create. */
const THEME_CONTENT: Partial<Record<ThemeId, string[]>> = {
  /* No approved piece explains fees yet: "What Happens in a First Advice Meeting" (ct-118) does, but is not approved. */
  cost: [],
  safety: ["ct-014", "ct-111"],
  budget: ["ct-115", "ct-102"],
  timing: ["ct-001"],
  value: ["ct-108"],
};
const THEME_WHY: Record<ThemeId, string> = {
  cost: "Answers their worry about cost",
  safety: "Answers their worry about safety",
  budget: "Answers their worry about the monthly amount",
  timing: "Shows why starting early matters",
  value: "Shows what planning adds",
  trust: "Builds trust",
  others: "Helps them decide with others",
};

export function libraryFor(theme: ThemeId): LeadContent[] {
  return (THEME_CONTENT[theme] ?? []).map((id) => pick(id, THEME_WHY[theme])).filter((c): c is LeadContent => c !== null);
}

const isFollowUp = (l: PipelineLead) => l.stage === "awaiting-details" || l.stage === "needs-followup";
const isContacted = (l: PipelineLead) => (l.remindersSent ?? 0) > 0 || (l.followUpAttempts ?? 0) > 0;
const isConversionReady = (l: PipelineLead) => l.stage === "ready-for-advice" || l.stage === "plan-discussion" || l.stage === "decision-pending";

/** One suggestion per lead, or none for stages where it would not help. */
export function suggestContent(lead: PipelineLead): LeadContent | null {
  if (lead.stage === "discovery-call") {
    return pick(BEFORE_CALL[lead.goal] ?? BEFORE_CALL_DEFAULT, BEFORE_CALL[lead.goal] ? "Before the call: matches their goal" : "Before the call: sets expectations");
  }
  if (isFollowUp(lead) || isConversionReady(lead)) {
    const worry = themeOf(lead);
    const answer = worry ? libraryFor(worry.id)[0] : undefined;
    if (answer) return answer;
  }
  if (isFollowUp(lead)) {
    if (lead.callCancelled) return pick("ct-108", "They cancelled: a gentle way back to the conversation");
    /* A lead already reminded without a reply: a live session is a gentler nudge than another message. */
    if (isContacted(lead)) return pick(lead.goal === "Retirement" ? "ct-110" : "ct-019", "A live session, instead of another reminder");
    return pick(AFTER_CALL[lead.goal] ?? AFTER_CALL_DEFAULT, "After the call: keeps them engaged with their goal");
  }
  if (isConversionReady(lead)) return pick("ct-108", "Builds confidence before they decide");
  return null;
}

/** The fee a lead pays the advisor, or "Free". */
export function priceLabel(c: LeadContent): string {
  return c.price ? `Fee: ₹${c.price.toLocaleString("en-IN")}` : "Free";
}

const origin = () => (typeof window === "undefined" ? "" : window.location.origin);

/** The message Finny drafts. It carries the library link; the advisor decides when to send. */
export function contentMessage(lead: PipelineLead, c: LeadContent): string {
  const first = lead.name.split(" ")[0];
  const link = `${origin()}${c.url}`;
  if (c.kind === "webinar") {
    return `Hi ${first}, I’m hosting “${c.title}”${c.when ? ` on ${c.when}` : ""}. ${c.price ? `The fee is ₹${c.price.toLocaleString("en-IN")}. ` : ""}I thought it might help you think things through. Details: ${link}`;
  }
  const lead_in = lead.stage === "discovery-call" ? "ahead of our call" : lead.callCancelled ? "when you’re ready to rebook our call" : "after our conversation";
  return `Hi ${first}, I thought this might help ${lead_in}: “${c.title}”. ${link}`;
}
