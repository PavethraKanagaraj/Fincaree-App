"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/fincaree/avatar";
import { Badge } from "@/components/fincaree/badge";
import { Tag } from "@/components/fincaree/tag";
import {
  type BoardView,
  stageNote,
  MeetingRecord,
  MeetingStatus,
  StatusBadgeColor,
  STATUS_COLORS,
  STATUS_LABELS,
} from "./data";
import { Calendar, AlertTriangle, ArrowRight, Sparkles } from "lucide-react";

/* ============================================================
   Meeting Card — board column card. Same card anatomy as the
   Report Queue's ReportCard, adapted to meeting content.
   ============================================================ */

function initials(name: string): string {
  return name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

function planColor(plan: string): "brand" | "warning" | "gray" {
  if (plan === "Platinum") return "brand";
  if (plan === "Gold") return "warning";
  return "gray";
}

function statusColor(status: MeetingStatus): StatusBadgeColor {
  return STATUS_COLORS[status] ?? "gray";
}

const ACCENTS: Record<StatusBadgeColor, { glow: string }> = {
  error: { glow: "rgba(220, 38, 38, 0.20)" },
  warning: { glow: "rgba(217, 119, 6, 0.20)" },
  success: { glow: "rgba(47, 125, 107, 0.20)" },
  brand: { glow: "rgba(0, 0, 0, 0.12)" },
  gray: { glow: "rgba(0, 0, 0, 0.12)" },
  "gray-blue": { glow: "rgba(0, 0, 0, 0.12)" },
};

function dueLabel(urgency: MeetingRecord["urgency"], status: MeetingStatus): { text: string; urgent: boolean } | null {
  if (urgency === "urgent") return { text: "Today / Tomorrow", urgent: true };
  if (urgency === "soon") return { text: "Due Soon", urgent: false };
  if (status === "needs-prep") return { text: "Prep Required", urgent: true };
  return null;
}

export function MeetingCard({ meeting, view, onClick }: { meeting: MeetingRecord; view: BoardView; onClick: (m: MeetingRecord) => void }) {
  // "Due today" only means something while the meeting is still ahead.
  const due = view === "pipeline" ? dueLabel(meeting.urgency, meeting.status) : null;
  const note = stageNote(meeting, view);
  const accent = ACCENTS[statusColor(meeting.status)];
  const pendingActions = meeting.actionItems.filter((a) => a.status !== "completed").length;

  return (
    <div
      onClick={() => onClick(meeting)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick(meeting);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open ${meeting.meetingType} for ${meeting.client.name}`}
      style={{ "--card-glow": accent.glow } as CSSProperties}
      className={cn(
        "group relative flex flex-col rounded-[12px] overflow-hidden cursor-pointer",
        "bg-[var(--bg-primary)] border border-transparent",
        "transition-all duration-150",
        "hover:shadow-[0_4px_16px_-4px_var(--card-glow)]"
      )}
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar size="md" initials={initials(meeting.client.name)} />
            <div className="min-w-0">
              <div className="text-[15px] font-bold text-[var(--text-primary)] leading-tight truncate">
                {meeting.client.name}
              </div>
              <div className="text-[13px] text-[var(--text-tertiary)] mt-0.5 leading-tight truncate">
                {meeting.meetingType}
              </div>
            </div>
          </div>
          <Badge color={planColor(meeting.client.plan)} size="md">{meeting.client.plan}</Badge>
        </div>
      </div>

      <div className="h-px bg-[var(--border-tertiary)]" />

      {/* Body */}
      <div className="px-4 py-3 flex flex-col gap-2.5 flex-1">
        {/* When, and where it stands */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[13px] text-[var(--text-secondary)] min-w-0">
            <Calendar size={14} strokeWidth={1.75} className="text-[var(--icon-tertiary)] shrink-0" />
            <span className="truncate">{meeting.dateLabel}</span>
          </div>
          <Badge color={statusColor(meeting.status)} leadingIcon="dot" size="sm" className="shrink-0">
            {STATUS_LABELS[meeting.status]}
          </Badge>
        </div>

        {note && <p className="text-xs leading-snug text-[var(--text-tertiary)]">{note}</p>}

        {(meeting.alerts.length > 0 || pendingActions > 0) && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {meeting.alerts.slice(0, 2).map((alert, i) => (
              <Tag key={i} color="error" size="sm" icon={<AlertTriangle size={10} strokeWidth={2} />}>
                <span className="truncate max-w-[110px]">{alert}</span>
              </Tag>
            ))}
            {pendingActions > 0 && (
              <Tag color="brand" size="sm">
                {pendingActions} open action{pendingActions > 1 ? "s" : ""}
              </Tag>
            )}
          </div>
        )}

        {meeting.briefPoints.length > 0 && (
          <div className="flex items-start gap-1.5 px-2.5 py-2 rounded-[8px] bg-[var(--bg-secondary)]">
            <Sparkles size={12} strokeWidth={2} className="text-[var(--icon-brand-primary)] shrink-0 mt-0.5" />
            <span className="text-[12px] text-[var(--text-secondary)] leading-snug line-clamp-2">
              {meeting.briefPoints[0]}
            </span>
          </div>
        )}
      </div>

      <div className="h-px bg-[var(--border-tertiary)]" />

      {/* Footer */}
      <div className="px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[13px] text-[var(--text-secondary)] min-w-0">
          <ArrowRight size={14} strokeWidth={2} className="text-[var(--icon-tertiary)] shrink-0 group-hover:text-[var(--icon-brand-primary)] transition-colors" />
          <span className="truncate group-hover:text-[var(--text-primary)] transition-colors">{meeting.nextBestAction}</span>
        </div>
        {due && (
          <span className={cn("text-[12px] font-bold shrink-0", due.urgent ? "text-[var(--text-status-error)]" : "text-[var(--text-status-warning)]")}>
            {due.text}
          </span>
        )}
      </div>
    </div>
  );
}
