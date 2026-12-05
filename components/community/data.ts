/* ============================================================
   Adviser community — types, sample content and posting checks

   For advisers listed on Fincaree's consumer (B2C) listing, to
   share news and events and help each other with practice
   problems. B2C users never see it.

   PROTOTYPE. There is no server: members and their posts are
   invented, nothing is sent to anyone, and eligibility is not
   really checked. A real version must check membership and
   permissions on the server, keep records, and have people
   moderating. Live chat is planned for the second release.
   ============================================================ */

import { RIA_EVENTS, RIA_NEWS } from "@/components/home/home-data";
import { postingBlock } from "@/components/news/community-chat-data";

export type TopicId = "compliance" | "practice" | "fees" | "clients" | "growth" | "tools";

export const TOPICS: { id: TopicId; label: string }[] = [
  { id: "compliance", label: "Compliance" },
  { id: "practice", label: "Running a practice" },
  { id: "fees", label: "Fee models" },
  { id: "clients", label: "Client conversations" },
  { id: "growth", label: "Getting clients" },
  { id: "tools", label: "Tools" },
];

export const topicLabel = (id: TopicId) => TOPICS.find((t) => t.id === id)!.label;

export interface Member {
  id: string;
  name: string;
  city: string;
  experience: string;
  helpsWith: TopicId[];
}

export const ME_ID = "me";

export const MEMBERS: Member[] = [
  { id: ME_ID, name: "Aditya Sharma", city: "Bengaluru", experience: "Experience not added", helpsWith: ["practice", "compliance"] },
  { id: "m1", name: "Meena Raghavan", city: "Chennai", experience: "Former mutual fund distributor", helpsWith: ["clients", "fees"] },
  { id: "m2", name: "Farid Sheikh", city: "Pune", experience: "Former CFO", helpsWith: ["practice", "growth"] },
  { id: "m3", name: "Latha Menon", city: "Kochi", experience: "Adviser for 6 years", helpsWith: ["compliance", "tools"] },
  { id: "m4", name: "Vivek Anand", city: "Delhi", experience: "Adviser for 9 years", helpsWith: ["compliance", "clients"] },
];

export const memberById = (id: string) => MEMBERS.find((m) => m.id === id);

export type PostKind = "question" | "news" | "event";

export const KIND_LABEL: Record<PostKind, string> = { question: "Question", news: "News", event: "Event" };

export interface Reply {
  id: string;
  authorId: string;
  at: string;
  body: string;
  /** Member ids who marked it helpful. */
  helpful: string[];
  removed?: boolean;
}

export interface Post {
  id: string;
  kind: PostKind;
  title: string;
  /** Question: the details. News: why it matters. Event: what it is. */
  body: string;
  authorId: string;
  /** Hidden from members. Moderators still see who wrote it. */
  anonymous?: boolean;
  /** Posted by Fincaree, not by a member. */
  official?: boolean;
  at: string;
  /** Larger is newer, for sorting. */
  order: number;
  topic: TopicId;
  /** News: the source. */
  link?: string;
  /** Event: "24 May", where it is held, and whether it is paid for by a sponsor. */
  eventDate?: string;
  /** The same day as YYYY-MM-DD, for ordering. */
  eventOn?: string;
  place?: string;
  sponsored?: boolean;
  replies: Reply[];
  helpful: string[];
  solvedReplyId?: string;
  /** `final` once an appeal has been decided against the author. */
  removed?: { reason: string; appeal?: string; final?: boolean };
}

const reply = (id: string, authorId: string, at: string, body: string, helpful: string[] = []): Reply => ({ id, authorId, at, body, helpful });

const newsTopic: Record<string, TopicId> = { Compliance: "compliance", Practice: "practice", "Client conversations": "clients" };

export const SEED_POSTS: Post[] = [
  {
    id: "q1", kind: "question", topic: "fees", authorId: "m1", at: "18 May", order: 90,
    title: "How do you explain your fee in a first meeting without it feeling like a sales pitch?",
    body: "I moved from distribution this year. Clients are used to not seeing a fee, and I stumble when I bring it up. How do you introduce it?",
    helpful: ["m2", "m4"], solvedReplyId: "r2",
    replies: [
      reply("r1", "m4", "18 May", "I put it in the agenda I send beforehand, so it isn't a surprise.", ["m1"]),
      reply("r2", "m2", "18 May", "I explain what the client gets for it first, then state the fee plainly and stop talking. Leaving room for questions made the biggest difference for me.", ["m1", "m3", "m4"]),
    ],
  },
  {
    id: "q2", kind: "question", topic: "compliance", authorId: "m3", at: "19 May", order: 100,
    title: "How are you keeping track of risk profiles that are due for an update?",
    body: "I have them in a spreadsheet and I am worried about missing one. What process works for you? I will confirm our own obligations separately.",
    helpful: ["m4"], replies: [],
  },
  {
    id: "q3", kind: "question", topic: "practice", authorId: "m4", anonymous: true, at: "17 May", order: 70,
    title: "Finding it hard to keep going while the practice is still small. How did you manage the first year?",
    body: "Income is uneven and I am second-guessing the move. I would value hearing how others got through it.",
    helpful: ["m1", "m2"],
    replies: [reply("r3", "m2", "17 May", "I set a monthly review of the practice's costs and agreed with my family how long I would give it. Having a clear checkpoint lowered the daily worry.", ["m1"])],
  },
  /* Yours, so you can try marking a reply as the one that solved it. */
  {
    id: "q4", kind: "question", topic: "growth", authorId: ME_ID, at: "18 May", order: 65,
    title: "What do you share publicly before someone books a discovery call?",
    body: "I want to be useful without giving anything that sounds like personal advice. What has worked for you?",
    helpful: [],
    replies: [reply("r4", "m2", "19 May", "General checklists and questions to think about. I keep products and anyone's personal situation out of it.", ["m4"])],
  },
  ...RIA_NEWS.map((n, i): Post => ({
    id: `post-${n.id}`, kind: "news", topic: newsTopic[n.tag] ?? "practice", title: n.title, body: n.summary,
    authorId: "fincaree", official: true, at: n.date, order: 80 - i * 15, helpful: [], replies: [],
  })),
  ...RIA_EVENTS.map((e, i): Post => ({
    id: `post-${e.id}`, kind: "event", topic: e.tag === "Online" ? "fees" : "practice", title: e.title, body: e.summary,
    authorId: ["m1", "m4", "m2"][i], at: "16 May", order: 60 - i, eventDate: e.date, eventOn: ["2025-05-24", "2025-05-29", "2025-06-07"][i], place: e.tag, helpful: [], replies: [],
  })),
];

/** Soonest first. */
export const byEventDate = (a: Post, b: Post) => (a.eventOn ?? "").localeCompare(b.eventOn ?? "");

/** "5 Jun 2027" */
export const fullEventDate = (p: Post) => (p.eventOn ? new Date(`${p.eventOn}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");

/* ---- Reporting ---- */

export const REPORT_REASONS = [
  "Shares client details",
  "Stock tip or return promise",
  "Selling or unmarked promotion",
  "Agreeing fees or dividing up clients",
  "Abusive or harassing",
  "Wrong or outdated information",
  "Something else",
] as const;

export interface Report {
  id: string;
  postId: string;
  /** Set when a reply was reported, not the post. */
  replyId?: string;
  reason: string;
  note: string;
  at: string;
  status: "open" | "kept" | "removed";
  decision?: string;
}

/** A proposed target, not an agreed policy. */
export const RESPONSE_TARGET = "Proposed target: review within 24 hours";

export const RULES = [
  { title: "Protect clients", text: "No names or case details that could identify someone." },
  { title: "No tips or promises", text: "No stock tips, return promises or “risk-free” claims." },
  { title: "Compete fairly", text: "Don’t agree fees, or divide up clients or areas." },
  { title: "No unsolicited selling", text: "Label anything sponsored." },
  { title: "Check before relying", text: "A member’s reply isn’t compliance, legal or tax advice. Rules change, so check the date." },
];

/* ---- Checks while writing ---- */

/** Stops the post. The same word-and-pattern checks as the chat; not complete. */
export { postingBlock };

const WARNINGS: { pattern: RegExp; text: string }[] = [
  { pattern: /(let'?s|we (all )?should|everyone should|agree(d)? (on|to)).{0,40}\b(charge|fee|fees|price|pricing|rate)\b|minimum fee|don'?t (approach|poach|take).{0,30}client/i, text: "This may read as agreeing fees or clients with competitors. Share your own experience, not what everyone should charge or whom to approach." },
  { pattern: /\b(my|our|a) client\b/i, text: "You mention a client. Remove anything that could identify them: age, job, city, family and amounts can add up." },
];

/** Doesn't stop the post; asks the writer to look again. */
export const postingWarning = (text: string) => WARNINGS.find((w) => w.pattern.test(text))?.text ?? null;

/** Only ordinary web links. */
export const isWebLink = (value: string) => /^https?:\/\/[^\s]+\.[^\s]+$/i.test(value.trim());

/* ---- Similar questions ---- */

const STOP = new Set(["how", "what", "when", "your", "you", "the", "and", "for", "with", "are", "does", "that", "this", "from", "have", "should", "anyone", "while", "without", "their", "them", "into"]);
const words = (s: string) => new Set(s.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/s$/, "")));

/** Earlier questions sharing at least two meaningful words, solved ones first. */
export function similarQuestions(title: string, posts: Post[]) {
  const mine = words(title);
  return posts
    .filter((p) => p.kind === "question" && !p.removed)
    .map((p) => ({ post: p, shared: [...words(p.title)].filter((w) => mine.has(w)).length }))
    .filter((x) => x.shared >= 2)
    .sort((a, b) => Number(Boolean(b.post.solvedReplyId)) - Number(Boolean(a.post.solvedReplyId)) || b.shared - a.shared)
    .slice(0, 3)
    .map((x) => x.post);
}
