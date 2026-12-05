"use client";

import { useMemo } from "react";
import { Chip } from "@/components/fincaree/chip";
import { MeetingCard } from "./MeetingCard";
import { type BoardView, type MeetingRecord, stageOf, stagesFor } from "./data";
import { type FilterOption } from "./filters";

/* ============================================================
   Meeting Board — Kanban view for /meetings, one board per tab
     Pipeline  Review Due · Invite Sent · Confirmed · Upcoming
     Outcomes  Rescheduled · Cancelled · Completed · No-show
   Pipeline columns are numbered because meetings move through
   them in order; outcomes are not a sequence.
   Same structure as the Report Queue's ReportBoard.
   ============================================================ */

interface MeetingBoardProps {
  view: BoardView;
  meetings: MeetingRecord[];
  onCardClick: (meeting: MeetingRecord) => void;
  /** Meeting type chips, with how many meetings each one would show. */
  typeOptions: (FilterOption & { count: number })[];
  totalCount: number;
  selectedType: string;
  onTypeChange: (type: string) => void;
}

export function MeetingBoard({ view, meetings, onCardClick, typeOptions, totalCount, selectedType, onTypeChange }: MeetingBoardProps) {
  const stages = stagesFor(view);
  const byStage = useMemo(
    () =>
      new Map(
        stagesFor(view).map((stage) => [
          stage.id,
          meetings
            .filter((m) => stageOf(m, view) === stage.id)
            // Soonest first while scheduling, most recent first once it has happened.
            .sort((a, b) => (view === "pipeline" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date))),
        ])
      ),
    [meetings, view]
  );

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Filter the board by meeting type" className="flex items-center gap-2 flex-wrap">
        <span aria-hidden="true" className="text-xs font-semibold text-[var(--text-tertiary)] mr-1">Meeting type</span>
        <Chip size="lg" selected={selectedType === ""} onSelectChange={() => onTypeChange("")}>
          All · {totalCount}
        </Chip>
        {typeOptions.map((o) => (
          <Chip
            key={o.value}
            size="lg"
            selected={selectedType === o.value}
            // Pressing the selected chip again goes back to All.
            onSelectChange={(on) => onTypeChange(on ? o.value : "")}
          >
            {o.label} · {o.count}
          </Chip>
        ))}
      </div>

    <div className="fc-board-scroller">
      {stages.map((stage, index) => {
        const items = byStage.get(stage.id) ?? [];
        return (
          <section
            key={stage.id}
            aria-label={`${stage.label}, ${items.length}`}
            className="flex-1 min-w-[300px] flex flex-col rounded-[var(--radius-xl)] bg-[var(--bg-subtle)]"
          >
            <header className="px-3 pt-3 pb-2.5 bg-[var(--bg-subtle)] rounded-t-[var(--radius-xl)]">
              <div className="flex items-center gap-2">
                {view === "pipeline" ? (
                  <span
                    className="w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ backgroundColor: stage.accent }}
                  >
                    {index + 1}
                  </span>
                ) : (
                  <span aria-hidden="true" className="w-2.5 h-2.5 shrink-0 rounded-full" style={{ backgroundColor: stage.accent }} />
                )}
                <h2 className="text-[13px] font-bold uppercase tracking-wide text-[var(--text-primary)]">{stage.label}</h2>
                <span className="ml-auto text-xs font-semibold text-[var(--text-tertiary)] bg-[var(--bg-primary)] border border-[var(--border-secondary)] rounded-full px-2 py-0.5">
                  {items.length}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--text-tertiary)]">{stage.hint}</p>
              <div className="mt-2.5 h-0.5 rounded-full" style={{ backgroundColor: stage.accent }} />
            </header>

            <div className="px-3 pb-3 flex flex-col gap-2 flex-1">
              {items.length === 0 ? (
                <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-secondary)] py-8 text-center text-[12px] text-[var(--text-tertiary)]">
                  No meetings
                </div>
              ) : (
                items.map((meeting) => <MeetingCard key={meeting.id} view={view} meeting={meeting} onClick={onCardClick} />)
              )}
            </div>
          </section>
        );
      })}
    </div>
    </div>
  );
}
