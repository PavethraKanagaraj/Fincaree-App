/* Campaign types and the sample campaigns. Kept apart from the panel so the
   store, the campaign picker and the pages that tag content all share them.

   A campaign is a goal, an audience and a period. It has no status of its
   own: each piece of content inside it has one (draft, ready, scheduled,
   published), and a campaign can hold a mix. Whether it is running now is
   worked out from its dates.
   Prototype: the sample campaigns and their results are invented. */

import { type ChannelId } from "./growth-data";

/** The picker value for "no campaign". */
export const NO_CAMPAIGN_ID = "none";

export const GOALS = ["Discovery calls", "Webinar sign-ups", "Lead magnet downloads", "Grow audience"];

export type ItemStatus = "published" | "scheduled" | "ready" | "draft";

/** One piece of content in a campaign, in the platform's own format. */
export interface CampaignItem {
  id: string;
  title: string;
  /** The platform's own format: Short, Reel, carousel, article, broadcast. */
  format: string;
  channel: ChannelId;
  status: ItemStatus;
  /** Publish or schedule date, YYYY-MM-DD. */
  date?: string;
  viewers?: number;
  leads?: number;
}

export interface Campaign {
  id: string;
  name: string;
  goal: string;
  audience: string;
  /** YYYY-MM-DD */
  from: string;
  to: string;
  /** Clients won across the whole campaign. */
  clients?: number;
  items: CampaignItem[];
}

const item = (id: string, title: string, format: string, channel: ChannelId, status: ItemStatus, date?: string, viewers?: number, leads?: number): CampaignItem => ({ id, title, format, channel, status, date, viewers, leads });

export const CAMPAIGNS: Campaign[] = [
  {
    id: "c1", name: "Retirement Readiness 2027", goal: "Discovery calls", audience: "45–54 · Salaried", from: "2026-11-18", to: "2026-12-20", clients: 2,
    items: [
      item("c1a", "Five Questions to Ask Before You Retire", "Image post", "linkedin", "published", "2026-11-20", 1240, 2),
      item("c1b", "Retirement Income, Explained", "Article", "linkedin", "published", "2026-11-27", 860, 1),
      item("c1c", "Planning Income After Retirement", "Video", "youtube", "published", "2026-11-24", 720, 2),
      item("c1d", "Your Retirement Checklist", "Carousel", "instagram", "published", "2026-12-01", 980, 1),
      item("c1e", "Retirement Q&A", "Short", "youtube", "scheduled", "2026-12-10"),
    ],
  },
  {
    id: "c2", name: "Emergency Fund Basics", goal: "Grow audience", audience: "25–34 · Salaried", from: "2026-11-25", to: "2026-12-28", clients: 0,
    items: [
      item("c2a", "What an Emergency Fund Is For", "Short", "youtube", "published", "2026-11-26", 1100, 1),
      item("c2b", "Emergency Fund in 60 Seconds", "Short", "youtube", "published", "2026-12-02", 800, 0),
      item("c2c", "How Much Should You Keep Aside?", "Reel", "instagram", "published", "2026-11-29", 1280, 1),
      item("c2d", "Emergency Fund Playlist", "Playlist", "youtube", "draft"),
    ],
  },
  {
    id: "c3", name: "Tax Saving Season", goal: "Discovery calls", audience: "35–44 · Business owners", from: "2026-11-10", to: "2026-12-15", clients: 1,
    items: [
      item("c3a", "Tax Dates to Remember", "Carousel", "linkedin", "published", "2026-11-12", 1100, 1),
      item("c3b", "Three Ways to Plan Your Tax", "Post", "linkedin", "published", "2026-11-19", 640, 1),
      item("c3c", "Year-End Tax Checklist", "Post", "facebook", "published", "2026-11-22", 900, 0),
      item("c3d", "Last Call for Tax Planning", "Post", "linkedin", "scheduled", "2026-12-08"),
    ],
  },
  {
    id: "c4", name: "Understanding Market Volatility", goal: "Webinar sign-ups", audience: "All ages · Professionals", from: "2026-12-12", to: "2027-01-05",
    items: [
      item("c4a", "Join our market volatility webinar", "Event post", "linkedin", "scheduled", "2026-12-12"),
      item("c4b", "Webinar reminder", "Event post", "linkedin", "scheduled", "2026-12-18"),
      item("c4c", "Webinar invite to existing leads", "Broadcast", "whatsapp", "scheduled", "2026-12-12"),
    ],
  },
  {
    id: "c5", name: "Child Education Planning", goal: "Webinar sign-ups", audience: "35–44 · Salaried", from: "2026-12-18", to: "2027-01-12",
    items: [
      item("c5a", "Planning for your child's education", "Event post", "linkedin", "scheduled", "2026-12-18"),
      item("c5b", "Education costs, shown", "Reel", "instagram", "draft"),
    ],
  },
  {
    id: "c6", name: "Financial Planning Checklist", goal: "Lead magnet downloads", audience: "25–34 · Salaried", from: "2027-01-05", to: "2027-01-31",
    items: [
      item("c6a", "Download your financial planning checklist", "Post", "linkedin", "ready"),
      item("c6b", "The checklist, in one carousel", "Carousel", "instagram", "ready"),
    ],
  },
  {
    id: "c9", name: "Insurance Basics", goal: "Discovery calls", audience: "35–44 · Professionals", from: "2027-01-12", to: "2027-02-05",
    items: [
      item("c9a", "Do you have enough cover?", "Article", "linkedin", "draft"),
      item("c9b", "Insurance, explained simply", "Video", "youtube", "draft"),
    ],
  },
  {
    id: "c7", name: "Mutual Fund Myths", goal: "Discovery calls", audience: "35–44 · Professionals", from: "2026-10-06", to: "2026-10-31", clients: 2,
    items: [
      item("c7a", "Five Mutual Fund Myths", "Article", "linkedin", "published", "2026-10-08", 1900, 2),
      item("c7b", "Myth: Mutual funds are risky", "Post", "linkedin", "published", "2026-10-15", 1400, 1),
      item("c7c", "Mutual Fund Myths, Debunked", "Video", "youtube", "published", "2026-10-20", 2520, 2),
    ],
  },
  {
    id: "c8", name: "SIP Awareness Month", goal: "Grow audience", audience: "25–34 · Salaried", from: "2026-09-01", to: "2026-09-30", clients: 1,
    items: [
      item("c8a", "What is a SIP?", "Reel", "instagram", "published", "2026-09-03", 1100, 1),
      item("c8b", "Start a SIP: three steps", "Carousel", "instagram", "published", "2026-09-14", 1000, 0),
      item("c8c", "SIP vs lump sum", "Post", "facebook", "published", "2026-09-21", 1310, 1),
    ],
  },
];

/** Running now: today falls inside its dates. */
export const isRunning = (c: Campaign, today: string) => c.from <= today && today <= c.to;
export const hasEnded = (c: Campaign, today: string) => c.to < today;
