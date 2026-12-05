"use client";

import { Avatar } from "@/components/fincaree/avatar";
import { Button } from "@/components/fincaree/button";
import { Tag } from "@/components/fincaree/tag";
import { Modal, ModalContent, ModalDescription, ModalTitle } from "@/components/ui/modal";
import { Check, MessageSquare, Target, TriangleAlert, User, Wallet, X, type LucideIcon } from "lucide-react";
import type { PipelineLead } from "./pipeline-data";
import { discoveryFormSteps } from "./discovery-form-data";

/* The lead's full discovery call form, read only: what they told Fincaree
   when they were matched. Sample answers in this prototype. Sections are
   told apart by an icon and spacing, not by nested cards. */

const SECTION_ICON: Record<string, LucideIcon> = {
  "01": User,
  "02": Wallet,
  "03": Target,
  "04": TriangleAlert,
  "05": MessageSquare,
};

interface DiscoveryFormDialogProps {
  lead: PipelineLead | null;
  onClose: () => void;
  /** Given when the advisor is still deciding on this lead; adds Accept and Decline. */
  onAccept?: () => void;
  onDecline?: () => void;
}

export function DiscoveryFormDialog({ lead, onClose, onAccept, onDecline }: DiscoveryFormDialogProps) {
  const steps = lead ? discoveryFormSteps(lead) : null;
  return (
    <Modal open={lead !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <ModalContent className="max-w-[760px]">
        {lead && (
          <>
            <div className="flex shrink-0 items-center gap-3 border-b border-[var(--border-tertiary)] px-6 pb-4 pr-14 pt-5">
              <Avatar size="md" initials={lead.initials.replace(/[0-9]/g, "")} />
              <div className="min-w-0">
                <ModalTitle>Discovery call form</ModalTitle>
                <ModalDescription className="mt-0.5">
                  {lead.name} · answers given when matched with you
                </ModalDescription>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              {steps ? (
                <div className="flex flex-col gap-6">
                  {steps.map((s) => {
                    const Icon = SECTION_ICON[s.step] ?? User;
                    const headingId = `form-${lead.id}-${s.step}`;
                    return (
                      <section key={s.step} aria-labelledby={headingId} className="grid grid-cols-[176px_1fr] gap-x-6 gap-y-3 max-sm:grid-cols-1">
                        <div className="flex items-start gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-brand-primary)] text-[var(--icon-on-brand-primary)]">
                            <Icon size={18} strokeWidth={2} aria-hidden="true" />
                          </span>
                          <div>
                            <h3 id={headingId} className="text-sm font-semibold leading-tight text-[var(--text-primary)]">{s.title}</h3>
                            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{s.hint}</p>
                          </div>
                        </div>

                        <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                          {s.rows.map((r) => (
                            <div key={r.label} className={r.wide ? "col-span-2" : undefined}>
                              <dt className="text-xs text-[var(--text-secondary)]">{r.label}</dt>
                              <dd className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                                {Array.isArray(r.value) ? (
                                  <ul className="flex flex-wrap gap-1.5">
                                    {r.value.map((v) => <li key={v}><Tag color="grey" size="sm">{v}</Tag></li>)}
                                  </ul>
                                ) : r.wide ? (
                                  <span className="font-normal">{r.value}</span>
                                ) : r.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </section>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-[var(--text-secondary)]">This lead has not filled in the form yet.</p>
              )}
            </div>

            <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[var(--border-tertiary)] px-6 py-3">
              {onAccept && onDecline ? (
                <>
                  <Button variant="tertiary" size="sm" leadingIcon={<X size={14} strokeWidth={2} />} onClick={() => { onClose(); onDecline(); }} aria-label={`Decline ${lead.name}`}>Decline</Button>
                  <Button variant="primary" size="sm" leadingIcon={<Check size={14} strokeWidth={2} />} onClick={() => { onClose(); onAccept(); }} aria-label={`Accept ${lead.name}`}>Accept</Button>
                </>
              ) : (
                <Button variant="secondary" size="sm" onClick={onClose}>Close</Button>
              )}
            </div>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
