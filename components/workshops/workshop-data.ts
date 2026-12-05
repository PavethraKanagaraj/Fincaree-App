/* ============================================================
   Workshop management: the commercial side of a workshop.

   The workshops themselves (title, date, venue, capacity, publication)
   live in the Content Management library. This file adds what the
   library doesn't hold: the ticket price, who registered and paid, how
   they found it, and which pieces of content are attached.

   Prototype: all of it is invented sample data.
   ============================================================ */

export type AttachRole = "pre-read" | "session" | "follow-up";

export const ROLE_LABEL: Record<AttachRole, string> = { "pre-read": "Pre-read", session: "Used in session", "follow-up": "Follow-up" };

export interface Attachment { id: string; role: AttachRole }

export interface Commercial {
  /** Ticket price in rupees. 0 is free. */
  price: number;
  /** When registration closes, written like the workshop date. Unset: no closing date. */
  closes?: string;
  /** Paid at registration, and still registered. Signing up takes payment, so there is no unpaid state. */
  paid: number;
  /** Registered, paid, then cancelled and refunded. */
  refunded: number;
  /** Where registrations came from: social posts, client invites, a direct link. */
  /** Registrations from clients and leads the advisor invited. */
  invite: number;
  /** Registrations that came from social posts, by platform. */
  social: { linkedin: number; instagram: number; youtube: number };
  attached: Attachment[];
}

const NO_SOCIAL = { linkedin: 0, instagram: 0, youtube: 0 };

/** Keyed by the workshop's id in the content library. */
export const COMMERCIAL: Record<string, Commercial> = {
  "ct-006": { price: 499, closes: "03 Oct 2026 · 6:00 PM", paid: 48, refunded: 2, invite: 19, social: { linkedin: 16, instagram: 9, youtube: 4 }, attached: [{ id: "ct-101", role: "pre-read" }, { id: "ct-105", role: "session" }, { id: "ct-015", role: "follow-up" }] },
  "ct-110": { price: 199, closes: "22 Oct 2026 · 5:00 PM", paid: 64, refunded: 4, invite: 22, social: { linkedin: 18, instagram: 16, youtube: 8 }, attached: [{ id: "ct-117", role: "pre-read" }, { id: "ct-005", role: "session" }, { id: "ct-017", role: "follow-up" }] },
  "ct-014": { price: 299, paid: 26, refunded: 1, invite: 6, social: { linkedin: 7, instagram: 5, youtube: 8 }, attached: [{ id: "ct-114", role: "follow-up" }, { id: "ct-004", role: "follow-up" }] },
  "ct-019": { price: 0, closes: "03 Oct 2026 · 10:00 AM", paid: 0, refunded: 0, invite: 14, social: NO_SOCIAL, attached: [{ id: "ct-109", role: "pre-read" }, { id: "ct-108", role: "session" }] },
  "ct-011": { price: 149, paid: 0, refunded: 0, invite: 0, social: NO_SOCIAL, attached: [] },
};

export const NO_SALES: Commercial = { price: 0, paid: 0, refunded: 0, invite: 0, social: NO_SOCIAL, attached: [] };

/** Registered seats: not the refunded ones. For a free workshop, the invites taken up. */
export const registered = (c: Commercial) => (c.price === 0 ? c.invite + socialTotal(c) : c.paid);
export const socialTotal = (c: Commercial) => c.social.linkedin + c.social.instagram + c.social.youtube;
export const netRevenue = (c: Commercial) => c.paid * c.price;
/** Everything collected, before refunds. */
export const grossRevenue = (c: Commercial) => (c.paid + c.refunded) * c.price;
export const refundedRevenue = (c: Commercial) => c.refunded * c.price;

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export type PayStatus = "Paid" | "Free" | "Refunded";
export interface Registrant { name: string; kind: "Client" | "Lead"; status: PayStatus; on: string }

const NAMES: [string, "Client" | "Lead"][] = [
  ["Priya Nair", "Client"], ["Rahul Menon", "Lead"], ["Sunita Rao", "Client"], ["Arjun Nair", "Lead"], ["Kavita Iyer", "Client"],
  ["Mohan Das", "Lead"], ["Deepa Pillai", "Client"], ["Imran Qureshi", "Lead"],
];
const DATES = ["3 Dec", "2 Dec", "2 Dec", "1 Dec", "30 Nov", "29 Nov", "28 Nov", "27 Nov"];

/** The latest sign-ups, newest first. Sample names. */
export function latestRegistrants(c: Commercial): Registrant[] {
  const total = registered(c);
  if (total === 0) return [];
  return NAMES.slice(0, Math.min(6, total)).map(([name, kind], i) => ({
    name, kind, on: DATES[i],
    status: c.price === 0 ? "Free" : i === 5 && c.refunded ? "Refunded" : "Paid",
  }));
}
