/* ============================================================
   The community as a group chat: one room for every adviser, plus
   direct messages and @mentions that show up as notifications.

   Prototype: no chat server. The other members and what they say are
   invented, nobody receives what the advisor writes, and everything
   resets on reload. postingBlock() stops obvious client details, tips
   and return promises; it is a simple check, not moderation.
   ============================================================ */

import { useSyncExternalStore } from "react";
import { postingBlock } from "@/components/news/community-chat-data";
import { COMMUNITY_EVENTS } from "./events";

export { postingBlock };
export const MAX_LENGTH = 600;
export const ME = "Aditya";

export interface Msg {
  id: string;
  author: string;
  city?: string;
  /** "Yesterday" or "Today"; a divider is drawn where it changes. */
  day: string;
  /** Time of day. */
  at: string;
  text: string;
  mine?: boolean;
  /** A bold first line, for notifications. */
  title?: string;
  /** A reminder, drawn with a clock rather than a tick. */
  reminder?: boolean;
}
export interface Dm { id: string; from: string; city: string; read: boolean; thread: Msg[] }

export const GROUP = "group";
export const NOTICES = "notifications";

export interface ChatState {
  messages: Msg[];
  dms: Dm[];
  /** How many group messages the advisor has seen. Later ones are unread. */
  groupSeen: number;
  /** Updates from Fincaree, such as event registrations. */
  notices: Msg[];
  noticesSeen: number;
  /** The open chat: GROUP, NOTICES or a Dm id. None until one is chosen, as in WhatsApp. */
  active: string | null;
  /** One unsent message per chat. */
  drafts: Record<string, string>;
  /** The first unread message in the group, so opening it lands there. */
  anchor: string | null;
  /** Events the advisor registered for. */
  registered: string[];
}

const m = (id: string, author: string, city: string, day: string, at: string, text: string): Msg => ({ id, author, city, day, at, text });

const INITIAL: ChatState = {
  messages: [
    m("g1", "Meena Raghavan", "Chennai", "Yesterday", "18:20", "Good evening, all. I moved from distribution to advice this year. The hardest change has been talking about fees upfront."),
    m("g2", "Farid Sheikh", "Pune", "Yesterday", "18:42", "Same here. It got easier once I put the fee conversation at the start of the first meeting."),
    m("g3", "Latha Menon", "Kochi", "Yesterday", "19:05", "How do you all keep track of which risk profiles are due for an update?"),
    m("g4", "Vivek Anand", "Delhi", "Today", "09:05", `I keep a review date against each client and check the list every Monday. @${ME} you handle a lot of reviews, what do you use?`),
    { ...m("g4a", "You", "", "Today", "09:08", "@Vivek I note a review date against each client and run the list every Monday morning. It keeps nothing from slipping."), mine: true },
    m("g5", "Meena Raghavan", "Chennai", "Today", "09:12", "Is anyone joining the peer circle on client onboarding in Bengaluru on 24 May?"),
    m("g6", "Farid Sheikh", "Pune", "Today", "09:30", `@${ME} could you share how you explain fees in a first meeting? Your answer last week helped me.`),
  ],
  dms: [
    { id: "d1", from: "Latha Menon", city: "Kochi", read: false, thread: [m("d1a", "Latha Menon", "Kochi", "Today", "08:40", "Hi Aditya, are you free for a quick call on risk profile reviews this week?")] },
    { id: "d2", from: "Vivek Anand", city: "Delhi", read: true, thread: [m("d2a", "Vivek Anand", "Delhi", "Yesterday", "16:10", "Thanks for the tip on the Monday review list."), { ...m("d2b", "You", "", "Yesterday", "16:14", "Glad it helped."), mine: true }] },
  ],
  groupSeen: 5,
  active: null,
  drafts: {},
  anchor: null,
  registered: ["e2"],
  notices: [
    { id: "n1", author: "Fincaree", day: "Yesterday", at: "11:20", title: "You are registered", text: "Webinar: fee models for advisory practices, 4:00 pm to 5:00 pm IST. The joining link has been emailed to you." },
    { id: "n2", author: "Fincaree", day: "Today", at: "15:45", reminder: true, title: "Starts in 15 minutes", text: "Webinar: fee models for advisory practices begins at 4:00 pm IST. Join from the event, or use the link in your email." },
  ],
  noticesSeen: 1,
};

let state = INITIAL;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function update(fn: (s: ChatState) => ChatState) { state = fn(state); listeners.forEach((l) => l()); }
export const useChat = () => useSyncExternalStore(subscribe, () => state, () => INITIAL);

const now = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const mine = (text: string): Msg => ({ id: `me-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, author: "You", day: "Today", at: now(), text, mine: true });

export const mentionsMe = (msg: Msg) => !msg.mine && new RegExp(`@${ME}\\b`, "i").test(msg.text);

/** What the chat list shows for the group. */
export function groupUnread(s: ChatState) {
  const fresh = s.messages.slice(s.groupSeen).filter((x) => !x.mine);
  return { count: fresh.length, mention: fresh.some(mentionsMe) };
}
export const noticesUnread = (s: ChatState) => s.notices.length - s.noticesSeen;
export const totalUnread = (s: ChatState) => groupUnread(s).count + noticesUnread(s) + s.dms.filter((d) => !d.read).length;

export function openChat(id: string) {
  update((s) => {
    if (id === GROUP) {
      const first = s.messages.slice(s.groupSeen).find((x) => !x.mine);
      return { ...s, active: id, anchor: first?.id ?? null, groupSeen: s.messages.length };
    }
    if (id === NOTICES) return { ...s, active: id, anchor: null, noticesSeen: s.notices.length };
    return { ...s, active: id, anchor: null, dms: s.dms.map((d) => (d.id === id ? { ...d, read: true } : d)) };
  });
}

/** Registers for an event, or cancels. Either way a notification is added. */
export function toggleRegistered(id: string) {
  const ev = COMMUNITY_EVENTS.find((e) => e.id === id);
  if (!ev) return;
  update((s) => {
    const going = s.registered.includes(id);
    const where = ev.online ? "The joining link has been emailed to you." : `Your seat is held at ${ev.address}.`;
    const notice: Msg = {
      id: `n-${Date.now().toString(36)}`, author: "Fincaree", day: "Today", at: now(),
      title: going ? "Registration cancelled" : "You are registered",
      text: going ? `${ev.title}, ${ev.date}. You will not receive a reminder.` : `${ev.title}, ${ev.date}, ${ev.time}. ${where}`,
    };
    return { ...s, registered: going ? s.registered.filter((x) => x !== id) : [...s.registered, id], notices: [...s.notices, notice], noticesSeen: s.active === NOTICES ? s.notices.length + 1 : s.noticesSeen };
  });
}

export const setDraft = (id: string, text: string) => update((s) => ({ ...s, drafts: { ...s.drafts, [id]: text } }));

/** Sends the open chat's draft, if it passes the checks. */
export function send(id: string) {
  update((s) => {
    const text = (s.drafts[id] ?? "").trim();
    if (!text || postingBlock(text)) return s;
    const drafts = { ...s.drafts, [id]: "" };
    if (id === GROUP) return { ...s, drafts, anchor: null, messages: [...s.messages, mine(text)], groupSeen: s.messages.length + 1 };
    return { ...s, drafts, anchor: null, dms: s.dms.map((d) => (d.id === id ? { ...d, read: true, thread: [...d.thread, mine(text)] } : d)) };
  });
}
