/* ============================================================
   Meeting filters — one definition for every view
     Board     Meeting type (chips in the Kanban) · Mode (toolbar)
     List      a filter in each column header
     Calendar  Meeting type · Mode (toolbar)
   Meeting type and mode carry across views. The other column
   filters only exist in the list, so they only apply there —
   a filter you can't see never hides a meeting.
   ============================================================ */

import { type MeetingRecord, STATUS_LABELS, daysFromToday } from "./data";

export interface MeetingFilters {
  meetingType: string;
  mode: string;
  /* List columns only */
  tier: string;
  when: string;
  alerts: string;
  openActions: string;
  status: string;
}

export type MeetingFilterKey = keyof MeetingFilters;

export const NO_FILTERS: MeetingFilters = {
  meetingType: "",
  mode: "",
  tier: "",
  when: "",
  alerts: "",
  openActions: "",
  status: "",
};

export const LIST_ONLY_FILTERS: MeetingFilterKey[] = ["tier", "when", "alerts", "openActions", "status"];

export interface FilterOption {
  value: string;
  label: string;
}

const WHEN_OPTIONS: FilterOption[] = [
  { value: "past", label: "Before today" },
  { value: "today", label: "Today" },
  { value: "week", label: "Next 7 days" },
  { value: "later", label: "Later" },
];

function whenOf(m: MeetingRecord): string {
  const days = daysFromToday(m.date);
  if (days < 0) return "past";
  if (days === 0) return "today";
  return days <= 7 ? "week" : "later";
}

const VALUE_OF: Record<MeetingFilterKey, (m: MeetingRecord) => string> = {
  meetingType: (m) => m.meetingType,
  mode: (m) => m.mode,
  tier: (m) => m.client.plan,
  when: whenOf,
  alerts: (m) => (m.alerts.length > 0 ? "yes" : "no"),
  openActions: (m) => (m.actionItems.some((a) => a.status !== "completed") ? "yes" : "no"),
  status: (m) => m.status,
};

export function matchesFilters(m: MeetingRecord, filters: MeetingFilters, keys: MeetingFilterKey[]): boolean {
  return keys.every((key) => !filters[key] || VALUE_OF[key](m) === filters[key]);
}

/* Every choice a column can offer, in display order. */
const CHOICES: Record<MeetingFilterKey, FilterOption[]> = {
  meetingType: [
    "Discovery Call",
    "Financial Blueprint Review",
    "Proposal Walkthrough",
    "Annual Plan Review",
    "Family Wealth Review",
    "Quarterly Review",
    "Follow-up Call",
  ].map((v) => ({ value: v, label: v })),
  mode: [{ value: "Video", label: "Video" }],
  tier: ["Platinum", "Gold", "Silver"].map((v) => ({ value: v, label: v })),
  when: WHEN_OPTIONS,
  alerts: [
    { value: "yes", label: "Has alerts" },
    { value: "no", label: "No alerts" },
  ],
  openActions: [
    { value: "yes", label: "Has open actions" },
    { value: "no", label: "No open actions" },
  ],
  status: Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })),
};

/** The choices that exist in these meetings. The selected one always stays, so it can be seen and cleared. */
export function filterOptions(key: MeetingFilterKey, meetings: MeetingRecord[], selected: string): FilterOption[] {
  const present = new Set(meetings.map(VALUE_OF[key]));
  return CHOICES[key].filter((o) => present.has(o.value) || o.value === selected);
}

export function countBy(key: MeetingFilterKey, meetings: MeetingRecord[], value: string): number {
  return meetings.filter((m) => VALUE_OF[key](m) === value).length;
}
