"use client";

import { useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/fincaree/avatar";
import { Badge, type BadgeColor } from "@/components/fincaree/badge";
import { Tag } from "@/components/fincaree/tag";
import { GoalTags } from "./GoalTags";
import { Button } from "@/components/fincaree/button";
import { PipelineLead, ConversionNote, LEAD_SOURCE_LABEL, PLAN_TAG_COLOR, leadGoals } from "./pipeline-data";
import { type ContactChannel, formatReminder } from "./ContactDialog";
import { suggestContent, type ContentKind, type LeadContent } from "./lead-content";
import { DiscoveryFormDialog } from "./DiscoveryFormDialog";
import Link from "next/link";
import { Calendar, Check, ExternalLink, FileText, NotebookPen, Presentation, Send, Sparkles, AlertTriangle, ArrowRight, Clock, Mail, MessageCircle, PhoneCall, Video, type LucideIcon } from "lucide-react";

/* ============================================================
   Pipeline Card — same anatomy as the Meeting Desk's MeetingCard:
   transparent border with a hover glow (no border accent), thin
   hairline dividers between header / body / footer, status
   carried by a Badge, and the whole card as one click target.
   ============================================================ */

const STATUS_GLOW: Record<string, string> = {
  invited: "rgba(0, 0, 0, 0.12)",
  suggested: "rgba(0, 0, 0, 0.12)",
  "discovery-call": "rgba(0, 0, 0, 0.12)",
  "awaiting-details": "rgba(0, 0, 0, 0.12)",
  "needs-followup": "rgba(217, 119, 6, 0.20)",
  "ready-for-advice": "rgba(47, 125, 107, 0.20)",
  "plan-discussion": "rgba(0, 0, 0, 0.12)",
  "decision-pending": "rgba(0, 0, 0, 0.12)",
};

/** Status labels the card leaves out. */
const HIDDEN_STATUS = ["Awaiting response", "Follow-up due", "Ready for planning"];

function initialsOf(lead: PipelineLead): string {
  return lead.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

function ctaText(label: string): string {
  return label.replace(/\s*→\s*$/, "");
}

function statusColor(lead: PipelineLead): BadgeColor {
  if (lead.stage === "needs-followup") return "warning";
  if (lead.stage === "invited" && lead.lastActivitySort >= 5) return "warning";
  if (lead.stage === "ready-for-advice" || lead.highIntent) return "success";
  if (lead.stage === "suggested") return "brand";
  return "gray-blue";
}

/** The single fact that says where this lead stands in its stage. */
function KeyFact({ lead }: { lead: PipelineLead }) {
  const fact: { icon: LucideIcon; text: string; urgent?: boolean } | null =
    lead.meetingLabel ? { icon: Calendar, text: lead.meetingLabel }
    : lead.noResponseNote ? { icon: AlertTriangle, text: lead.noResponseNote, urgent: true }
    : lead.completedNote ? { icon: Clock, text: lead.completedNote }
    : lead.planSharedNote ? { icon: Clock, text: lead.planSharedNote }
    : null;
  if (!fact) return null;

  const Icon = fact.icon;
  return (
    <div className={cn("flex items-center gap-1.5 text-[13px] font-semibold", fact.urgent ? "text-[var(--text-status-error)]" : "text-[var(--text-primary)]")}>
      <Icon size={13} strokeWidth={1.75} className={cn("shrink-0", fact.urgent ? "text-[var(--icon-status-error)]" : "text-[var(--icon-tertiary)]")} />
      {fact.text}
    </div>
  );
}

/** Quieter than the key fact: profile facts and activity, one line each. A lead is never asked for profile data here. */
function SupportingDetail({ lead, skipFacts = false }: { lead: PipelineLead; skipFacts?: boolean }) {
  const lines: string[] = [];
  if (lead.meetingFacts && !skipFacts) lines.push(lead.meetingFacts.join(" · "));
  if (lead.lastActivityNote || lead.followUpAttempts !== undefined) {
    const attempts = lead.followUpAttempts !== undefined
      ? `${lead.followUpAttempts} follow-up ${lead.followUpAttempts === 1 ? "attempt" : "attempts"}`
      : null;
    lines.push([lead.lastActivityNote, attempts].filter(Boolean).join(" · "));
  }
  if (lead.decisionNote) lines.push(lead.decisionNote);

  return (
    <>
      {lines.map((l) => (
        <p key={l} className="text-xs text-[var(--text-secondary)] leading-snug">{l}</p>
      ))}

    </>
  );
}

const NEXT_ICON: Record<ConversionNote["next"]["kind"], LucideIcon> = { call: PhoneCall, mail: Mail, meeting: Calendar };

/** What the advisor plans to say to close, the next step and the plan to suggest. */
function ConversionNoteBlock({ note }: { note: ConversionNote }) {
  const NextIcon = NEXT_ICON[note.next.kind];
  return (
    <section aria-label="Conversion Note" className="flex flex-col gap-2.5 border-t border-[var(--border-tertiary)] pt-3">
      <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
        <NotebookPen size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-[var(--icon-brand-primary)]" />
        Conversion Note
      </h4>
      <p className="rounded-[var(--radius-md)] border border-[var(--border-secondary)] px-3 py-2 text-[13px] leading-snug text-[var(--text-secondary)]">{note.note}</p>
      <dl className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-xs text-[var(--text-secondary)]">Next step</dt>
          <dd className="flex items-center gap-1.5 text-right text-[13px] font-semibold text-[var(--text-primary)]">
            <NextIcon size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-[var(--icon-brand-primary)]" />
            {note.next.label} · {note.next.date}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-xs text-[var(--text-secondary)]">Suggested plan</dt>
          <dd><Tag color={PLAN_TAG_COLOR[note.suggestedPlan] ?? "grey"} size="sm" dot>{note.suggestedPlan}</Tag></dd>
        </div>
      </dl>
    </section>
  );
}

const KIND_ICON: Record<ContentKind, LucideIcon> = { article: FileText, video: Video, webinar: Presentation };

/** Finny's one suggestion for this lead: something to share to build trust, before the call or as they decide. */
function SuggestedContent({ content, shared, onShare }: { content: LeadContent; shared: boolean; onShare: () => void }) {
  const Icon = KIND_ICON[content.kind];
  const webinar = content.kind === "webinar";
  return (
    <section aria-label="Suggested content" className="flex flex-col gap-2.5 rounded-[var(--radius-lg)] border border-[var(--border-secondary)] bg-[var(--bg-secondary)] p-3" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <h4 className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--text-primary)]">
        <span className="flex items-center gap-1.5">
          <Sparkles size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-[var(--icon-brand-primary)]" />
          Suggested content
        </span>
        {shared && <Tag color="success" size="sm" icon={<Check size={12} strokeWidth={2} />}>Shared</Tag>}
      </h4>

      <p className="text-[13px] font-semibold leading-snug text-[var(--text-primary)]">{content.title}</p>

      {/* What it is, when it runs, what it costs: each on its own so none is buried in a sentence. */}
      <ul className="flex flex-wrap items-center gap-1.5" aria-label="About this content">
        <li><Tag color="grey" size="sm" icon={<Icon size={12} strokeWidth={1.75} />}>{content.label}</Tag></li>
        {content.price ? (
          <li><Tag color="brand" size="sm">Fee: ₹{content.price.toLocaleString("en-IN")}</Tag></li>
        ) : (
          <li><Tag color="success" size="sm">Free</Tag></li>
        )}
      </ul>
      {webinar && content.when && (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
          <Calendar size={13} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-[var(--icon-brand-primary)]" />
          {content.when}
        </p>
      )}

      <p className="text-xs text-[var(--text-tertiary)]">{content.why}</p>
      <Link href={content.url} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-1 rounded-sm text-xs font-semibold text-[var(--text-brand-primary)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">
        Open in library <ExternalLink size={12} strokeWidth={2} aria-hidden="true" />
      </Link>

      {!shared && (
        <Button variant="secondary" size="sm" className="w-full bg-[var(--bg-primary)]" leadingIcon={<Send size={14} strokeWidth={1.75} />} onClick={onShare} aria-label={`Share ${content.title}`}>
          {webinar ? "Share webinar link" : "Share"}
        </Button>
      )}
    </section>
  );
}

function CallReminderLine({ lead }: { lead: PipelineLead }) {
  if (!lead.callReminder) return null;
  return (
    <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-brand-primary)]">
      <PhoneCall size={12} strokeWidth={2} aria-hidden="true" className="shrink-0" />
      Call reminder · {formatReminder(lead.callReminder)}
      {lead.callReminder.note ? <span className="font-normal text-[var(--text-secondary)]"> · {lead.callReminder.note}</span> : null}
    </p>
  );
}

interface PipelineCardProps {
  lead: PipelineLead;
  onOpen: () => void;
  /** Given for leads who are waiting on a follow-up; adds the three ways to reach out. */
  onContact?: (channel: ContactChannel) => void;
  /** Given for a meeting happening today; adds the Attend meeting button. */
  onAttend?: () => void;
  /** Opens the message window with the suggested content filled in. */
  onShareContent?: (content: LeadContent) => void;
}

export function PipelineCard({ lead, onOpen, onContact, onAttend, onShareContent }: PipelineCardProps) {
  const content = onShareContent ? suggestContent(lead) : null;
  const [formOpen, setFormOpen] = useState(false);
  /* Every card with a profile: status, who they are, what they want, then what is particular to its stage. */
  /* Quiet defaults are not worth a badge: the date line and the column already say it. */
  const showStatus = !HIDDEN_STATUS.includes(lead.statusTag);
  const structured = !!lead.tags;
  const inDiscovery = lead.stage === "discovery-call";

  return (
    <div
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }}
      role="button"
      tabIndex={0}
      aria-label={`Open ${lead.name}`}
      style={{ "--card-glow": STATUS_GLOW[lead.stage] } as CSSProperties}
      className={cn(
        "group relative flex flex-col rounded-[12px] overflow-hidden cursor-pointer",
        "bg-[var(--bg-primary)] border border-transparent",
        "transition-all duration-150",
        "hover:shadow-[0_4px_16px_-4px_var(--card-glow)]"
      )}
    >
      {structured && lead.tags ? (
        <>
        <div className="px-3.5 pt-3.5 pb-3 flex flex-col gap-2.5">
          {/* A booked call needs no badge: the column already says "Discovery Call Scheduled". */}
          {!(inDiscovery && lead.meetingLabel) && (showStatus || lead.callCancelled) && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {showStatus && <Badge color={statusColor(lead)} leadingIcon="dot" size="sm">{lead.statusTag}</Badge>}
              {lead.callCancelled && <Tag color="warning" size="sm">Cancelled call</Tag>}
            </div>
          )}
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar size="sm" initials={initialsOf(lead)} />
              <div className="min-w-0 text-sm font-bold text-[var(--text-primary)] leading-tight truncate">{lead.name}</div>
            </div>
            {/* Opens the form, not the card. The wrapper also keeps clicks inside the form window (a portal still bubbles here) from opening the card. */}
            <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="shrink-0">
              <Button variant="link-brand" size="sm" leadingIcon={<FileText size={14} strokeWidth={1.75} />} onClick={() => setFormOpen(true)} aria-label={`View ${lead.name}'s full discovery call form`}>
                View form
              </Button>
              <DiscoveryFormDialog lead={formOpen ? lead : null} onClose={() => setFormOpen(false)} />
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{lead.tags.age} yrs · {lead.tags.occupation}</p>
          <ul className="flex flex-wrap items-center gap-1" aria-label="Goal and experience">
            {[leadGoals(lead)[0] ?? lead.tags.goal, lead.tags.experience].map((t) => (
              <li key={t}><Tag color="grey" size="sm">{t}</Tag></li>
            ))}
          </ul>
          {/* Then what is particular to this stage: the date, the silence, the plan. */}
          <KeyFact lead={lead} />
          <SupportingDetail lead={lead} skipFacts={inDiscovery} />
          <CallReminderLine lead={lead} />
          {lead.conversionNote && <ConversionNoteBlock note={lead.conversionNote} />}
          {content && onShareContent && <SuggestedContent content={content} shared={lead.sharedContent?.includes(content.id) ?? false} onShare={() => onShareContent(content)} />}
        </div>
        <div className="h-px bg-[var(--border-tertiary)]" />
        </>
      ) : (
      <>
      <div className="px-3.5 pt-3.5 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar size="sm" initials={initialsOf(lead)} />
          <div className="min-w-0">
            <div className="text-sm font-bold text-[var(--text-primary)] leading-tight truncate">{lead.name}</div>
            <GoalTags lead={lead} />
          </div>
        </div>
      </div>

      <div className="h-px bg-[var(--border-tertiary)]" />

      {/* Body — same order in every stage:
          1 status, 2 the one fact that defines this stage, 3 supporting detail */}
      <div className="px-3.5 pt-3 pb-3 flex flex-col gap-2.5 flex-1">
        {(showStatus || lead.callCancelled || lead.source !== "self-booked") && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {showStatus && <Badge color={statusColor(lead)} leadingIcon="dot" size="sm">{lead.statusTag}</Badge>}
            {lead.callCancelled && <Tag color="warning" size="sm">Cancelled call</Tag>}
            {lead.source !== "self-booked" && (
              <Tag color={lead.source === "suggested" ? "brand" : "grey"} size="sm">{LEAD_SOURCE_LABEL[lead.source]}</Tag>
            )}
          </div>
        )}

        <KeyFact lead={lead} />

        <SupportingDetail lead={lead} />

        <CallReminderLine lead={lead} />
      </div>

      <div className="h-px bg-[var(--border-tertiary)]" />
      </>
      )}

      {/* Footer */}
      {onContact ? (
        // These act on the lead; none of them should also open the card.
        <div className="flex flex-wrap items-center gap-1.5 px-3 py-2.5" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <Button variant="secondary" size="sm" leadingIcon={<MessageCircle size={14} strokeWidth={1.75} />} aria-label={`WhatsApp message to ${lead.name}`} onClick={() => onContact("whatsapp")}>WhatsApp</Button>
          <Button variant="secondary" size="sm" leadingIcon={<PhoneCall size={14} strokeWidth={1.75} />} aria-label={`Set a call reminder for ${lead.name}`} onClick={() => onContact("call")}>Call</Button>
          <Button variant="secondary" size="sm" leadingIcon={<Mail size={14} strokeWidth={1.75} />} aria-label={`Email ${lead.name}`} onClick={() => onContact("email")}>Email</Button>
        </div>
      ) : (
      onAttend ? (
        // A meeting today: one clear action, in place of the "Prepare for meeting" label.
        <div className="px-3 py-2.5" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <Button variant="primary" size="sm" className="w-full" leadingIcon={<Video size={14} strokeWidth={1.75} />} aria-label={`Attend meeting with ${lead.name}, ${lead.meetingLabel}`} onClick={onAttend}>Attend meeting</Button>
        </div>
      ) : (
      <div className="px-3.5 py-2.5">
        <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-secondary)] min-w-0">
          <ArrowRight size={13} strokeWidth={2} className="text-[var(--icon-tertiary)] shrink-0 group-hover:text-[var(--icon-brand-primary)] transition-colors" />
          <span className="truncate group-hover:text-[var(--text-primary)] transition-colors">{ctaText(lead.ctaLabel)}</span>
        </div>
      </div>
      )
      )}
    </div>
  );
}
