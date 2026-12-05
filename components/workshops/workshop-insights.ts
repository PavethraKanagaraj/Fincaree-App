/* ============================================================
   Finny's read on a workshop's registrations: where they came from
   and what to do next. Fixed rules over the sample numbers, not a live
   model. Each line says what happened, then what to do about it.
   ============================================================ */

import { type ContentItem, type WorkshopContent } from "@/components/client-suggestions/content-data";
import { type ChannelId } from "@/components/growth/growth-data";
import { type Attachment, type Commercial, registered, socialTotal } from "./workshop-data";

export type InsightKind = "channel" | "content" | "invites" | "seats";
export interface Insight { id: string; kind: InsightKind; title: string; detail: string; action?: { label: string; href: string }; channel?: ChannelId }

const NAME: Record<"linkedin" | "instagram" | "youtube", string> = { linkedin: "LinkedIn", instagram: "Instagram", youtube: "YouTube" };

export function insightsFor(w: WorkshopContent, c: Commercial, attached: Attachment[], library: ContentItem[]): Insight[] {
  const social = socialTotal(c);
  const total = social + c.invite;
  if (total === 0) return [];
  const out: Insight[] = [];
  const pct = (n: number, of: number) => Math.round((n / of) * 100);

  const platforms = (Object.keys(NAME) as (keyof typeof NAME)[]).map((id) => ({ id, name: NAME[id], n: c.social[id] })).filter((p) => p.n > 0).sort((a, b) => b.n - a.n);
  const top = platforms[0];
  const low = platforms[platforms.length - 1];

  if (top) {
    out.push({
      id: "top", kind: "channel", channel: top.id,
      title: `${top.name} brought the most registrations: ${top.n} of ${total} (${pct(top.n, total)}%).`,
      detail: `Send your next reminder there first. Social media as a whole brought ${pct(social, total)}%.`,
      action: { label: "Plan a post", href: "/growth" },
    });
  }

  if (top && low && low.id !== top.id && low.n < top.n / 2) {
    const video = attached.map((a) => library.find((i) => i.id === a.id)).find((i) => i && i.category === "learning" && i.format === "video");
    out.push({
      id: "low", kind: "content", channel: low.id,
      title: `${low.name} brought only ${low.n}.`,
      detail: video ? `Cut a short clip from “${video.title}”, which is attached to this workshop, and post it on ${low.name} with the registration details.` : `A short reminder post with the date and price may lift it.`,
      action: { label: "Open Growth", href: "/growth" },
    });
  }

  if (c.invite > 0) {
    const share = pct(c.invite, total);
    out.push({
      id: "invites", kind: "invites",
      title: `${share}% came from your own invites (${c.invite}).`,
      detail: share >= 35 ? "Clients and leads respond when you ask them directly. Invite the ones who have not registered." : "Few came from invites. Ask more of your clients and leads directly.",
    });
  }

  if (w.capacity) {
    const n = registered(c);
    const left = Math.max(0, w.capacity - n);
    const filled = pct(n, w.capacity);
    if (filled >= 90) out.push({ id: "seats", kind: "seats", title: `Only ${left} ${left === 1 ? "seat" : "seats"} left (${filled}% filled).`, detail: "Demand is strong. Consider running a second session." });
    else if (filled < 60 && c.closes) out.push({ id: "seats", kind: "seats", title: `${filled}% of seats are filled.`, detail: `Registration closes ${c.closes.replace(" · ", ", ")}. A reminder before then can still fill seats.` });
  }

  return out.slice(0, 4);
}
