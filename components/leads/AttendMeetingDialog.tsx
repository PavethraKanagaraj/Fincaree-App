"use client";

/* ============================================================
   Attend a lead's discovery call.

   PROTOTYPE. No video platform is connected, so this can't open or
   join the call: the advisor joins from their calendar invite, then
   marks the meeting attended here. Marking it attended ends the
   Discovery Call stage and puts the lead in Follow-up Required,
   waiting on the advisor's first follow-up (see the page).
   The window shows what's worth knowing before starting: when, the
   lead's goals and the facts they gave when booking.
   ============================================================ */

import { Badge } from "@/components/fincaree/badge";
import { Button } from "@/components/fincaree/button";
import { Modal, ModalContent, ModalDescription, ModalTitle } from "@/components/ui/modal";
import { Calendar } from "lucide-react";
import { type PipelineLead, leadGoals } from "./pipeline-data";

export function AttendMeetingDialog({ lead, onClose, onAttended }: { lead: PipelineLead | null; onClose: () => void; onAttended: (lead: PipelineLead) => void }) {
  return (
    <Modal open={lead !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <ModalContent className="max-w-[520px]">
        {lead && (
          <>
            <div className="shrink-0 px-5 pb-3 pr-12 pt-5">
              <ModalTitle>Attend meeting · {lead.name}</ModalTitle>
              <ModalDescription className="mt-0.5">Discovery call</ModalDescription>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pb-4">
              <p className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
                <Calendar size={16} strokeWidth={1.75} aria-hidden="true" className="text-[var(--icon-brand-primary)]" />
                {lead.meetingLabel}
                {lead.highIntent && <Badge size="sm" color="success" leadingIcon="dot">High intent</Badge>}
              </p>

              <div>
                <p className="text-xs font-semibold text-[var(--text-tertiary)]">Goals</p>
                <p className="mt-1 text-sm text-[var(--text-primary)]">{leadGoals(lead).join(" · ")} · {lead.timeline}</p>
              </div>

              {lead.meetingFacts && (
                <div>
                  <p className="text-xs font-semibold text-[var(--text-tertiary)]">Shared when booking</p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{lead.meetingFacts.join(" · ")}</p>
                </div>
              )}

              <p className="rounded-[var(--radius-lg)] bg-[var(--bg-secondary)] px-4 py-3 text-sm text-[var(--text-secondary)]">
                Before you start: tailor your opening questions to {lead.goal.toLowerCase()}. You don’t need any other details from {lead.name.split(" ")[0]} first.
              </p>
            </div>

            <div className="shrink-0 space-y-2 border-t border-[var(--border-tertiary)] px-5 py-3">
              <p className="text-xs font-medium text-[var(--text-status-warning)]">
                Prototype: no video call is connected, so this can’t open it. Join from your calendar invite, then mark the meeting attended.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
                <Button variant="primary" size="sm" onClick={() => onAttended(lead)}>Mark as attended</Button>
              </div>
            </div>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
