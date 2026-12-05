/* ============================================================
   Community chat — rooms, sample messages and posting checks

   No chat server is connected. The other members and their
   messages are invented, and what the advisor writes stays in
   this browser session. The page says so.

   postingBlock() is a simple word-and-pattern check that stops
   obvious client details, tips and return promises before they
   are posted. It is not moderation: a real room needs server-side
   checks, moderators, a record of messages and compliance review.
   ============================================================ */

export type RoomId = "general" | "compliance" | "practice" | "events";

export const ROOMS: { id: RoomId; name: string; about: string }[] = [
  { id: "general", name: "General", about: "Introductions and everyday questions" },
  { id: "compliance", name: "Compliance", about: "How others organise their compliance work" },
  { id: "practice", name: "Practice growth", about: "Moving to advice, fees, content and clients" },
  { id: "events", name: "Events and meetups", about: "Who is going, and where" },
];

export interface ChatMessage {
  id: string;
  room: RoomId;
  /** "You" for the advisor's own messages. */
  author: string;
  /** A short line under the name, e.g. the city. */
  detail: string;
  at: string;
  text: string;
  mine?: boolean;
}

const msg = (id: string, room: RoomId, author: string, detail: string, at: string, text: string): ChatMessage => ({ id, room, author, detail, at, text });

export const SAMPLE_MESSAGES: ChatMessage[] = [
  msg("g1", "general", "Meena Raghavan", "Sample member · Chennai", "09:12", "Good morning, all. I moved from distribution to advice this year. The hardest change has been talking about fees upfront."),
  msg("g2", "general", "Farid Sheikh", "Sample member · Pune", "09:20", "Same here. It got easier once I put the fee conversation at the start of the first meeting."),
  msg("c1", "compliance", "Latha Menon", "Sample member · Kochi", "Yesterday", "How do you keep track of which risk profiles are due for an update?"),
  msg("c2", "compliance", "Vivek Anand", "Sample member · Delhi", "Yesterday", "I keep a review date against each client and check the list every Monday. Please confirm your own obligations with your compliance adviser."),
  msg("p1", "practice", "Farid Sheikh", "Sample member · Pune", "08:45", "For anyone coming from a CFO role: I had to learn to ask more and present less."),
  msg("p2", "practice", "Meena Raghavan", "Sample member · Chennai", "08:58", "Agreed. One open question at the start changed my meetings."),
  msg("e1", "events", "Vivek Anand", "Sample member · Delhi", "Monday", "Is anyone joining the online session on fee models?"),
];

export const MAX_LENGTH = 600;

const CHECKS: { pattern: RegExp; reason: string }[] = [
  { pattern: /\b[A-Z]{5}\d{4}[A-Z]\b/i, reason: "This looks like a PAN. Don’t share anyone’s identity numbers." },
  { pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/, reason: "This looks like an identity, account or card number. Remove it." },
  { pattern: /(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/, reason: "This looks like a phone number. Share contact details privately, and never a client’s." },
  { pattern: /[\w.+-]+@[\w-]+\.[\w.]+/, reason: "This looks like an email address. Share contact details privately, and never a client’s." },
  { pattern: /\bC\d{5}\b/, reason: "This looks like a client ID. Don’t identify clients here." },
  { pattern: /guaranteed|assured (return|profit)|risk[\s-]?free|multibagger/i, reason: "Return promises and “risk-free” claims aren’t allowed. Rephrase your message." },
  { pattern: /\b(buy|sell)\b.{0,40}\b(stock|share|scrip)s?\b|\b(stock|share) tip|target price|price target/i, reason: "Stock tips and buy or sell calls aren’t allowed in the community." },
];

/** Why a message can't be posted, or null. */
export const postingBlock = (text: string) => CHECKS.find((c) => c.pattern.test(text))?.reason ?? null;
