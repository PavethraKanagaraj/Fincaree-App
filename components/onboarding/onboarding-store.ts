/* Client onboarding: what a new client must finish before the advisor builds their plan report.

   The advisor keeps one template (the steps, and which are required). Each client gets their own copy
   when it is sent, so changing the template later does not change what a client was already asked for.

   Prototype: nothing is sent, and clients do not really complete anything. Progress for the sample
   clients is seeded; changes last until reload. */

import { useSyncExternalStore } from "react";
import { CLIENTS, type Client } from "@/components/client-suggestions/content-data";

export type StepKind = "kyc" | "questionnaire" | "field" | "documents" | "account" | "custom";

export interface Step {
  id: string;
  label: string;
  kind: StepKind;
  /** What the client sees under the step. */
  hint: string;
  /** A required step blocks the plan report until it is done. */
  required: boolean;
  /** KYC and the risk profile are regulatory, so the advisor cannot remove or relax them. */
  fixed?: boolean;
  /** Set when the step sits in a branch: the client only sees it if they pick this answer. Such steps are not counted as required up front. */
  branch?: { question: string; option: string };
}

export const KIND_LABEL: Record<StepKind, string> = {
  kyc: "KYC",
  questionnaire: "Questions",
  field: "Profile detail",
  documents: "Documents",
  account: "Account connection",
  custom: "Custom",
};

export const DEFAULT_TEMPLATE: Step[] = [
  { id: "kyc", label: "Complete KYC", kind: "kyc", hint: "PAN and Aadhaar verification", required: true, fixed: true },
  { id: "risk", label: "Risk profile questionnaire", kind: "questionnaire", hint: "About 10 questions, 5 minutes", required: true, fixed: true },
  { id: "dob", label: "Date of birth", kind: "field", hint: "Profile detail", required: true },
  { id: "occupation", label: "Occupation and employer", kind: "field", hint: "Profile detail", required: true },
  { id: "income", label: "Annual income", kind: "field", hint: "Profile detail", required: true },
  { id: "dependents", label: "Number of dependents", kind: "field", hint: "Profile detail", required: false },
  { id: "docs", label: "Upload PAN and address proof", kind: "documents", hint: "A photo or PDF is fine", required: true },
  { id: "bank", label: "Connect bank account", kind: "account", hint: "Read-only, through the Account Aggregator", required: true },
  { id: "mf", label: "Connect mutual fund holdings", kind: "account", hint: "Fetched from your CAS statement", required: false },
];

export type Status = "not-sent" | "waiting" | "in-progress" | "ready";

export interface Onboarding {
  clientId: string;
  /** The steps this client was asked for. Empty until sent. */
  steps: Step[];
  done: string[];
  /** Short, already-worded activity line, e.g. "Sent 3 days ago". Static so the prototype renders the same on server and client. */
  activity: string;
}

export function statusOf(o: Onboarding): Status {
  if (o.steps.length === 0) return "not-sent";
  const required = o.steps.filter((s) => s.required && !s.branch);
  if (required.every((s) => o.done.includes(s.id))) return "ready";
  return o.done.length === 0 ? "waiting" : "in-progress";
}

export const progressOf = (o: Onboarding) => {
  const required = o.steps.filter((s) => s.required && !s.branch);
  return { done: required.filter((s) => o.done.includes(s.id)).length, of: required.length };
};

export const STATUS_LABEL: Record<Status, string> = {
  "not-sent": "Not sent",
  waiting: "Waiting on client",
  "in-progress": "In progress",
  ready: "Ready for plan report",
};

/* Seeded so every state is visible: two not sent, one waiting, two part-way, one ready. */
const SEED: Record<number, { sent: boolean; done: string[]; activity: string }> = {
  0: { sent: false, done: [], activity: "Not sent yet" },
  1: { sent: false, done: [], activity: "Not sent yet" },
  2: { sent: true, done: [], activity: "Sent yesterday" },
  3: { sent: true, done: ["kyc", "risk"], activity: "KYC done 2 days ago" },
  4: { sent: true, done: ["kyc"], activity: "Reminded 3 days ago" },
  5: { sent: true, done: ["kyc", "risk", "dob", "occupation", "income", "docs", "bank"], activity: "Finished today" },
};

export const onboardingClients: Client[] = CLIENTS.filter((c) => c.advisoryContext.includes("new-client"));

function initialRecords(): Record<string, Onboarding> {
  return Object.fromEntries(
    onboardingClients.map((c, i) => {
      const s = SEED[i] ?? SEED[0];
      return [c.id, { clientId: c.id, steps: s.sent ? DEFAULT_TEMPLATE : [], done: s.done, activity: s.activity }];
    })
  );
}

interface State { template: Step[]; records: Record<string, Onboarding> }
const INITIAL: State = { template: DEFAULT_TEMPLATE, records: initialRecords() };
let state = INITIAL;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
function set(next: State) { state = next; listeners.forEach((l) => l()); }

export const useOnboarding = () => useSyncExternalStore(subscribe, () => state, () => INITIAL);

export const saveTemplate = (template: Step[]) => set({ ...state, template });

/** Puts the chosen steps on the client's own dashboard (prototype: records it only). */
export function sendOnboarding(clientId: string, steps: Step[]) {
  const rec = state.records[clientId];
  if (!rec) return;
  set({ ...state, records: { ...state.records, [clientId]: { ...rec, steps, done: [], activity: "Sent to their dashboard just now" } } });
}

export function remind(clientId: string) {
  const rec = state.records[clientId];
  if (!rec) return;
  set({ ...state, records: { ...state.records, [clientId]: { ...rec, activity: "Reminded just now" } } });
}

/* The library an advisor picks from when building one client's onboarding. Verification is not here:
   KYC and the risk profile are always on. */
export const CATALOG: Step[] = [
  { id: "dob", label: "Date of birth", kind: "field", hint: "Profile detail", required: true },
  { id: "occupation", label: "Occupation and employer", kind: "field", hint: "Profile detail", required: true },
  { id: "income", label: "Annual income", kind: "field", hint: "Profile detail", required: true },
  { id: "dependents", label: "Number of dependents", kind: "field", hint: "Profile detail", required: false },
  { id: "marital", label: "Marital status", kind: "field", hint: "Profile detail", required: false },
  { id: "spouse", label: "Spouse's name and income", kind: "field", hint: "Profile detail", required: false },
  { id: "nominee", label: "Nominee details", kind: "field", hint: "Profile detail", required: false },
  { id: "wealth-source", label: "Source of wealth", kind: "field", hint: "Profile detail", required: false },
  { id: "docs", label: "Upload PAN and address proof", kind: "documents", hint: "A photo or PDF is fine", required: true },
  { id: "statements", label: "Last 3 months bank statements", kind: "documents", hint: "A photo or PDF is fine", required: false },
  { id: "form16", label: "Form 16 from your employer", kind: "documents", hint: "A photo or PDF is fine", required: false },
  { id: "itr", label: "Last year's income tax return", kind: "documents", hint: "A photo or PDF is fine", required: false },
  { id: "policies", label: "Existing insurance policies", kind: "documents", hint: "A photo or PDF is fine", required: false },
  { id: "bank", label: "Connect bank account", kind: "account", hint: "Read-only, through the Account Aggregator", required: true },
  { id: "mf", label: "Connect mutual fund holdings", kind: "account", hint: "Fetched from your CAS statement", required: false },
  { id: "demat", label: "Connect demat account", kind: "account", hint: "Read-only", required: false },
  { id: "epf-nps", label: "Connect EPF or NPS account", kind: "account", hint: "Read-only", required: false },
];
