"use client";

import { useState } from "react";
import { Avatar } from "@/components/fincaree/avatar";
import { Tag } from "@/components/fincaree/tag";
import { Button } from "@/components/fincaree/button";
import { GoalTags } from "./GoalTags";
import { PipelineLead, leadGoals } from "./pipeline-data";
import { DiscoveryFormDialog } from "./DiscoveryFormDialog";
import { Check, FileText, X } from "lucide-react";

/* ============================================================
   Suggested Lead Card — same anatomy as PipelineCard (header /
   body / footer with hairline dividers), but the footer carries
   Accept and Decline instead of a single click target. Because
   it holds buttons, the card itself is not a button: only the
   name opens the lead.
   ============================================================ */

interface SuggestedLeadCardProps {
  lead: PipelineLead;
  onOpen: () => void;
  onAccept: () => void;
  onDecline: () => void;
}

export function SuggestedLeadCard({ lead, onOpen, onAccept, onDecline }: SuggestedLeadCardProps) {
  const [formOpen, setFormOpen] = useState(false);

  return (
    <article
      aria-label={`Suggested lead ${lead.name}`}
      className="flex flex-col rounded-[12px] overflow-hidden bg-[var(--bg-primary)] border border-transparent transition-all duration-150 hover:shadow-[0_4px_16px_-4px_rgba(0,0,0,0.12)]"
    >
      <div className="px-3.5 pt-3.5 pb-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar size="sm" initials={lead.initials.replace(/[0-9]/g, "")} />
            <button
              type="button"
              onClick={onOpen}
              className="block min-w-0 text-left text-sm font-bold text-[var(--text-primary)] leading-tight truncate hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-brand)] rounded-sm"
            >
              {lead.name}
            </button>
          </div>
          {lead.tags && (
            <Button variant="link-brand" size="sm" className="shrink-0" leadingIcon={<FileText size={14} strokeWidth={1.75} />} onClick={() => setFormOpen(true)} aria-label={`View ${lead.name}'s full discovery call form`}>
              View form
            </Button>
          )}
        </div>
        {lead.tags ? (
          <>
            <p className="text-xs text-[var(--text-secondary)]">{lead.tags.age} yrs · {lead.tags.occupation}</p>
            <ul className="flex flex-wrap items-center gap-1" aria-label="Goal and experience">
              {[leadGoals(lead)[0] ?? lead.tags.goal, lead.tags.experience].map((t) => (
                <li key={t}><Tag color="grey" size="sm">{t}</Tag></li>
              ))}
            </ul>
            <p className="text-xs text-[var(--text-secondary)]">Investment range: {lead.tags.range}</p>
          </>
        ) : (
          <GoalTags lead={lead} />
        )}
      </div>

      <div className="h-px bg-[var(--border-tertiary)]" />

      <div className="px-3.5 py-2.5 flex items-center gap-2">
        <Button
          variant="primary"
          size="sm"
          leadingIcon={<Check size={14} strokeWidth={2} />}
          onClick={onAccept}
          aria-label={`Accept ${lead.name}`}
        >
          Accept
        </Button>
        <Button
          variant="tertiary"
          size="sm"
          leadingIcon={<X size={14} strokeWidth={2} />}
          onClick={onDecline}
          aria-label={`Decline ${lead.name}`}
        >
          Decline
        </Button>
      </div>
    <DiscoveryFormDialog lead={formOpen ? lead : null} onClose={() => setFormOpen(false)} onAccept={onAccept} onDecline={onDecline} />
    </article>
  );
}
