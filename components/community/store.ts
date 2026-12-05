"use client";

/* The community in memory: it survives moving between pages and resets on reload. */

import { useSyncExternalStore } from "react";
import { ME_ID, MEMBERS, type Post, type Report, SEED_POSTS, type TopicId, memberById } from "./data";

export type ListingStatus = "active" | "paused" | "missing";

export interface CommunityState {
  /** Accepted the rules. */
  joined: boolean;
  /** Eligibility is simulated; the prototype panel can change these to show the locked states. */
  listing: ListingStatus;
  verified: boolean;
  posts: Post[];
  reports: Report[];
  saved: string[];
  followed: string[];
  interested: string[];
  muted: string[];
  helpTopics: TopicId[];
  readNotices: string[];
}

const INITIAL: CommunityState = {
  joined: true,
  listing: "active",
  verified: true,
  posts: SEED_POSTS,
  /* Samples, so the moderator view can be tried. The second is on your own
     question, to try a removal and an appeal. */
  reports: [
    { id: "rep-sample-1", postId: "q1", replyId: "r1", reason: "Wrong or outdated information", note: "Sample report, to show the moderator view.", at: "19 May", status: "open" },
    { id: "rep-sample-2", postId: "q4", reason: "Something else", note: "Sample report on your post, so you can try removal and appeal.", at: "19 May", status: "open" },
  ],
  saved: [],
  followed: [],
  interested: [],
  muted: [],
  helpTopics: memberById(ME_ID)!.helpsWith,
  readNotices: [],
};

let state = INITIAL;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function update(fn: (s: CommunityState) => Partial<CommunityState>) {
  state = { ...state, ...fn(state) };
  listeners.forEach((l) => l());
}

export const useCommunity = () => useSyncExternalStore(subscribe, () => state, () => INITIAL);

export const eligible = (s: CommunityState) => s.listing === "active" && s.verified;

export const toggleIn = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export const updatePost = (id: string, fn: (p: Post) => Post) => update((s) => ({ posts: s.posts.map((p) => (p.id === id ? fn(p) : p)) }));

/** The name a member sees. Anonymous posts never expose it here. */
export function authorName(post: Post) {
  if (post.official) return "Fincaree";
  if (post.anonymous) return post.authorId === ME_ID ? "You, anonymously" : "Anonymous member";
  return post.authorId === ME_ID ? "You" : (MEMBERS.find((m) => m.id === post.authorId)?.name ?? "Former member");
}

/** What this member sees: not removed (unless theirs), not muted, not something they reported. */
export function visiblePosts(s: CommunityState) {
  return s.posts.filter(
    (p) =>
      (!p.removed || p.authorId === ME_ID) &&
      !s.muted.includes(p.authorId) &&
      !s.reports.some((r) => r.postId === p.id && !r.replyId && r.id.startsWith("rep-me") && r.status !== "kept")
  );
}

export const visibleReplies = (s: CommunityState, p: Post) =>
  p.replies.filter((r) => !s.muted.includes(r.authorId) && !s.reports.some((x) => x.replyId === r.id && x.id.startsWith("rep-me") && x.status !== "kept"));

export interface Notice {
  id: string;
  text: string;
  postId: string;
}

/** Worked out from the posts, so a notice can never point at something that isn't there. */
export function notices(s: CommunityState): Notice[] {
  const out: Notice[] = [];
  for (const p of visiblePosts(s)) {
    const others = visibleReplies(s, p).filter((r) => r.authorId !== ME_ID && !r.removed);
    if (others.length && (p.authorId === ME_ID || s.followed.includes(p.id))) {
      out.push({ id: `reply-${p.id}-${others.length}`, postId: p.id, text: `${others.length} repl${others.length === 1 ? "y" : "ies"} on “${p.title}”` });
    }
    if (p.removed && p.authorId === ME_ID) out.push({ id: `removed-${p.id}`, postId: p.id, text: `A moderator removed your post “${p.title}”` });
    if (p.kind === "question" && !p.removed && p.authorId !== ME_ID && p.replies.length === 0 && s.helpTopics.includes(p.topic)) {
      out.push({ id: `help-${p.id}`, postId: p.id, text: `Can you help? “${p.title}”` });
    }
  }
  return out;
}
