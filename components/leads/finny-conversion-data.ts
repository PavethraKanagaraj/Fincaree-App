/* ============================================================
   Finny's read of why leads hesitate, and what to do about it.

   Finny reads what the advisor wrote after each discovery call:
   the meeting note, the conversion note and the keywords. From that
   it finds how each lead sounds, the main worry holding them back,
   and which worries the content library already answers. A worry it
   cannot answer is a gap: something new for the advisor to create.

   PROTOTYPE. The notes are sample text and the word-spotting in
   hesitation-themes.ts stands in for a language model. The counts
   and the queue are derived from them, so they follow the board.
   ============================================================ */

import type { PipelineLead } from "./pipeline-data";
import { THEMES, themeOf, type Theme, type ThemeId } from "./hesitation-themes";
import { libraryFor, suggestContent, type ContentKind, type LeadContent } from "./lead-content";

export type Tone = "positive" | "mixed" | "hesitant";

const isFollowUp = (l: PipelineLead) => l.stage === "awaiting-details" || l.stage === "needs-followup";
export const isConversionReady = (l: PipelineLead) =>
  l.stage === "ready-for-advice" || l.stage === "plan-discussion" || l.stage === "decision-pending";

/** Leads past the discovery call with something written about them. */
export const isAnalysed = (l: PipelineLead) => (isFollowUp(l) || isConversionReady(l)) && Boolean(l.meetingNote || l.conversionNote || l.keywords?.length);

/** How the lead sounds. The conversion note's own reading wins; otherwise a worry that has gone quiet reads hesitant, any other worry mixed. */
export function toneOf(lead: PipelineLead): Tone {
  if (lead.conversionNote) return lead.conversionNote.sentiment.tone;
  if (!themeOf(lead)) return "positive";
  return lead.callCancelled || lead.stage === "needs-followup" ? "hesitant" : "mixed";
}

export interface ThemeRead {
  theme: Theme;
  leads: PipelineLead[];
  /** Whether the library has something that answers it. */
  covered: boolean;
}

export interface Read {
  total: number;
  counts: Record<Tone, number>;
  themes: ThemeRead[];
}

export function readLeads(leads: PipelineLead[]): Read {
  const analysed = leads.filter(isAnalysed);
  const counts: Record<Tone, number> = { positive: 0, mixed: 0, hesitant: 0 };
  analysed.forEach((l) => { counts[toneOf(l)] += 1; });
  const themes: ThemeRead[] = THEMES
    .map((theme) => ({ theme, leads: analysed.filter((l) => themeOf(l)?.id === theme.id), covered: libraryFor(theme.id).length > 0 }))
    .filter((t) => t.leads.length > 0)
    .sort((a, b) => b.leads.length - a.leads.length);
  return { total: analysed.length, counts, themes };
}

/** One lead's proposed send: the library's answer to their worry, not yet shared. */
export interface QueueItem {
  lead: PipelineLead;
  theme: Theme;
  content: LeadContent;
}

export function sendQueue(leads: PipelineLead[]): QueueItem[] {
  const out: QueueItem[] = [];
  for (const lead of leads.filter(isAnalysed)) {
    const theme = themeOf(lead);
    if (!theme || libraryFor(theme.id).length === 0) continue;
    const content = suggestContent(lead);
    if (!content || lead.sharedContent?.includes(content.id)) continue;
    out.push({ lead, theme, content });
  }
  return out;
}

/** What Finny suggests the advisor makes for a worry the library cannot answer. */
const NEW_CONTENT: Partial<Record<ThemeId, { kind: ContentKind; title: string; brief: string }>> = {
  trust: { kind: "video", title: "How I work, and who I’ve helped", brief: "A three-minute introduction with anonymised client outcomes, so a new lead can see how you work." },
  others: { kind: "video", title: "Deciding together: what a joint call looks like", brief: "A short video for couples and families: how decisions are shared and what to expect on a joint call." },
  cost: { kind: "article", title: "How advisory fees work", brief: "A plain explanation of what you charge and what it covers each year. “What Happens in a First Advice Meeting” already explains fees but is not approved yet: approve it, or write a dedicated piece." },
};

export interface Gap {
  theme: Theme;
  leads: PipelineLead[];
  suggestion: { kind: ContentKind; title: string; brief: string };
}

export function contentGaps(leads: PipelineLead[]): Gap[] {
  return readLeads(leads).themes
    .filter((t) => !t.covered)
    .map((t) => ({ theme: t.theme, leads: t.leads, suggestion: NEW_CONTENT[t.theme.id] ?? { kind: "article" as ContentKind, title: `Answering: ${t.theme.short.toLowerCase()}`, brief: "A short piece that answers this worry." } }));
}

/** What Finny read, shown under "Why this?". */
export const SENTIMENT_CONSIDERED = [
  "Your meeting notes",
  "Your conversion notes",
  "Keywords you entered after the call",
  "What your content library already covers",
];
