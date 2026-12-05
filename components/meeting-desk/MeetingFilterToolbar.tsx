"use client";

import { Input } from "@/components/fincaree/input";
import { SelectField, SelectItem } from "@/components/fincaree/select";
import { Button } from "@/components/fincaree/button";
import { Search, RotateCcw } from "lucide-react";
import { type MeetingFilterKey, type MeetingFilters } from "./filters";

/* ============================================================
   Filter Toolbar — Fincaree Input (search) + SelectField (filters).
   Same pattern as Report Queue's FilterToolbar.
   ============================================================ */

interface MeetingFilterToolbarProps {
  searchValue: string;
  onSearchChange: (v: string) => void;
  filters: MeetingFilters;
  onFilterChange: (key: MeetingFilterKey, value: string) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  /** Off where the view has its own control for it. */
  showMeetingType: boolean;
}

const MEETING_TYPES = [
  { value: "Discovery Call", label: "Discovery Call" },
  { value: "Financial Blueprint Review", label: "Financial Blueprint Review" },
  { value: "Proposal Walkthrough", label: "Proposal Walkthrough" },
  { value: "Annual Plan Review", label: "Annual Plan Review" },
  { value: "Family Wealth Review", label: "Family Wealth Review" },
  { value: "Quarterly Review", label: "Quarterly Review" },
  { value: "Follow-up Call", label: "Follow-up Call" },
];

export function MeetingFilterToolbar({
  searchValue,
  onSearchChange,
  filters,
  onFilterChange,
  onReset,
  hasActiveFilters,
  showMeetingType,
}: MeetingFilterToolbarProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex-1 min-w-[280px] max-w-[520px]">
        <Input
          size="sm"
          placeholder="Search clients, meetings..."
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          leadingIcon={<Search size={14} strokeWidth={1.75} />}
          aria-label="Search meetings"
        />
      </div>

      {showMeetingType && <div className="h-5 w-px bg-[var(--border-tertiary)]" />}

      {showMeetingType && (
        <SelectField
          size="sm"
          placeholder="Meeting Type"
          value={filters.meetingType || null}
          onValueChange={(v: unknown) => onFilterChange("meetingType", (v as string) ?? "")}
          aria-label="Filter by meeting type"
        >
          {MEETING_TYPES.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectField>
      )}

      {hasActiveFilters && (
        <Button variant="link-grey" size="sm" leadingIcon={<RotateCcw size={13} strokeWidth={2} />} onClick={onReset}>
          Reset
        </Button>
      )}
    </div>
  );
}
