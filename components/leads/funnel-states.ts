/* ============================================================
   The six lead states, shared by the board's columns and the Lead
   funnel's rows, in this order:
     New Lead · Discovery Call Scheduled · Follow-up Required ·
     Conversion Ready · Converted · Not Converted

   The first four are read from the pipeline; the stages that make
   each one up are listed below, so no real lead is left out:
     New Lead                  Suggested, Invited
     Discovery Call Scheduled  Discovery Call
     Follow-up Required        Awaiting Reply, Needs Follow-up
                               (tabs: Contact / Contacted, by whether
                               a reminder or follow-up has gone out)
     Conversion Ready          Ready for Advice, Plan Discussion,
                               Decision Pending
   A converted lead leaves the pipeline and becomes a client, so
   Converted and Not Converted have no stage. They use
   SAMPLE_OUTCOME_LEADS, invented for the prototype and marked as
   samples wherever they show. Replace them with real outcome
   records when those exist.
   ============================================================ */

import { type PipelineLead, type PipelineStageId } from "./pipeline-data";

export type FunnelStateId = "new" | "discovery" | "follow-up" | "payment" | "converted" | "not-converted";

export interface FunnelState {
  id: FunnelStateId;
  label: string;
  subtitle: string;
  accent: string;
  /** Pipeline stages that count as this state. Empty for sample-only states. */
  stageIds: PipelineStageId[];
  /** Tabs inside its board column, each keeping the leads that pass `test`. */
  subTabs?: { id: string; label: string; test: (lead: PipelineLead) => boolean }[];
}

/** A lead we have reached out to at least once: a reminder or a follow-up has gone out. */
export const isContacted = (lead: PipelineLead) => (lead.remindersSent ?? 0) > 0 || (lead.followUpAttempts ?? 0) > 0;

export const FUNNEL_STATES: FunnelState[] = [
  { id: "new", label: "New Lead", subtitle: "Matched to you or invited by you", accent: "var(--color-blue-600)", stageIds: ["suggested", "invited"] },
  { id: "discovery", label: "Discovery Call Scheduled", subtitle: "Booked, or being scheduled, with clients", accent: "var(--bg-brand-primary)", stageIds: ["discovery-call"],
    // By when the call is. A lead accepted but not yet booked has no date, so it waits under Later.
    subTabs: [
      { id: "today", label: "Today", test: (l) => !!l.meetingLabel?.startsWith("Today") },
      { id: "tomorrow", label: "Tomorrow", test: (l) => !!l.meetingLabel?.startsWith("Tomorrow") },
      { id: "later", label: "Later", test: (l) => !l.meetingLabel?.startsWith("Today") && !l.meetingLabel?.startsWith("Tomorrow") },
    ],
  },
  {
    id: "follow-up", label: "Follow-up Required", subtitle: "Past the buffer days after discovery call", accent: "var(--color-warning-700)", stageIds: ["awaiting-details", "needs-followup"],
    subTabs: [
      { id: "contact", label: "Contact", test: (l) => !isContacted(l) },
      { id: "contacted", label: "Contacted", test: isContacted },
    ],
  },
  {
    id: "payment", label: "Conversion Ready", subtitle: "Interested leads, ready to convert", accent: "var(--color-info-600)", stageIds: ["ready-for-advice", "plan-discussion", "decision-pending"],
  },
  { id: "converted", label: "Converted", subtitle: "Subscribed, and now a client", accent: "var(--color-success-700)", stageIds: [] },
  { id: "not-converted", label: "Not Converted", subtitle: "Decided not to continue", accent: "var(--color-grey-500)", stageIds: [] },
];

export const isSampleState = (s: FunnelState) => s.stageIds.length === 0;

export interface SampleOutcomeLead {
  id: string;
  state: FunnelStateId;
  name: string;
  age: string;
  occupation: string;
  goal: string;
  experience: string;
  /** The plan a converted lead chose: Silver, Gold or Platinum. */
  plan?: string;
  /** When, or why: "Subscribed 12 Sep", "Chose another adviser · 9 Sep". */
  detail: string;
}

/** Sample leads for the two states the pipeline doesn't track. Invented, plan tiers included. */
export const SAMPLE_OUTCOME_LEADS: SampleOutcomeLead[] = [
  { id: "sample-c1", state: "converted", name: "Isha Menon", age: "55–65", occupation: "Retired", goal: "Retirement", experience: "Existing investor", plan: "Gold", detail: "Subscribed 12 Sep" },
  { id: "sample-c2", state: "converted", name: "Varun Desai", age: "35–45", occupation: "Salaried", goal: "Buy a home", experience: "First-time investor", plan: "Silver", detail: "Subscribed 10 Sep" },
  { id: "sample-c3", state: "converted", name: "Pooja Nair", age: "35–45", occupation: "Business Owner", goal: "Child's education", experience: "Existing investor", plan: "Gold", detail: "Subscribed 8 Sep" },
  { id: "sample-c4", state: "converted", name: "Imran Khan", age: "45–55", occupation: "Business Owner", goal: "Wealth building", experience: "Existing investor", plan: "Platinum", detail: "Subscribed 3 Sep" },
  { id: "sample-c5", state: "converted", name: "Divya Rao", age: "45–55", occupation: "Salaried", goal: "Retirement", experience: "First-time investor", plan: "Silver", detail: "Subscribed 1 Sep" },
  { id: "sample-n1", state: "not-converted", name: "Rohan Gupta", age: "35–45", occupation: "Salaried", goal: "Wealth building", experience: "Existing investor", detail: "Chose another adviser · 9 Sep" },
  { id: "sample-n2", state: "not-converted", name: "Anjali Bose", age: "35–45", occupation: "Salaried", goal: "Buy a home", experience: "First-time investor", detail: "Not ready to start · 5 Sep" },
];

/** Leads in a state, and how many. Sample states count their sample leads. */
export const leadsIn = (state: FunnelState, leads: PipelineLead[]) => leads.filter((l) => state.stageIds.includes(l.stage));
export const countIn = (state: FunnelState, leads: PipelineLead[]) =>
  isSampleState(state) ? SAMPLE_OUTCOME_LEADS.filter((l) => l.state === state.id).length : leadsIn(state, leads).length;

/** The one line under a state's name: what in it is worth a glance, or null. */
export function stateNote(state: FunnelState, leads: PipelineLead[]): { text: string; warn?: boolean } | null {
  if (isSampleState(state)) return { text: "Sample" };
  const inState = leadsIn(state, leads);
  const n = (list: PipelineLead[]) => list.length;
  switch (state.id) {
    case "new": {
      const waiting = n(inState.filter((l) => l.stage === "suggested"));
      return waiting > 0 ? { text: `${waiting} waiting for you`, warn: true } : null;
    }
    case "discovery": {
      const today = n(inState.filter((l) => l.meetingLabel?.startsWith("Today")));
      return today > 0 ? { text: `${today} today` } : null;
    }
    case "follow-up": {
      const stale = n(inState.filter((l) => l.lastActivitySort >= 5));
      return stale > 0 ? { text: `${stale} stale · 5+ days`, warn: true } : null;
    }
    default: {
      const hot = n(inState.filter((l) => l.highIntent));
      return hot > 0 ? { text: `${hot} high intent` } : null;
    }
  }
}
