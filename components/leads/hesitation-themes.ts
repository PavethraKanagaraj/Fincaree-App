/* ============================================================
   Why leads hesitate: the themes Finny looks for.

   Finny reads three things the advisor wrote after the discovery
   call: the meeting note, the conversion note and the keywords. A
   theme is found when its words appear in any of them; the lead's
   main theme is the one found most often.

   PROTOTYPE. The matching is simple word-spotting standing in for a
   language model. The notes and keywords are sample text.
   ============================================================ */

import type { PipelineLead } from "./pipeline-data";

export type ThemeId = "cost" | "safety" | "budget" | "trust" | "timing" | "others" | "value";

export interface Theme {
  id: ThemeId;
  /** How the worry is put: "Worried about cost". */
  label: string;
  /** Short name for lists: "Cost". */
  short: string;
  test: RegExp;
}

export const THEMES: Theme[] = [
  { id: "cost", label: "Worried about cost", short: "Cost", test: /fee|commitment|cost/i },
  { id: "safety", label: "Worried about safety", short: "Safety of capital", test: /risky|safety|capital|gap|anxi/i },
  { id: "budget", label: "Worried about the monthly amount", short: "Monthly budget", test: /EMI|budget|down payment/i },
  { id: "trust", label: "Unsure whom to trust", short: "Trust", test: /trust|track record|existing agent|comparing|who else/i },
  { id: "timing", label: "Not sure about the timing", short: "Timing", test: /timing|busy|next quarter|not sure now/i },
  { id: "others", label: "Deciding with others", short: "Deciding with others", test: /spouse|family/i },
  { id: "value", label: "Unsure advice is worth it", short: "Value of advice", test: /value|DIY|what advice adds|need an advisor/i },
];

export const themeById = (id: ThemeId) => THEMES.find((t) => t.id === id)!;

/** The three places Finny reads, in order. */
export function sourcesOf(lead: PipelineLead): { source: "Meeting note" | "Conversion note" | "Keywords"; text: string }[] {
  const out: { source: "Meeting note" | "Conversion note" | "Keywords"; text: string }[] = [];
  if (lead.meetingNote) out.push({ source: "Meeting note", text: lead.meetingNote });
  if (lead.conversionNote) out.push({ source: "Conversion note", text: lead.conversionNote.note });
  if (lead.keywords?.length) out.push({ source: "Keywords", text: lead.keywords.join(", ") });
  return out;
}

/** The lead's main worry, or null when nothing in what the advisor wrote points to one. */
export function themeOf(lead: PipelineLead): Theme | null {
  const sources = sourcesOf(lead);
  if (sources.length === 0) return null;
  let best: { theme: Theme; hits: number } | null = null;
  for (const theme of THEMES) {
    const hits = sources.filter((s) => theme.test.test(s.text)).length;
    if (hits > 0 && (!best || hits > best.hits)) best = { theme, hits };
  }
  return best?.theme ?? null;
}
