"use client";

import { useState, useMemo } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageFrame } from "@/components/layout/PageFrame";
import { MeetingAttentionRow } from "@/components/meeting-desk/MeetingAttentionRow";
import { MeetingFilterToolbar } from "@/components/meeting-desk/MeetingFilterToolbar";
import { MeetingTable } from "@/components/meeting-desk/MeetingTable";
import { MeetingBoard } from "@/components/meeting-desk/MeetingBoard";
import { MeetingCalendar } from "@/components/meeting-desk/MeetingCalendar";
import { MeetingDeskDrawer } from "@/components/meeting-desk/MeetingDeskDrawer";
import {
  type BoardView,
  type MeetingAction,
  type MeetingRecord,
  MEETINGS,
  applyMeetingAction,
  outcomeOf,
  pipelineStageLabel,
  stageOf,
} from "@/components/meeting-desk/data";
import {
  type MeetingFilterKey,
  type MeetingFilters,
  LIST_ONLY_FILTERS,
  NO_FILTERS,
  countBy,
  filterOptions,
  matchesFilters,
} from "@/components/meeting-desk/filters";
import { Tabs, TabsIndicator, TabsList, TabsTrigger } from "@/components/fincaree/tabs";
import { Button } from "@/components/fincaree/button";
import { SegmentControl } from "@/components/fincaree/segment-control";
import { Plus, Download, RefreshCw, CalendarClock, CalendarDays, List, Columns3 } from "lucide-react";

/* ============================================================
   Meetings — /meetings
   Advisor's complete workspace for every client meeting — before,
   during and after. Same structure as the Report Queue page:
   attention row → tabs → filter toolbar + view toggle →
   board/list/calendar → detail drawer.

   Two tabs: Meeting pipeline (active scheduling) and Meeting outcomes.
   Moves are held in page state for now; nothing is saved.
   ============================================================ */

type ViewMode = "board" | "list" | "calendar";

export default function MeetingsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("board");
  const [tab, setTab] = useState<BoardView>("pipeline");
  const [meetings, setMeetings] = useState<MeetingRecord[]>(MEETINGS);
  /* Says where a meeting went after an action; read out by screen readers. */
  const [moved, setMoved] = useState("");
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingRecord | null>(null);

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<MeetingFilters>(NO_FILTERS);

  function handleFilterChange(key: MeetingFilterKey, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleReset() {
    setSearch("");
    setFilters(NO_FILTERS);
  }

  /* A meeting can be in both tabs: a cancelled one is an outcome and its review
     is due again; a rescheduled one is back in scheduling. */
  const tabMeetings = useMemo(() => meetings.filter((m) => stageOf(m, tab) !== null), [meetings, tab]);
  const pipelineCount = useMemo(() => meetings.filter((m) => stageOf(m, "pipeline") !== null).length, [meetings]);
  const outcomeCount = useMemo(() => meetings.filter((m) => outcomeOf(m) !== null).length, [meetings]);

  const searched = useMemo(() => {
    const query = search.toLowerCase();
    return tabMeetings.filter(
      (m) =>
        !query ||
        m.client.name.toLowerCase().includes(query) ||
        m.meetingType.toLowerCase().includes(query) ||
        m.dateLabel.toLowerCase().includes(query)
    );
  }, [tabMeetings, search]);

  /* Column filters only count while their columns are on screen. */
  const filteredMeetings = useMemo(() => {
    const keys: MeetingFilterKey[] = ["meetingType", "mode", ...(viewMode === "list" ? LIST_ONLY_FILTERS : [])];
    return searched.filter((m) => matchesFilters(m, filters, keys));
  }, [searched, filters, viewMode]);

  /* Chip counts ignore the type filter itself, so each shows what picking it would give. */
  const beforeTypeFilter = searched.filter((m) => matchesFilters(m, filters, ["mode"]));
  const typeOptions = filterOptions("meetingType", tabMeetings, filters.meetingType).map((o) => ({
    ...o,
    count: countBy("meetingType", beforeTypeFilter, o.value),
  }));

  function switchTab(next: BoardView) {
    setTab(next);
    // Statuses and dates differ per tab, so those filters can't carry over.
    setFilters((p) => ({ ...p, status: "", when: "" }));
  }

  function handleAttentionCardClick(id: string) {
    handleReset();
    setTab(id === "follow-up-pending" ? "outcomes" : "pipeline");
    if (id === "follow-up-pending" || id === "needs-prep") {
      // Status is a list column, so show the list where that filter is visible.
      setViewMode("list");
      setFilters((p) => ({ ...p, status: id }));
    }
    if (id === "today") setSearch("Today");
  }

  function handleAction(meeting: MeetingRecord, action: MeetingAction) {
    const next = applyMeetingAction(meeting, action);
    setMeetings((all) => all.map((m) => (m.id === next.id ? next : m)));
    setSelectedMeeting(next);
    const outcome = outcomeOf(next);
    const place = pipelineStageLabel(next);
    setMoved(
      next.status === "cancelled"
        ? `${next.client.name}: cancelled. The review is back in Review Due.`
        : outcome === "completed"
          ? `${next.client.name}: completed. It is now in Meeting outcomes for follow-up.`
          : outcome === "no-show"
            ? `${next.client.name}: marked as no-show. A task to reconnect and reschedule was added.`
            : `${next.client.name}: now in ${place}.`
    );
  }

  const hasActiveFilters =
    search !== "" ||
    filters.meetingType !== "" ||
    filters.mode !== "" ||
    (viewMode === "list" && LIST_ONLY_FILTERS.some((key) => filters[key] !== ""));

  return (
    <AppShell>
      <PageFrame width="full" title="Meetings" description="Prepare, run and follow up on every client meeting in one place" actions={
        <>
          <Button variant="secondary" size="sm" iconOnly leadingIcon={<RefreshCw size={15} strokeWidth={1.75} />} aria-label="Refresh" />
          <Button variant="secondary" size="sm" iconOnly leadingIcon={<Download size={15} strokeWidth={1.75} />} aria-label="Export" />
          <Button variant="primary" size="sm" leadingIcon={<Plus size={14} strokeWidth={2} />}>
            Schedule Meeting
          </Button>
        </>
      }>
        {/* ── Attention row ── */}
        <MeetingAttentionRow meetings={meetings} onCardClick={handleAttentionCardClick} />

        {/* ── Tabs ── */}
        <Tabs value={tab} onValueChange={(v) => switchTab(v as BoardView)} variant="line">
          <TabsList aria-label="Meeting views" className="border-b border-[var(--border-tertiary)] w-full">
            <TabsTrigger value="pipeline" count={pipelineCount}>Meeting pipeline</TabsTrigger>
            <TabsTrigger value="outcomes" count={outcomeCount}>Meeting outcomes</TabsTrigger>
            <TabsIndicator />
          </TabsList>
        </Tabs>

        <p role="status" className={moved ? "rounded-[var(--radius-lg)] border border-[var(--border-brand-secondary)] bg-[var(--bg-brand-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)]" : "sr-only"}>
          {moved}
        </p>

        {/* ── Filter toolbar + view toggle ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <MeetingFilterToolbar
                searchValue={search}
                onSearchChange={setSearch}
                filters={filters}
                onFilterChange={handleFilterChange}
                onReset={handleReset}
                hasActiveFilters={hasActiveFilters}
                showMeetingType={viewMode === "calendar"}
              />
            </div>

            <SegmentControl
              size="sm"
              options={[
                { value: "board", label: "Board", icon: <Columns3 size={14} strokeWidth={1.75} /> },
                { value: "list", label: "List", icon: <List size={14} strokeWidth={1.75} /> },
                { value: "calendar", label: "Calendar", icon: <CalendarDays size={14} strokeWidth={1.75} /> },
              ]}
              value={viewMode}
              onChange={(v) => setViewMode(v as ViewMode)}
              aria-label="Switch between board, list and calendar view"
              className="shrink-0"
            />
          </div>

          <div className="flex items-center justify-between px-0.5">
            <span className="text-xs text-[var(--text-tertiary)]">
              {filteredMeetings.length === tabMeetings.length
                ? `${tabMeetings.length} meetings`
                : `${filteredMeetings.length} of ${tabMeetings.length} meetings`}
              {viewMode === "calendar" && tab === "pipeline" ? " · reviews not yet booked are not on the calendar" : ""}
            </span>
            {hasActiveFilters && (
              <Button variant="link-brand" size="sm" onClick={handleReset} className="text-xs">
                Clear all filters
              </Button>
            )}
          </div>

          {/* Board and list stay on screen when empty: their filters live inside them. */}
          {filteredMeetings.length === 0 && viewMode === "calendar" ? (
            <div className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] px-8 py-16 text-center">
              <div className="w-10 h-10 rounded-[var(--radius-xl)] bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-3">
                <CalendarClock size={20} strokeWidth={1.75} className="text-[var(--icon-tertiary)]" />
              </div>
              <div className="text-sm font-semibold text-[var(--text-primary)] mb-1">No meetings found</div>
              <p className="text-xs text-[var(--text-tertiary)] mb-4">Try adjusting your search or filter criteria.</p>
              <Button variant="secondary" size="sm" onClick={handleReset}>Reset filters</Button>
            </div>
          ) : viewMode === "board" ? (
            <MeetingBoard
              view={tab}
              meetings={filteredMeetings}
              onCardClick={setSelectedMeeting}
              typeOptions={typeOptions}
              totalCount={beforeTypeFilter.length}
              selectedType={filters.meetingType}
              onTypeChange={(type) => handleFilterChange("meetingType", type)}
            />
          ) : viewMode === "calendar" ? (
            <MeetingCalendar
              view={tab}
              // "Review Due" entries have only a due date, not a booked meeting.
              meetings={filteredMeetings.filter((m) => m.status !== "review-due")}
              onMeetingClick={setSelectedMeeting}
            />
          ) : (
            // Keyed by tab so paging starts again at page 1 when the tab changes.
            <MeetingTable
              key={tab}
              meetings={filteredMeetings}
              onRowClick={setSelectedMeeting}
              allMeetings={tabMeetings}
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleReset}
            />
          )}
        </div>
      </PageFrame>

      <MeetingDeskDrawer meeting={selectedMeeting} onClose={() => setSelectedMeeting(null)} onAction={handleAction} />
    </AppShell>
  );
}
