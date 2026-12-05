import type { PipelineLead } from "./pipeline-data";

/* The discovery call form a lead fills in when they book: five steps. The
   advisor reads it before accepting or before the call. SAMPLE answers for the
   prototype; basic information and goals come from the lead record itself. */

export interface DiscoveryFormAnswers {
  location: string;
  income: string;
  investsIn: string[];
  horizon: string;
  concern: string;
  workedWithAdvisor: "Yes" | "No";
  discuss: string;
  format: "Video call" | "Phone call" | "In-person";
}

export const DISCOVERY_FORM_ANSWERS: Record<string, DiscoveryFormAnswers> = {
  S1: { location: "Bengaluru", income: "₹25–35 Lakhs", investsIn: ["Mutual Funds", "FD", "Real Estate"], horizon: "10+ years", concern: "Preparing for retirement", workedWithAdvisor: "Yes", discuss: "Understanding advisory services, fees and a retirement investment strategy.", format: "Video call" },
  S2: { location: "Pune", income: "₹18–25 Lakhs", investsIn: ["FD", "Gold"], horizon: "3–5 years", concern: "Not sure where to invest", workedWithAdvisor: "No", discuss: "How much to save for a home down payment and where to put it.", format: "Phone call" },
  S3: { location: "Mumbai", income: "₹20–30 Lakhs", investsIn: ["Mutual Funds", "Stocks", "Gold"], horizon: "5–10 years", concern: "Managing multiple investments", workedWithAdvisor: "Yes", discuss: "Planning for my child's education and reviewing my current portfolio.", format: "Video call" },
  S4: { location: "Hyderabad", income: "₹35–50 Lakhs", investsIn: ["Mutual Funds", "Stocks", "Real Estate"], horizon: "10+ years", concern: "Uncertain about market risks", workedWithAdvisor: "Yes", discuss: "Investment strategy, risk management and your fee structure.", format: "In-person" },
  S5: { location: "Chennai", income: "₹15–22 Lakhs", investsIn: ["FD", "Gold"], horizon: "Within 1–3 years", concern: "Need professional financial guidance", workedWithAdvisor: "No", discuss: "Whether my savings are enough for retirement and how to use them safely.", format: "Phone call" },
};

const CITIES = ["Bengaluru", "Mumbai", "Pune", "Hyderabad", "Chennai", "Delhi"];
const INCOME_FOR_RANGE: Record<string, string> = { "₹10–25L": "₹10–20 Lakhs", "₹25–50L": "₹20–35 Lakhs", "₹50L–1Cr": "₹35–50 Lakhs" };
const CONCERNS = ["Not sure where to invest", "Managing multiple investments", "Preparing for retirement", "Uncertain about market risks", "Need professional financial guidance"];
const HOLDINGS = [["Mutual Funds", "FD"], ["Mutual Funds", "Stocks", "Gold"], ["FD", "Real Estate"], ["Mutual Funds", "Real Estate", "Gold"]];
const FORMATS: DiscoveryFormAnswers["format"][] = ["Video call", "Phone call", "In-person"];

/** Sample answers for a lead without a hand-written entry: steady for a given lead, drawn from what the card already says. */
function sampleAnswers(lead: PipelineLead): DiscoveryFormAnswers {
  const n = Array.from(lead.id).reduce((sum, c) => sum + c.charCodeAt(0), 0);
  const years = parseInt(lead.timeline, 10);
  const horizon = !years ? "5–10 years" : years <= 3 ? "Within 1–3 years" : years <= 5 ? "3–5 years" : years <= 10 ? "5–10 years" : "10+ years";
  return {
    location: CITIES[n % CITIES.length],
    income: INCOME_FOR_RANGE[lead.tags?.range ?? ""] ?? "₹15–25 Lakhs",
    investsIn: HOLDINGS[n % HOLDINGS.length],
    horizon,
    concern: CONCERNS[n % CONCERNS.length],
    workedWithAdvisor: lead.tags?.experience === "Existing investor" ? "Yes" : "No",
    discuss: `Understanding advisory services, fees and a plan for ${(lead.goal || "my goals").toLowerCase()}.`,
    format: FORMATS[n % FORMATS.length],
  };
}

export interface FormStep {
  step: string;
  title: string;
  hint: string;
  rows: FormRow[];
}

/** One answer. A list shows as tags; `wide` takes the full row. */
export interface FormRow {
  label: string;
  value: string | string[];
  wide?: boolean;
}

export function discoveryFormSteps(lead: PipelineLead): FormStep[] | null {
  const t = lead.tags;
  if (!t) return null;
  const a = DISCOVERY_FORM_ANSWERS[lead.id] ?? sampleAnswers(lead);
  const goals = lead.goals ?? [lead.goal];
  return [
    { step: "01", title: "Basic information", hint: "Who the prospect is", rows: [{ label: "Full name", value: lead.name }, { label: "Age group", value: `${t.age} years` }, { label: "Occupation", value: t.occupation }, { label: "Location", value: a.location }] },
    { step: "02", title: "Financial snapshot", hint: "Their broad financial situation", rows: [{ label: "Approximate annual income", value: a.income }, { label: "Current investment range", value: t.range }, { label: "Where they invest", value: a.investsIn, wide: true }] },
    { step: "03", title: "Financial goals", hint: "What they want to achieve", rows: [{ label: "Primary financial goals", value: goals, wide: true }, { label: "Time to achieve them", value: a.horizon }] },
    { step: "04", title: "Current challenges", hint: "Their pain points", rows: [{ label: "Biggest financial concern", value: a.concern }, { label: "Worked with an advisor before", value: a.workedWithAdvisor }] },
    { step: "05", title: "Discovery call expectations", hint: "To prepare for the conversation", rows: [{ label: "Wants to discuss", value: a.discuss, wide: true }, { label: "Preferred meeting format", value: a.format }] },
  ];
}
