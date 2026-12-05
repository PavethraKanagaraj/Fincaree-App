/* ============================================================
   Lead Pipeline — mock data.
   Pre-plan-selection conversion journey only. Leads arrive from the
   Fincaree customer platform two ways: Fincaree suggests the advisor
   (the lead starts in Suggested until the advisor accepts), or the
   client books a Discovery Call themselves (the lead starts at
   Discovery Call). An advisor can also invite their own contacts; they wait in Invited until they join. Direct subscribers never appear here — they go
   straight to Clients. A lead leaves the board the moment they select
   a plan — KYC and onboarding belong to the Client Workspace.
   ============================================================ */

import { Sparkles, Send, Compass, MessageCircle, AlertTriangle, CheckCircle2, HandCoins, LucideIcon } from "lucide-react";

export type PipelineStageId =
  | "suggested"
  | "invited"
  | "discovery-call"
  | "awaiting-details"
  | "needs-followup"
  | "ready-for-advice"
  | "plan-discussion"
  | "decision-pending";

export type StageType = "inbound" | "touchpoint" | "client-action" | "attention" | "ready" | "decision";

export interface PipelineStageInfo {
  id: PipelineStageId;
  number: string;
  title: string;
  type: StageType;
  typeLabel: string;
  typeIcon: LucideIcon;
  subtitle: string;
  accent: string;
}

export const PIPELINE_STAGES: PipelineStageInfo[] = [
  { id: "suggested", number: "1", title: "Suggested", type: "inbound", typeLabel: "New from Fincaree", typeIcon: Sparkles, subtitle: "Matched to you by Fincaree, not yet booked", accent: "var(--color-blue-600)" },
  { id: "invited", number: "2", title: "Invited", type: "client-action", typeLabel: "Client Action", typeIcon: Send, subtitle: "Invited by you, waiting for them to join", accent: "var(--color-blue-400)" },
  { id: "discovery-call", number: "3", title: "Discovery Call", type: "touchpoint", typeLabel: "Advisor Touchpoint", typeIcon: Compass, subtitle: "Booked, or being scheduled, with clients", accent: "var(--bg-brand-primary)" },
  { id: "awaiting-details", number: "4", title: "Awaiting Reply", type: "client-action", typeLabel: "Client Action", typeIcon: HandCoins, subtitle: "Waiting to hear back after discovery", accent: "var(--color-grey-500)" },
  { id: "needs-followup", number: "5", title: "Needs Follow-up", type: "attention", typeLabel: "Needs Attention", typeIcon: AlertTriangle, subtitle: "No reply within the expected time", accent: "var(--color-warning-700)" },
  { id: "ready-for-advice", number: "6", title: "Ready for Advice", type: "ready", typeLabel: "Ready", typeIcon: CheckCircle2, subtitle: "Ready for you to prepare a plan", accent: "var(--color-success-700)" },
  { id: "plan-discussion", number: "7", title: "Plan Discussion", type: "touchpoint", typeLabel: "Advisor Touchpoint", typeIcon: MessageCircle, subtitle: "Financial Blueprint meetings", accent: "var(--bg-brand-primary)" },
  { id: "decision-pending", number: "8", title: "Decision Pending", type: "decision", typeLabel: "Decision", typeIcon: HandCoins, subtitle: "Plan shared, client considering", accent: "var(--color-error-500)" },
];

export function pipelineStageIndex(stage: PipelineStageId): number {
  return PIPELINE_STAGES.findIndex((s) => s.id === stage);
}

/* ---- Lead card — fields are stage-shaped, not one generic record.
   A Discovery Call card doesn't carry a completeness bar, and a
   Ready for Advice card doesn't carry a meeting time — each stage
   only fills the fields it actually has. ---- */

/** Where the lead came from. An own contact is invited by the advisor. Direct subscribers skip this pipeline and go straight to Clients. */
export type LeadSource = "suggested" | "self-booked" | "own-contact";

export const LEAD_SOURCE_LABEL: Record<LeadSource, string> = {
  suggested: "Suggested by Fincaree",
  "self-booked": "Self-booked",
  "own-contact": "Own contact",
};

/** A call the advisor has set a reminder for. Kept on the lead; nothing alerts anyone. */
export interface CallReminder {
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM */
  time: string;
  note: string;
}

/** What Fincaree knows about a matched lead, one value per tag category. */
export interface LeadTags {
  age: string;          // 35–45, 45–55, 55–65
  occupation: string;   // Salaried, Business Owner, Retired
  goal: string;         // Retirement, Wealth Creation, Tax Planning
  range: string;        // ₹10–25L, ₹25–50L, ₹50L–1Cr
  experience: string;   // First-time investor, Existing investor
  interest: "High" | "Medium" | "Low";
}

/** Plan tag colours, as in the client plan chart: Platinum green, Gold orange, Silver grey. */
export const PLAN_TAG_COLOR: Record<string, "brand" | "warning" | "grey"> = { Platinum: "brand", Gold: "warning", Silver: "grey" };

/** The advisor's note on a lead close to converting: the concern, the next step and the plan to suggest. */
export interface ConversionNote {
  note: string;
  /** How the lead sounds, as Finny reads the note and their answers. Sample readings in this prototype. */
  sentiment: { tone: "positive" | "mixed" | "hesitant"; signal: string };
  next: { kind: "call" | "mail" | "meeting"; label: string; date: string };
  suggestedPlan: "Silver" | "Gold" | "Platinum";
}

export interface PipelineLead {
  id: string;
  slug: string;
  name: string;
  initials: string;
  /** Primary goal — also what search, briefs and AI copy read. */
  goal: string;
  /** Every goal the lead named, primary first. Falls back to [goal]. */
  goals?: string[];
  timeline: string;
  stage: PipelineStageId;
  source: LeadSource;

  // suggested: sample profile tags (invited leads have none until they book)
  tags?: LeadTags;
  matchReasons?: string[];
  suggestedLabel?: string;

  // discovery-call / plan-discussion (meeting touchpoints)
  meetingLabel?: string;
  meetingFacts?: string[];

  // awaiting-reply
  completedNote?: string;
  remindersSent?: number;

  // follow-up: the lead cancelled the discovery call, so the advisor reaches out to rebook
  callCancelled?: boolean;

  // needs-followup
  noResponseNote?: string;
  lastActivityNote?: string;
  followUpAttempts?: number;


  // conversion ready (ready-for-advice, plan-discussion, decision-pending)
  conversionNote?: ConversionNote;

  // decision-pending
  planSharedNote?: string;
  decisionNote?: string;

  statusTag: string;
  ctaLabel: string;

  /** Set from the follow-up actions on the card. */
  callReminder?: CallReminder;

  /** What the lead said on the discovery call, in the advisor's words. Sample text in this prototype. */
  meetingNote?: string;
  /** Keywords the advisor entered after the call. */
  keywords?: string[];

  /** Ids of content the advisor has shared with this lead. */
  sharedContent?: string[];

  lastActivitySort: number; // days ago, for search/filter
  highIntent: boolean;
  meetingThisWeek: boolean;
}

/** All of a lead's goals, primary first. */
export function leadGoals(lead: PipelineLead): string[] {
  return lead.goals ?? (lead.goal ? [lead.goal] : []);
}

export const PIPELINE_LEADS: PipelineLead[] = [
  // ---- 01 Suggested (matched by Fincaree, awaiting advisor accept) ----
  { id: "S1", tags: { age: "45–55", occupation: "Salaried", goal: "Retirement", range: "₹50L–1Cr", experience: "Existing investor", interest: "High" }, slug: "ritika-bose", name: "Ritika Bose", initials: "RB", goal: "Retirement", goals: ["Retirement", "Wealth building"], timeline: "20 yrs", stage: "suggested", source: "suggested", suggestedLabel: "Matched today, 8:40 AM", matchReasons: ["Retirement goal matches your focus", "Income range: ₹25–35L", "Moderate risk"], statusTag: "New today", ctaLabel: "Review match →", lastActivitySort: 0, highIntent: true, meetingThisWeek: false },
  { id: "S2", tags: { age: "35–45", occupation: "Salaried", goal: "Buy a home", range: "₹10–25L", experience: "First-time investor", interest: "Medium" }, slug: "harsh-vora", name: "Harsh Vora", initials: "HV", goal: "Buy a home", timeline: "4 yrs", stage: "suggested", source: "suggested", suggestedLabel: "Matched today, 9:15 AM", matchReasons: ["Home purchase goal matches your focus", "Income range: ₹18–25L", "Conservative risk"], statusTag: "New today", ctaLabel: "Review match →", lastActivitySort: 0, highIntent: false, meetingThisWeek: false },
  { id: "S3", tags: { age: "35–45", occupation: "Business Owner", goal: "Child's education", range: "₹25–50L", experience: "Existing investor", interest: "High" }, slug: "lavanya-pillai", name: "Lavanya Pillai", initials: "LP", goal: "Child's education", goals: ["Child's education", "Buy a home"], timeline: "9 yrs", stage: "suggested", source: "suggested", suggestedLabel: "Matched today, 10:05 AM", matchReasons: ["Education planning is in your top goals", "Income range: ₹20–30L", "Moderate risk"], statusTag: "New today", ctaLabel: "Review match →", lastActivitySort: 0, highIntent: false, meetingThisWeek: false },
  { id: "S4", tags: { age: "45–55", occupation: "Business Owner", goal: "Wealth Creation", range: "₹50L–1Cr", experience: "Existing investor", interest: "High" }, slug: "dev-chawla", name: "Dev Chawla", initials: "DC", goal: "Wealth building", goals: ["Wealth building", "Buy a home", "Retirement"], timeline: "12 yrs", stage: "suggested", source: "suggested", suggestedLabel: "Matched yesterday, 5:30 PM", matchReasons: ["Wealth growth matches your focus", "Income range: ₹35–50L", "Aggressive risk"], statusTag: "Waiting 1 day", ctaLabel: "Review match →", lastActivitySort: 1, highIntent: true, meetingThisWeek: false },
  { id: "S5", tags: { age: "55–65", occupation: "Retired", goal: "Retirement", range: "₹10–25L", experience: "First-time investor", interest: "Low" }, slug: "isha-menon", name: "Isha Menon", initials: "IM", goal: "Retirement", timeline: "16 yrs", stage: "suggested", source: "suggested", suggestedLabel: "Matched yesterday, 2:10 PM", matchReasons: ["Retirement goal matches your focus", "Income range: ₹15–22L", "Conservative risk"], statusTag: "Waiting 1 day", ctaLabel: "Review match →", lastActivitySort: 1, highIntent: false, meetingThisWeek: false },

  // ---- 02 Invited (advisor's own contacts, waiting to join Fincaree) ----
  { id: "I1", slug: "nandini-rao", name: "Nandini Rao", initials: "NR", goal: "Retirement", timeline: "", stage: "invited", source: "own-contact", completedNote: "Invite sent · 2 days ago", remindersSent: 0, statusTag: "Invite sent", ctaLabel: "Resend invite →", lastActivitySort: 2, highIntent: false, meetingThisWeek: false },
  { id: "I2", slug: "farhan-qureshi", name: "Farhan Qureshi", initials: "FQ", goal: "", timeline: "", stage: "invited", source: "own-contact", completedNote: "Invite sent · 6 days ago", remindersSent: 1, statusTag: "Not opened yet", ctaLabel: "Resend invite →", lastActivitySort: 6, highIntent: false, meetingThisWeek: false },

  // ---- 03 Discovery Call ----
  { id: "P1", tags: { age: "35–45", occupation: "Business Owner", goal: "-", range: "₹25–50L", experience: "Existing investor", interest: "High" }, slug: "anita-thomas", name: "Anita Thomas", initials: "AT", goal: "Wealth building", goals: ["Wealth building", "Retirement", "Child's education"], timeline: "10 yrs", stage: "discovery-call", source: "self-booked", meetingLabel: "Today, 11:00 AM", meetingFacts: ["Moderate risk", "Income range: ₹15–25L"], statusTag: "High intent", ctaLabel: "Prepare for meeting →", lastActivitySort: 0, highIntent: true, meetingThisWeek: true },
  { id: "P2", sharedContent: ["ct-115"], tags: { age: "35–45", occupation: "Salaried", goal: "-", range: "₹10–25L", experience: "First-time investor", interest: "Medium" }, slug: "arjun-nair", name: "Arjun Nair", initials: "AN", goal: "Buy a home", timeline: "5 yrs", stage: "discovery-call", source: "suggested", meetingLabel: "Today, 2:30 PM", meetingFacts: ["Conservative risk", "Income range: ₹10–15L"], statusTag: "First-time buyer", ctaLabel: "Prepare for meeting →", lastActivitySort: 0, highIntent: false, meetingThisWeek: true },
  { id: "P3", tags: { age: "35–45", occupation: "Salaried", goal: "-", range: "₹25–50L", experience: "First-time investor", interest: "Medium" }, slug: "meera-iyer", name: "Meera Iyer", initials: "MI", goal: "Buy a home", goals: ["Buy a home", "Child's education"], timeline: "6 yrs", stage: "discovery-call", source: "self-booked", meetingLabel: "Tomorrow, 10:00 AM", meetingFacts: ["Moderate risk", "Income range: ₹20–30L"], statusTag: "Referred by client", ctaLabel: "Prepare for meeting →", lastActivitySort: 0, highIntent: false, meetingThisWeek: true },
  { id: "P4", tags: { age: "45–55", occupation: "Business Owner", goal: "-", range: "₹50L–1Cr", experience: "Existing investor", interest: "High" }, slug: "rohit-sharma", name: "Rohit Sharma", initials: "RS", goal: "Wealth building", goals: ["Wealth building", "Retirement", "Buy a home"], timeline: "12 yrs", stage: "discovery-call", source: "self-booked", meetingLabel: "Today, 3:00 PM", meetingFacts: ["Aggressive risk", "Income range: ₹30–40L"], statusTag: "High intent", ctaLabel: "Prepare for meeting →", lastActivitySort: 0, highIntent: true, meetingThisWeek: true },
  { id: "P5", tags: { age: "45–55", occupation: "Salaried", goal: "-", range: "₹10–25L", experience: "First-time investor", interest: "Low" }, slug: "divya-menon", name: "Divya Menon", initials: "DM", goal: "Retirement", timeline: "18 yrs", stage: "discovery-call", source: "suggested", meetingLabel: "Fri, 19 Sep · 9:30 AM", meetingFacts: ["Conservative risk", "Income range: ₹15–25L"], statusTag: "Early planner", ctaLabel: "Prepare for meeting →", lastActivitySort: 1, highIntent: false, meetingThisWeek: true },
  { id: "P6", tags: { age: "35–45", occupation: "Salaried", goal: "-", range: "₹25–50L", experience: "Existing investor", interest: "Medium" }, slug: "aman-gupta", name: "Aman Gupta", initials: "AG", goal: "Child's education", goals: ["Child's education", "Wealth building"], timeline: "8 yrs", stage: "discovery-call", source: "self-booked", meetingLabel: "Mon, 22 Sep · 1:00 PM", meetingFacts: ["Moderate risk", "Income range: ₹25–35L"], statusTag: "New parent", ctaLabel: "Prepare for meeting →", lastActivitySort: 2, highIntent: false, meetingThisWeek: true },
  { id: "P7", tags: { age: "35–45", occupation: "Salaried", goal: "-", range: "₹10–25L", experience: "First-time investor", interest: "Medium" }, slug: "pooja-reddy", name: "Pooja Reddy", initials: "PR", goal: "Buy a home", timeline: "4 yrs", stage: "discovery-call", source: "self-booked", meetingLabel: "Wed, 24 Sep · 11:30 AM", meetingFacts: ["Moderate risk", "Income range: ₹18–28L"], statusTag: "Comparing advisors", ctaLabel: "Prepare for meeting →", lastActivitySort: 2, highIntent: false, meetingThisWeek: true },
  { id: "P8", tags: { age: "45–55", occupation: "Business Owner", goal: "-", range: "₹25–50L", experience: "Existing investor", interest: "High" }, slug: "sameer-khan", name: "Sameer Khan", initials: "SK2", goal: "Wealth building", goals: ["Wealth building", "Retirement"], timeline: "7 yrs", stage: "discovery-call", source: "self-booked", meetingLabel: "Thu, 25 Sep · 4:30 PM", meetingFacts: ["Moderate risk", "Income range: ₹22–32L"], statusTag: "High intent", ctaLabel: "Prepare for meeting →", lastActivitySort: 1, highIntent: true, meetingThisWeek: true },

  // ---- 04 Awaiting Reply ----
  { id: "P9", meetingNote: "Wants to think it over. Asked who else I have helped retire.", keywords: ["trust", "track record"], tags: { age: "55–65", occupation: "Retired", goal: "-", range: "₹10–25L", experience: "First-time investor", interest: "Low" }, slug: "karan-singh", name: "Karan Singh", initials: "KS", goal: "Retirement", timeline: "15 yrs", stage: "awaiting-details", source: "suggested", completedNote: "Discovery completed · 3 days ago", remindersSent: 2, statusTag: "2 reminders sent", ctaLabel: "View details →", lastActivitySort: 3, highIntent: false, meetingThisWeek: false },
  { id: "P10", meetingNote: "Liked the approach. Asked what the annual fee covers.", keywords: ["fees"], sharedContent: ["ct-001"], tags: { age: "35–45", occupation: "Salaried", goal: "-", range: "₹25–50L", experience: "Existing investor", interest: "High" }, slug: "devang-shah", name: "Devang Shah", initials: "DS", goal: "Wealth building", goals: ["Wealth building", "Child's education", "Retirement"], timeline: "10 yrs", stage: "awaiting-details", source: "self-booked", completedNote: "Discovery completed · 4 days ago", remindersSent: 0, statusTag: "Awaiting response", ctaLabel: "View details →", lastActivitySort: 4, highIntent: false, meetingThisWeek: false },
  { id: "P11", meetingNote: "Bonus is due next quarter, so not sure now is the time.", keywords: ["timing", "next quarter"], tags: { age: "45–55", occupation: "Business Owner", goal: "-", range: "₹25–50L", experience: "Existing investor", interest: "High" }, slug: "priyanka-rao", name: "Priyanka Rao", initials: "PR2", goal: "Buy a home", goals: ["Buy a home", "Retirement"], timeline: "5 yrs", stage: "awaiting-details", source: "self-booked", completedNote: "Discovery completed · 2 days ago", remindersSent: 1, statusTag: "Awaiting response", ctaLabel: "View details →", lastActivitySort: 2, highIntent: false, meetingThisWeek: false },
  { id: "P12", meetingNote: "Asked how my fee compares with their bank manager.", keywords: ["fees", "comparison"], tags: { age: "35–45", occupation: "Salaried", goal: "-", range: "₹10–25L", experience: "First-time investor", interest: "Medium" }, slug: "vivek-malhotra", name: "Vivek Malhotra", initials: "VM", goal: "Retirement", timeline: "20 yrs", stage: "awaiting-details", source: "self-booked", completedNote: "Discovery completed · 5 days ago", remindersSent: 2, statusTag: "2 reminders sent", ctaLabel: "View details →", lastActivitySort: 5, highIntent: false, meetingThisWeek: false },
  { id: "P13", meetingNote: "Cancelled the call. Unsure they need an advisor at all.", keywords: ["value", "cancelled"], tags: { age: "35–45", occupation: "Business Owner", goal: "-", range: "₹25–50L", experience: "First-time investor", interest: "Medium" }, slug: "anjali-desai", name: "Anjali Desai", initials: "AD", goal: "Wealth building", timeline: "9 yrs", stage: "awaiting-details", callCancelled: true, source: "self-booked", completedNote: "Call cancelled · 1 day ago", remindersSent: 0, statusTag: "Just started", ctaLabel: "View details →", lastActivitySort: 1, highIntent: false, meetingThisWeek: false },
  { id: "P14", meetingNote: "Cancelled the call. Busy month at work.", keywords: ["timing", "busy"], tags: { age: "45–55", occupation: "Salaried", goal: "-", range: "₹50L–1Cr", experience: "Existing investor", interest: "High" }, slug: "rajesh-kumar", name: "Rajesh Kumar", initials: "RK", goal: "Child's education", timeline: "10 yrs", stage: "awaiting-details", callCancelled: true, source: "self-booked", completedNote: "Call cancelled · 3 days ago", remindersSent: 1, statusTag: "Awaiting response", ctaLabel: "View details →", lastActivitySort: 3, highIntent: false, meetingThisWeek: false },
  { id: "P15", meetingNote: "Wants a flat soon, nervous about the EMI.", keywords: ["EMI", "budget"], tags: { age: "55–65", occupation: "Retired", goal: "-", range: "₹10–25L", experience: "First-time investor", interest: "Low" }, slug: "neha-joshi", name: "Neha Joshi", initials: "NJ", goal: "Buy a home", timeline: "6 yrs", stage: "awaiting-details", source: "self-booked", completedNote: "Discovery completed · 6 days ago", remindersSent: 2, statusTag: "2 reminders sent", ctaLabel: "View details →", lastActivitySort: 6, highIntent: false, meetingThisWeek: false },

  // ---- 05 Needs Follow-up ----
  { id: "P16", meetingNote: "Went quiet after asking how risky equity is.", keywords: ["risky equity"], tags: { age: "35–45", occupation: "Salaried", goal: "-", range: "₹25–50L", experience: "Existing investor", interest: "High" }, slug: "rahul-verma", name: "Rahul Verma", initials: "RV", goal: "Wealth building", goals: ["Wealth building", "Buy a home"], timeline: "8 yrs", stage: "needs-followup", source: "self-booked", noResponseNote: "No response for 7 days", lastActivityNote: "Last activity: 9 Sep", followUpAttempts: 2, statusTag: "Follow-up due", ctaLabel: "Send reminder →", lastActivitySort: 7, highIntent: false, meetingThisWeek: false },
  { id: "P17", meetingNote: "Spouse wants to be on the next call.", keywords: ["spouse"], tags: { age: "45–55", occupation: "Business Owner", goal: "-", range: "₹25–50L", experience: "Existing investor", interest: "High" }, slug: "sneha-kulkarni", name: "Sneha Kulkarni", initials: "SK3", goal: "Buy a home", timeline: "5 yrs", stage: "needs-followup", source: "self-booked", noResponseNote: "No response for 6 days", lastActivityNote: "Last activity: 10 Sep", followUpAttempts: 1, statusTag: "Follow-up due", ctaLabel: "Send reminder →", lastActivitySort: 6, highIntent: false, meetingThisWeek: false },
  { id: "P18", meetingNote: "Already has an agent and does not see why to switch.", keywords: ["trust", "existing agent"], tags: { age: "35–45", occupation: "Salaried", goal: "-", range: "₹10–25L", experience: "First-time investor", interest: "Medium" }, slug: "ajay-bhatt", name: "Ajay Bhatt", initials: "AB", goal: "Retirement", goals: ["Retirement", "Child's education", "Wealth building"], timeline: "15 yrs", stage: "needs-followup", source: "self-booked", noResponseNote: "No response for 8 days", lastActivityNote: "Last activity: 8 Sep", followUpAttempts: 2, statusTag: "Follow-up due", ctaLabel: "Send reminder →", lastActivitySort: 8, highIntent: false, meetingThisWeek: false },

  // ---- 06 Ready for Advice ----
  { id: "P19", meetingNote: "Asked twice about annual fees.", keywords: ["fees", "annual fee"], sharedContent: ["ct-108"], conversionNote: { sentiment: { tone: "hesitant", signal: "Worried about cost" }, note: "Concerned about annual fees. Explain ongoing retirement guidance and show what the advisory covers.", next: { kind: "call", label: "Follow-up call", date: "17 Sep" }, suggestedPlan: "Gold" }, tags: { age: "35–45", occupation: "Business Owner", goal: "-", range: "₹25–50L", experience: "First-time investor", interest: "Medium" }, slug: "rhea-malhotra", name: "Rhea Malhotra", initials: "RM", goal: "Retirement", goals: ["Retirement", "Buy a home"], timeline: "15 yrs", stage: "ready-for-advice", source: "self-booked", statusTag: "Ready for planning", ctaLabel: "View profile →", lastActivitySort: 1, highIntent: true, meetingThisWeek: false },
  { id: "P20", meetingNote: "Keen to grow wealth and comfortable with risk.", keywords: ["growth"], sharedContent: ["ct-108"], conversionNote: { sentiment: { tone: "positive", signal: "Eager, wants growth" }, note: "Comfortable with risk and wants growth. Walk through the portfolio approach and expected review cadence.", next: { kind: "call", label: "Follow-up call", date: "17 Sep" }, suggestedPlan: "Platinum" }, tags: { age: "45–55", occupation: "Salaried", goal: "-", range: "₹50L–1Cr", experience: "Existing investor", interest: "High" }, slug: "vikram-patel", name: "Vikram Patel", initials: "VP", goal: "Wealth building", goals: ["Wealth building", "Retirement", "Buy a home"], timeline: "10 yrs", stage: "ready-for-advice", source: "suggested", statusTag: "Ready for planning", ctaLabel: "View profile →", lastActivitySort: 1, highIntent: true, meetingThisWeek: false },
  { id: "P21", meetingNote: "Wants to buy in 4 years. Worried about the down payment.", keywords: ["down payment", "budget"], conversionNote: { sentiment: { tone: "mixed", signal: "Interested, timing matters" }, note: "Wants to buy within 4 years. Compare saving for the down payment against loan timing.", next: { kind: "mail", label: "Send plan summary", date: "18 Sep" }, suggestedPlan: "Silver" }, tags: { age: "55–65", occupation: "Retired", goal: "-", range: "₹10–25L", experience: "First-time investor", interest: "Low" }, slug: "kavya-nair", name: "Kavya Nair", initials: "KN", goal: "Buy a home", timeline: "5 yrs", stage: "ready-for-advice", source: "self-booked", statusTag: "Ready for planning", ctaLabel: "View profile →", lastActivitySort: 0, highIntent: true, meetingThisWeek: false },
  { id: "P22", meetingNote: "Retiring in 5 years and does not want to lose capital.", keywords: ["safety", "capital"], conversionNote: { sentiment: { tone: "hesitant", signal: "Cautious about capital safety" }, note: "Close to retirement and cautious. Reassure on capital safety and income stability.", next: { kind: "call", label: "Follow-up call", date: "18 Sep" }, suggestedPlan: "Gold" }, tags: { age: "35–45", occupation: "Salaried", goal: "-", range: "₹25–50L", experience: "Existing investor", interest: "High" }, slug: "suresh-iyer", name: "Suresh Iyer", initials: "SI", goal: "Retirement", timeline: "15 yrs", stage: "ready-for-advice", source: "self-booked", statusTag: "Ready for planning", ctaLabel: "View profile →", lastActivitySort: 2, highIntent: false, meetingThisWeek: false },
  { id: "P23", meetingNote: "Invests on their own. Asked what advice adds.", keywords: ["value", "DIY"], conversionNote: { sentiment: { tone: "mixed", signal: "Questions the value of advice" }, note: "Already invests on their own. Show what advice adds beyond picking funds.", next: { kind: "mail", label: "Send plan summary", date: "19 Sep" }, suggestedPlan: "Platinum" }, tags: { age: "45–55", occupation: "Business Owner", goal: "-", range: "₹25–50L", experience: "Existing investor", interest: "High" }, slug: "ishita-sharma", name: "Ishita Sharma", initials: "IS", goal: "Wealth building", timeline: "10 yrs", stage: "ready-for-advice", source: "self-booked", statusTag: "Ready for planning", ctaLabel: "View profile →", lastActivitySort: 1, highIntent: true, meetingThisWeek: false },

  // ---- 07 Plan Discussion ----
  { id: "P24", meetingNote: "Happy with the plan, wants to go through the numbers.", keywords: ["ready"], conversionNote: { sentiment: { tone: "positive", signal: "Engaged with the plan" }, note: "Plan is ready. Go through the goal gap and the monthly amount needed.", next: { kind: "meeting", label: "Plan meeting", date: "19 Sep" }, suggestedPlan: "Gold" }, tags: { age: "35–45", occupation: "Salaried", goal: "-", range: "₹10–25L", experience: "First-time investor", interest: "Medium" }, slug: "tanvi-agarwal", name: "Tanvi Agarwal", initials: "TA", goal: "Buy a home", goals: ["Buy a home", "Wealth building"], timeline: "5 yrs", stage: "plan-discussion", source: "suggested", meetingLabel: "Fri, 19 Sep · 11:00 AM", meetingFacts: ["Plan ready", "Goal gap: ₹25L"], statusTag: "Meeting scheduled", ctaLabel: "Prepare for meeting →", lastActivitySort: 0, highIntent: true, meetingThisWeek: true },
  { id: "P25", meetingNote: "Likes the plan, unsure about the commitment.", keywords: ["commitment", "fees"], conversionNote: { sentiment: { tone: "mixed", signal: "Likes the plan, unsure to commit" }, note: "Likes the plan, unsure about the commitment. Cover how the plan can be changed later.", next: { kind: "meeting", label: "Plan meeting", date: "17 Sep" }, suggestedPlan: "Platinum" }, tags: { age: "35–45", occupation: "Business Owner", goal: "-", range: "₹25–50L", experience: "First-time investor", interest: "Medium" }, slug: "nikhil-bhat", name: "Nikhil Bhat", initials: "NB", goal: "Wealth building", timeline: "10 yrs", stage: "plan-discussion", source: "self-booked", meetingLabel: "Tomorrow, 4:00 PM", meetingFacts: ["Plan ready", "Goal gap: ₹18L"], statusTag: "Meeting scheduled", ctaLabel: "Prepare for meeting →", lastActivitySort: 0, highIntent: true, meetingThisWeek: true },
  { id: "P26", meetingNote: "Worried the retirement gap is too large.", keywords: ["gap", "anxiety"], conversionNote: { sentiment: { tone: "hesitant", signal: "Anxious about the gap" }, note: "Worried the retirement gap is too large. Show the catch-up options step by step.", next: { kind: "meeting", label: "Plan meeting", date: "22 Sep" }, suggestedPlan: "Platinum" }, tags: { age: "45–55", occupation: "Salaried", goal: "-", range: "₹50L–1Cr", experience: "Existing investor", interest: "High" }, slug: "kabir-mehta", name: "Kabir Mehta", initials: "KM", goal: "Retirement", timeline: "15 yrs", stage: "plan-discussion", source: "self-booked", meetingLabel: "Mon, 22 Sep · 10:00 AM", meetingFacts: ["Plan ready", "Goal gap: ₹32L"], statusTag: "Meeting scheduled", ctaLabel: "Prepare for meeting →", lastActivitySort: 1, highIntent: false, meetingThisWeek: true },
  { id: "P27", meetingNote: "First-time buyer, nervous about the EMI.", keywords: ["EMI", "budget"], conversionNote: { sentiment: { tone: "hesitant", signal: "Nervous about the EMI" }, note: "First-time buyer, nervous about EMI. Explain the plan against their monthly budget.", next: { kind: "meeting", label: "Plan meeting", date: "24 Sep" }, suggestedPlan: "Silver" }, tags: { age: "55–65", occupation: "Retired", goal: "-", range: "₹10–25L", experience: "First-time investor", interest: "Low" }, slug: "simran-kaur", name: "Simran Kaur", initials: "SK4", goal: "Buy a home", timeline: "5 yrs", stage: "plan-discussion", source: "self-booked", meetingLabel: "Wed, 24 Sep · 3:30 PM", meetingFacts: ["Plan ready", "Goal gap: ₹15L"], statusTag: "Meeting scheduled", ctaLabel: "Prepare for meeting →", lastActivitySort: 1, highIntent: false, meetingThisWeek: true },

  // ---- 08 Decision Pending ----
  { id: "P28", meetingNote: "Comparing two advisers.", keywords: ["comparing", "trust"], conversionNote: { sentiment: { tone: "mixed", signal: "Comparing advisers" }, note: "Has the plan and is comparing advisers. Highlight ongoing reviews and support.", next: { kind: "call", label: "Follow-up call", date: "17 Sep" }, suggestedPlan: "Gold" }, tags: { age: "35–45", occupation: "Salaried", goal: "-", range: "₹25–50L", experience: "Existing investor", interest: "High" }, slug: "neha-bansal", name: "Neha Bansal", initials: "NB2", goal: "Retirement", goals: ["Retirement", "Wealth building", "Child's education"], timeline: "15 yrs", stage: "decision-pending", source: "self-booked", planSharedNote: "Plan shared 5 days ago", decisionNote: "Comparing 2 options", statusTag: "High intent", ctaLabel: "View plan →", lastActivitySort: 5, highIntent: true, meetingThisWeek: false },
  { id: "P29", meetingNote: "Ready to go, waiting on their spouse.", keywords: ["spouse"], conversionNote: { sentiment: { tone: "positive", signal: "Ready, needs a spouse's nod" }, note: "Ready to decide, waiting on a spouse. Offer a joint call to answer questions.", next: { kind: "call", label: "Follow-up call", date: "18 Sep" }, suggestedPlan: "Platinum" }, tags: { age: "45–55", occupation: "Business Owner", goal: "-", range: "₹25–50L", experience: "Existing investor", interest: "High" }, slug: "abhishek-reddy", name: "Abhishek Reddy", initials: "AR", goal: "Wealth building", timeline: "10 yrs", stage: "decision-pending", source: "self-booked", planSharedNote: "Plan shared 1 week ago", decisionNote: "Discussing with spouse", statusTag: "Medium intent", ctaLabel: "View plan →", lastActivitySort: 7, highIntent: false, meetingThisWeek: false },
];

/* ---- AI Conversion Brief ---- */

export const CONVERSION_BRIEF = {
  rate: 26,
  trendLabel: "↑ 8% vs last month",
  observations: [
    "6 leads at risk of going stale",
    "Leads with discovery calls are 3.2× more likely to convert",
    "Follow up with 4 leads who haven't submitted details in 5+ days",
    "Schedule 2 more plan discussions this week to hit your target",
  ],
};
