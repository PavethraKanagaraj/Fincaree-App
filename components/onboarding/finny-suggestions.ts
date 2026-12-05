/* Finny's suggestions for what a new client should be asked.

   Fixed rules, not a live model: each goal the client wants advice on maps to the details, documents
   and accounts an advisor usually needs before planning for it. Nothing is added until the advisor
   accepts it. */

import type { Client, Topic } from "@/components/client-suggestions/content-data";
import type { Step, StepKind } from "./onboarding-store";

export interface Suggestion {
  /** Stable, so the same suggestion is never offered twice. */
  id: string;
  label: string;
  kind: StepKind;
  /** What triggered it, in the advisor's words. */
  why: string;
  /** What the advisor will use it for in the plan. */
  use: string;
}

const BY_GOAL: Partial<Record<Topic, Omit<Suggestion, "why">[]>> = {
  retirement: [
    { id: "s-retire-age", label: "Age you plan to retire", kind: "field", use: "Sets how many years your plan has to build the retirement corpus." },
    { id: "epf-nps", label: "Connect EPF or NPS account", kind: "account", use: "Shows how much retirement money is already saved, so the plan does not double count it." },
  ],
  "child-education": [
    { id: "s-kids", label: "Children's ages and the course you have in mind", kind: "field", use: "Sets when each education cost falls due, and how large it will be." },
  ],
  "home-purchase": [
    { id: "s-home", label: "Target property value and when you plan to buy", kind: "field", use: "Sets the down payment to build and the date it is needed by." },
    { id: "s-loans", label: "Existing loans and EMIs", kind: "field", use: "Shows how much of their income already goes to EMIs, which limits what they can save." },
  ],
  "tax-planning": [
    { id: "itr", label: "Last year's income tax return", kind: "documents", use: "Confirms their real income and tax slab, so the tax-saving advice fits." },
    { id: "form16", label: "Form 16 from your employer", kind: "documents", use: "Shows salary, deductions already claimed and tax paid, so nothing is missed." },
  ],
  insurance: [
    { id: "policies", label: "Existing insurance policies", kind: "documents", use: "Shows existing cover, so you can find gaps without recommending what they already have." },
  ],
  "emergency-fund": [
    { id: "s-expenses", label: "Monthly household expenses", kind: "field", use: "Sizes the emergency fund, and shows how much they can invest each month." },
  ],
  "cash-flow": [
    { id: "s-expenses", label: "Monthly household expenses", kind: "field", use: "Sizes the emergency fund, and shows how much they can invest each month." },
  ],
  "investment-basics": [
    { id: "s-existing", label: "Investments you already hold", kind: "field", use: "Shows what they already hold, so the plan builds on it instead of starting over." },
  ],
};

const GOAL_WORD: Partial<Record<Topic, string>> = {
  retirement: "retirement",
  "child-education": "child education",
  "home-purchase": "a home purchase",
  "tax-planning": "tax planning",
  insurance: "insurance",
  "emergency-fund": "an emergency fund",
  "cash-flow": "cash flow",
  "investment-basics": "investing",
};

/** Suggestions for this client that are not already among their steps. */
export function suggestFor(client: Client, steps: Step[]): Suggestion[] {
  const have = new Set(steps.map((s) => s.label.toLowerCase()));
  const seen = new Set<string>();
  const out: Suggestion[] = [];
  for (const goal of client.goals) {
    for (const s of BY_GOAL[goal] ?? []) {
      if (seen.has(s.id) || have.has(s.label.toLowerCase())) continue;
      seen.add(s.id);
      out.push({ ...s, why: `They want advice on ${GOAL_WORD[goal] ?? goal}` });
    }
  }
  if (client.lifeStage === "retired" && !have.has("pension income")) out.push({ id: "s-pension", label: "Pension income", kind: "field", why: "They are retired", use: "Counts the steady income they already have, so the plan only covers the gap." });
  return out;
}

export const SUGGESTION_CONSIDERED = [
  "The goals this client wants advice on",
  "Their life stage",
  "What you have already asked for",
];
