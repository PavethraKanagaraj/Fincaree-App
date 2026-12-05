"use client";

/* ============================================================
   Plan decisions — what the client said to each plan

   The advisor records Accepted / Altered / Rejected during the
   meeting; the completed meeting shows the same record. It is the
   advisor's record, not the client's consent, and the UI says so.

   Two kinds of information, kept apart on purpose:
     PlanProposal  what the client may see (shown in the client view)
     the rest      result, agreed terms and reason — advisor only
   Only a PlanProposal is ever sent to the client view window.

   Prototype data, held in memory: a reload clears anything entered.
   Audio is not recorded. Past meetings have authored sample
   decisions and transcripts; one (M013) has no transcript.
   ============================================================ */

import { useSyncExternalStore } from "react";
import { MEETINGS_TODAY } from "./data";
import { type MeetingTranscript, type TranscriptSegment } from "./meeting-notes";

export type DecisionResult = "accepted" | "altered" | "rejected";

export interface PlanTerm {
  id: string;
  label: string;
  value: string;
}

/** Client-safe: this is all the client view ever receives. */
export interface PlanProposal {
  id: string;
  title: string;
  summary: string;
  terms: PlanTerm[];
}

export interface PlanDecision extends PlanProposal {
  /** null until the client decides. */
  result: DecisionResult | null;
  /** Altered only: the agreed value for each term, keyed by term id. */
  agreed: Record<string, string>;
  /** Advisor's note on why it was altered or rejected. */
  reason: string;
  /** Transcript passage where the decision was said. */
  heard?: string;
}

export interface MeetingNoteEntry {
  id: string;
  /** Clock time it was added. */
  at: string;
  text: string;
  /** Ticked off in the checklist. */
  done: boolean;
}

export interface SharedContentEntry {
  id: string;
  title: string;
  /** Clock time it was first put on the client's screen. */
  at: string;
}

export interface DecisionRecord {
  /** The advisor's own notes. Never sent to the client. */
  notes?: MeetingNoteEntry[];
  /** A note still being typed, kept if the advisor leaves the room. */
  noteDraft?: string;
  /** Library content put on the client's screen. Private viewing isn't logged. */
  shared?: SharedContentEntry[];
  plans: PlanDecision[];
  /** Set once the meeting is ended or the decisions are saved. */
  savedAt: string | null;
  /** Newest last. */
  history: string[];
}

export const ADVISOR_NAME = "Aditya Sharma";

export const RESULT_LABELS: Record<DecisionResult, string> = {
  accepted: "Accepted",
  altered: "Altered",
  rejected: "Rejected",
};

export const RESULT_COLORS = { accepted: "success", altered: "warning", rejected: "error" } as const;

/** What an undecided plan is called once the meeting is over. */
export const CARRIED_LABEL = "Carried to next meeting";

export const changedTerms = (p: PlanDecision) => p.terms.filter((t) => p.agreed[t.id]?.trim() && p.agreed[t.id].trim() !== t.value);

/** What is still missing from a decision. Shown as a warning; it never blocks. */
export function decisionGap(p: PlanDecision): string | null {
  if (p.result === "altered" && changedTerms(p).length === 0) return "Enter what changed";
  if ((p.result === "altered" || p.result === "rejected") && !p.reason.trim()) return "Add the reason";
  return null;
}

export function countResults(plans: PlanDecision[]) {
  return {
    accepted: plans.filter((p) => p.result === "accepted").length,
    altered: plans.filter((p) => p.result === "altered").length,
    rejected: plans.filter((p) => p.result === "rejected").length,
    undecided: plans.filter((p) => p.result === null).length,
  };
}

export function newPlan(title: string, proposal: string): PlanDecision {
  const id = `added-${Date.now().toString(36)}`;
  return {
    id,
    title,
    summary: "",
    terms: [{ id: "proposal", label: "Proposal", value: proposal }],
    result: null,
    agreed: {},
    reason: "",
  };
}

/** A line for every plan whose decision differs from the saved one. */
export function describeChanges(before: PlanDecision[], after: PlanDecision[]): string[] {
  const label = (p: PlanDecision) => (p.result ? RESULT_LABELS[p.result] : "No decision");
  return after.flatMap((p) => {
    const old = before.find((o) => o.id === p.id);
    if (!old) return [`added “${p.title}” (${label(p)})`];
    if (old.result !== p.result) return [`changed “${p.title}” from ${label(old)} to ${label(p)}`];
    return JSON.stringify([old.agreed, old.reason]) !== JSON.stringify([p.agreed, p.reason])
      ? [`edited the details of “${p.title}”`]
      : [];
  });
}

export const clockTime = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export const newNote = (text: string): MeetingNoteEntry => ({ id: `note-${Date.now().toString(36)}`, at: clockTime(), text, done: false });

/** The prototype's today, with the real clock time. */
export function stamp(): string {
  const day = new Date(MEETINGS_TODAY).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return `${day}, ${clockTime()}`;
}

/** Plain text for the client: plans and results only. Advisor reasons stay out. */
export function clientSummary(title: string, plans: PlanDecision[]): string {
  const lines = plans.map((p) => {
    const result = p.result ? RESULT_LABELS[p.result] : CARRIED_LABEL;
    const terms = p.terms
      .map((t) => `${t.label}: ${(p.result === "altered" && p.agreed[t.id]?.trim()) || t.value}`)
      .join("; ");
    return `- ${p.title} — ${result}${p.result === "rejected" ? "" : ` (${terms})`}`;
  });
  return `${title}\n\n${lines.join("\n")}\n\nPlease reply to confirm this matches what you decided.`;
}

/* ---- Sample data ---- */

const plan = (
  id: string,
  title: string,
  summary: string,
  terms: [string, string, string][],
  rest: Partial<Pick<PlanDecision, "result" | "agreed" | "reason" | "heard">> = {}
): PlanDecision => ({
  id,
  title,
  summary,
  terms: terms.map(([tid, label, value]) => ({ id: tid, label, value })),
  result: null,
  agreed: {},
  reason: "",
  ...rest,
});

const SEED: Record<string, DecisionRecord> = {
  /* Today's meetings: proposals ready, nothing decided yet. */
  M002: {
    savedAt: null,
    history: [],
    plans: [
      plan("sip", "Raise your education SIP", "A higher monthly amount works towards closing the gap in the education fund.", [
        ["amount", "Monthly amount", "₹18,500"],
        ["start", "Starts", "June 2025"],
      ]),
      plan("policy", "Share your insurance policy", "Your policy details will complete our insurance records.", [
        ["by", "Share by", "26 May"],
      ]),
    ],
  },
  M004: {
    savedAt: null,
    history: [],
    plans: [
      plan("retirement", "Add a monthly retirement SIP", "Retirement is the highest-priority gap in your blueprint.", [
        ["amount", "Monthly amount", "₹15,000"],
        ["start", "Starts", "June 2025"],
      ]),
      plan("emergency", "Build an emergency fund", "Money set aside for unplanned expenses.", [
        ["cover", "Months of expenses", "6 months"],
      ]),
    ],
  },
  /* A completed meeting with a transcript. */
  M007: {
    savedAt: "10 May, 12:04",
    history: [],
    plans: [
      plan("allocation", "Keep the current investment mix", "No change to the family allocation.", [["mix", "Mix", "Current allocation"]], {
        result: "accepted",
        heard: "v2",
      }),
      plan("reserve", "Set aside a family emergency reserve", "A reserve for unplanned family expenses.", [["cover", "Months of expenses", "12 months"]], {
        result: "altered",
        agreed: { cover: "9 months" },
        reason: "A bonus due later this year covers part of the need.",
        heard: "v4",
      }),
      plan("global", "Add international equity", "Spread part of the equity holding outside India.", [["share", "Share of equity", "10%"]], {
        result: "rejected",
        reason: "The family wants to understand the currency risk first.",
        heard: "v6",
      }),
      plan("review", "Review the plan again", "A strategic review to check the plan.", [["when", "When", "In 6 months"]], {
        result: "accepted",
        heard: "v8",
      }),
    ],
  },
  M005: {
    savedAt: "14 May, 11:28",
    history: [],
    plans: [
      plan("policy", "Make the recommended insurance changes", "Update your cover as set out in the insurance review.", [["scope", "Scope", "Recommended policy changes"]], {
        result: "accepted",
        heard: "i2",
      }),
      plan("topup", "Add top-up health cover", "Extra cover on top of your current policy.", [["when", "Decide by", "At this meeting"]], {
        result: "altered",
        agreed: { when: "20 May, after comparing options" },
        reason: "Wants to compare top-up options before deciding.",
        heard: "i4",
      }),
    ],
  },
  M010: {
    savedAt: "8 May, 16:50",
    history: [],
    plans: [
      plan("allocation", "Keep the current portfolio mix", "No change to your allocation this year.", [["mix", "Mix", "Current allocation"]], {
        result: "accepted",
        heard: "s2",
      }),
      plan("stepup", "Increase your SIPs every year", "A yearly step-up in your monthly investments.", [["rate", "Yearly increase", "10%"]], {
        result: "altered",
        agreed: { rate: "5%" },
        reason: "Prefers a smaller step-up this year.",
        heard: "s4",
      }),
    ],
  },
  M012: {
    savedAt: "6 May, 10:40",
    history: [],
    plans: [
      plan("implement", "Get help implementing your goal plan", "We help you put the goal funding report into action.", [["start", "Starts", "May 2025"]], {
        heard: "l2",
      }),
      plan("lumpsum", "Invest a lump sum towards your goals", "A one-time amount in addition to monthly investing.", [["how", "How", "One-time investment"]], {
        result: "rejected",
        reason: "Prefers not to commit a lump sum now.",
        heard: "l4",
      }),
    ],
  },
  /* A completed meeting with no recording. */
  M013: {
    savedAt: "17 May, 15:32",
    history: [],
    plans: [
      plan("tax", "Complete tax-saving investments early", "Spread tax-saving investments across the year.", [["start", "Starts", "June 2025"]], {
        result: "accepted",
      }),
    ],
  },
};

const line = (id: string, at: string, speaker: "Advisor" | "Client", text: string): TranscriptSegment => ({ id, at, speaker, text });

/** Transcripts of the meeting itself (not of the meeting before it). */
export const MEETING_TRANSCRIPTS: Record<string, MeetingTranscript> = {
  M005: {
    recordedOn: "14 May 2025",
    length: "25 min",
    consent: "Sample transcript — recorded with the client's consent",
    segments: [
      line("i1", "02:30", "Advisor", "The insurance review recommends a few policy changes. Are you happy for us to go ahead?"),
      line("i2", "03:15", "Client", "Yes, those recommendations make sense. Let's go ahead."),
      line("i3", "14:05", "Advisor", "I'd also suggest deciding on top-up health cover today."),
      line("i4", "15:20", "Client", "I want to compare the options first. I can decide by the twentieth."),
    ],
  },
  M010: {
    recordedOn: "8 May 2025",
    length: "45 min",
    consent: "Sample transcript — recorded with the client's consent",
    segments: [
      line("s1", "06:40", "Advisor", "Your annual summary supports keeping the current portfolio mix."),
      line("s2", "07:22", "Client", "Agreed, no changes there."),
      line("s3", "28:10", "Advisor", "I'd suggest stepping up your SIPs by ten percent every year."),
      line("s4", "29:48", "Client", "Can we make it five percent this year?"),
    ],
  },
  M012: {
    recordedOn: "6 May 2025",
    length: "35 min",
    consent: "Sample transcript — recorded with the client's consent",
    segments: [
      line("l1", "21:00", "Advisor", "Would you like our help putting the goal funding plan into action?"),
      line("l2", "21:45", "Client", "I need to think about it. I'll let you know."),
      line("l3", "27:30", "Advisor", "Another option is a one-time lump sum towards the goals."),
      line("l4", "28:18", "Client", "I'd rather not put in a lump sum right now."),
    ],
  },
  M007: {
    recordedOn: "10 May 2025",
    length: "60 min",
    consent: "Sample transcript — recorded with the client's consent",
    segments: [
      line("v1", "03:10", "Advisor", "The long-term strategy still lines up with your family goals, so I suggest we keep the current investment mix."),
      line("v2", "04:02", "Client", "Yes, let's keep it as it is."),
      line("v3", "18:25", "Advisor", "I'd also suggest an emergency reserve covering twelve months of family expenses."),
      line("v4", "20:11", "Client", "Twelve feels like a lot with the bonus due later this year. Let's do nine months."),
      line("v5", "31:40", "Advisor", "One more idea: moving ten percent of your equity into international funds."),
      line("v6", "33:05", "Client", "Not for now. We want to understand the currency risk first."),
      line("v7", "52:30", "Advisor", "Understood. Shall we review the whole plan again in six months?"),
      line("v8", "52:48", "Client", "Six months works for us."),
    ],
  },
};

/* ---- Store, per meeting. In-session only. ---- */

const store = new Map<string, DecisionRecord>(Object.entries(SEED));
const listeners = new Set<() => void>();
const EMPTY: DecisionRecord = { plans: [], savedAt: null, history: [] };

export function setDecisionRecord(meetingId: string, record: DecisionRecord) {
  store.set(meetingId, record);
  listeners.forEach((l) => l());
}

export function useDecisionRecord(meetingId: string): DecisionRecord {
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  };
  const get = () => store.get(meetingId) ?? EMPTY;
  return useSyncExternalStore(subscribe, get, get);
}

/* ---- Client view channel ---- */

export const clientViewChannel = (meetingId: string) => `fincaree-client-view-${meetingId}`;

/** Client-safe parts of a library item: no tags, compliance notes or other clients. */
export interface ClientContent {
  id: string;
  title: string;
  description: string;
  typeLabel: string;
  meta?: string;
  media?: { kind: "video" | "image"; url?: string; posterUrl?: string };
}

/** What is on the client's screen. */
export type ClientScreen =
  | { kind: "plan"; plan: PlanProposal; position: number; total: number }
  | { kind: "content"; content: ClientContent };

export type ClientViewMessage =
  | { type: "ready" }
  | { type: "show"; screen: ClientScreen | null }
  | { type: "ended" };

/** Strips a decision down to what the client may see. */
export const toProposal = ({ id, title, summary, terms }: PlanDecision): PlanProposal => ({ id, title, summary, terms });
