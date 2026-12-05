/* ============================================================
   Growth — channels, posting rules, sample results and ideas

   What is real and what isn't, in this prototype:
     channels     added by name only. Nothing signs in to or
                  connects with any platform, and no passwords
                  are asked for.
     scheduling   a plan held in memory. Nothing is published.
     results      SAMPLE_POSTS is invented to show the layout.
     ideas        fixed rules over those samples and the real
                  content library. Not a live AI model.

   The one rule that is enforced: only content that is Approved in
   Content Management and written for the public can be scheduled,
   with the approved wording unchanged.
   ============================================================ */

import { type ContentItem, type Topic, TOPIC_LABEL } from "@/components/client-suggestions/content-data";
import { audienceOf, contentStatus, holdReason } from "@/components/client-suggestions/delivery-data";

export type ChannelId = "linkedin" | "instagram" | "youtube" | "facebook" | "whatsapp";

export const CHANNELS: { id: ChannelId; name: string; account: string; handleLabel: string; placeholder: string; note: string }[] = [
  { id: "linkedin", name: "LinkedIn", account: "Company Page", handleLabel: "Page address or name", placeholder: "linkedin.com/company/your-practice", note: "For reaching working professionals." },
  { id: "instagram", name: "Instagram", account: "Business account", handleLabel: "Account username", placeholder: "yourpractice", note: "For short visual explainers." },
  { id: "youtube", name: "YouTube", account: "Channel", handleLabel: "Channel name or address", placeholder: "youtube.com/@yourpractice", note: "For longer videos and recorded sessions." },
  { id: "facebook", name: "Facebook", account: "Business Page", handleLabel: "Page address or name", placeholder: "facebook.com/yourpractice", note: "For community updates and events." },
  { id: "whatsapp", name: "WhatsApp", account: "Business Channel", handleLabel: "Channel name", placeholder: "Your Practice updates", note: "Public updates to people who choose to follow." },
];

/** A design-system colour close to each platform's brand colour, for chart bars. */
export const CHANNEL_COLOR: Record<ChannelId, string> = {
  linkedin: "var(--color-info-600)",
  instagram: "var(--color-rose-500)",
  youtube: "var(--color-error-500)",
  facebook: "var(--color-info-500)",
  whatsapp: "var(--color-success-500)",
};

export const channelName = (id: ChannelId) => CHANNELS.find((c) => c.id === id)!.name;

export interface PracticeProfile {
  registeredName: string;
  registrationNumber: string;
}

export interface ScheduledPost {
  id: string;
  itemId: string;
  channelId: ChannelId;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM */
  time: string;
  /** The campaign it belongs to. Unset: no campaign. */
  campaignId?: string;
}

export const profileComplete = (p: PracticeProfile) => Boolean(p.registeredName.trim() && p.registrationNumber.trim());

/** Why an item can't be posted publicly, or null when it can. */
export const publicBlock = (item: ContentItem) => holdReason(item, "public");

/** The post: the approved wording, then who is posting it. Not editable, so it stays as approved. */
export function postText(item: ContentItem, profile: PracticeProfile): string {
  return `${item.title}\n\n${item.description}\n\n${profile.registeredName.trim() || "[Registered name]"} · SEBI Reg. No. ${profile.registrationNumber.trim() || "[number]"}`;
}

/** Why a scheduled post would be held back now. Checked every time it is shown. */
export function pauseReason(post: ScheduledPost, items: ContentItem[], channels: Partial<Record<ChannelId, string>>, profile: PracticeProfile): string | null {
  const item = items.find((i) => i.id === post.itemId);
  if (!item) return "The content is no longer in the library";
  const blocked = publicBlock(item);
  if (blocked) return blocked;
  if (!channels[post.channelId]) return `${channelName(post.channelId)} account was removed`;
  return profileComplete(profile) ? null : "Registration details are missing";
}

/* ---- Sample results (invented) ---- */

export interface SamplePost {
  id: string;
  channelId: ChannelId;
  title: string;
  topic: Topic;
  format: string;
  reach: number;
  /** Reactions, comments, shares and saves. */
  interactions: number;
  clicks: number;
  /** Discovery calls booked through the post's tracked link. */
  bookings: number;
}

const sample = (id: string, channelId: ChannelId, title: string, topic: Topic, format: string, reach: number, interactions: number, clicks: number, bookings: number): SamplePost =>
  ({ id, channelId, title, topic, format, reach, interactions, clicks, bookings });

export const SAMPLE_POSTS: SamplePost[] = [
  sample("s1", "linkedin", "Questions to ask before you retire", "retirement", "Image post", 1240, 99, 52, 4),
  sample("s2", "linkedin", "How advice fees can be structured", "financial-planning", "Message", 860, 43, 31, 2),
  sample("s3", "linkedin", "Keeping money aside for surprises", "emergency-fund", "Image post", 540, 22, 9, 0),
  sample("s4", "instagram", "Emergency fund basics", "emergency-fund", "Video", 2100, 189, 34, 1),
  sample("s5", "instagram", "A retirement checklist", "retirement", "Image post", 980, 78, 21, 1),
  sample("s6", "instagram", "Tax dates to remember", "tax-planning", "Image post", 26, 4, 1, 0),
  sample("s7", "youtube", "Planning income after retirement", "retirement", "Video", 720, 61, 28, 3),
  sample("s8", "youtube", "What market swings mean for long goals", "market-education", "Video", 430, 25, 8, 0),
];

/** Smallest reach worth ranking: lower on one channel, higher across all of them. */
export const MIN_REACH = { channel: 30, all: 100 };

export const engagementRate = (p: SamplePost) => (p.reach === 0 ? 0 : (p.interactions / p.reach) * 100);

export function totals(posts: SamplePost[]) {
  const sum = (f: (p: SamplePost) => number) => posts.reduce((n, p) => n + f(p), 0);
  const reach = sum((p) => p.reach);
  return { reach, interactions: sum((p) => p.interactions), clicks: sum((p) => p.clicks), bookings: sum((p) => p.bookings), rate: reach ? (sum((p) => p.interactions) / reach) * 100 : 0 };
}

/** The 30 days before the sample period, per channel (invented), so results can show up and down. */
const PREVIOUS: Partial<Record<ChannelId, { reach: number; interactions: number; clicks: number; bookings: number }>> = {
  linkedin: { reach: 2380, interactions: 138, clicks: 70, bookings: 4 },
  instagram: { reach: 2700, interactions: 300, clicks: 61, bookings: 2 },
  youtube: { reach: 1290, interactions: 70, clicks: 30, bookings: 1 },
};

export function previousTotals(ids: ChannelId[]) {
  const rows = ids.map((id) => PREVIOUS[id]).filter((r): r is NonNullable<typeof r> => Boolean(r));
  const sum = (f: (r: (typeof rows)[number]) => number) => rows.reduce((n, r) => n + f(r), 0);
  const reach = sum((r) => r.reach);
  const interactions = sum((r) => r.interactions);
  return { reach, interactions, clicks: sum((r) => r.clicks), bookings: sum((r) => r.bookings), rate: reach ? (interactions / reach) * 100 : 0 };
}

/** Sample results grouped by topic, most booked calls for each 1,000 reached first. */
export function topicStats() {
  return [...new Set(SAMPLE_POSTS.map((p) => p.topic))]
    .map((topic) => {
      const posts = SAMPLE_POSTS.filter((p) => p.topic === topic);
      const t = totals(posts);
      return { topic, posts: posts.length, ...t, perThousand: t.reach ? (t.bookings / t.reach) * 1000 : 0 };
    })
    .sort((a, b) => b.perThousand - a.perThousand);
}

/* ---- Ideas ---- */

export interface Idea {
  id: string;
  kind: "Post next" | "Needs approval" | "Create" | "Fill a gap";
  title: string;
  why: string;
  /** What the idea rests on, so the advisor can judge how much to trust it. */
  basis: string;
  action: { label: string; publishItemId: string } | { label: string; href: string };
}

export function buildIdeas(items: ContentItem[], scheduled: ScheduledPost[]): Idea[] {
  const ideas: Idea[] = [];
  const publicItems = items.filter((i) => audienceOf(i) === "public");
  const ready = publicItems.filter((i) => !publicBlock(i) && !scheduled.some((s) => s.itemId === i.id));

  /* 1. The topic with the most bookings for the viewers it reached. */
  const byTopic = topicStats().filter((t) => t.reach >= MIN_REACH.all && t.bookings > 0);
  const best = byTopic[0];
  if (best) {
    const match = ready.find((i) => i.topic === best.topic);
    ideas.push({
      id: "best-topic",
      kind: match ? "Post next" : "Create",
      title: match ? `Post “${match.title}”` : `Create another public piece on ${TOPIC_LABEL[best.topic].toLowerCase()}`,
      why: `${TOPIC_LABEL[best.topic]} led to the most discovery calls for its reach.`,
      basis: `Sample data: ${best.bookings} calls from ${best.reach.toLocaleString("en-IN")} viewers, across ${best.posts} posts. Too few to be sure.`,
      action: match ? { label: "Schedule it", publishItemId: match.id } : { label: "Open Content Management", href: "/content-management" },
    });
  }

  /* 2. Public content that is only waiting for approval. */
  for (const item of publicItems.filter((i) => contentStatus(i) !== "approved")) {
    ideas.push({
      id: `approve-${item.id}`,
      kind: "Needs approval",
      title: `Check “${item.title}”`,
      why: "It is written for the public but can't be posted until it is approved.",
      basis: `From your library: ${publicBlock(item)}.`,
      action: { label: "Review in Content Management", href: `/content-management?open=${item.id}` },
    });
  }

  /* 3. Approved and not yet planned. */
  for (const item of ready.filter((i) => !ideas.some((x) => "publishItemId" in x.action && x.action.publishItemId === i.id)).slice(0, 2)) {
    ideas.push({
      id: `ready-${item.id}`,
      kind: "Post next",
      title: `Post “${item.title}”`,
      why: "It is approved for the public and isn't on your schedule.",
      basis: `From your library: ${TOPIC_LABEL[item.topic]}.`,
      action: { label: "Schedule it", publishItemId: item.id },
    });
  }

  /* 4. Topics you teach clients or leads that the public never sees. */
  const publicTopics = new Set(publicItems.map((i) => i.topic));
  const gaps = [...new Set(items.filter((i) => audienceOf(i) !== "public" && !publicTopics.has(i.topic)).map((i) => i.topic))].slice(0, 2);
  for (const topic of gaps) {
    ideas.push({
      id: `gap-${topic}`,
      kind: "Fill a gap",
      title: `Write a public introduction to ${TOPIC_LABEL[topic].toLowerCase()}`,
      why: "You have client or lead content on this, and nothing for the public.",
      basis: "From your library. Write a new general version and get it approved; don't just change the audience.",
      action: { label: "Open Content Management", href: "/content-management" },
    });
  }

  return ideas;
}
