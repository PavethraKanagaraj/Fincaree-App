"use client";

/* ============================================================
   Contact a lead: WhatsApp message, call reminder or email.

   PROTOTYPE. Nothing is sent and no reminder alerts anyone. Sending
   logs the contact on the lead, which then moves to Contacted; a
   reminder is kept on the lead and shown on its card. The forms say
   so.

   The message starts from Finny's follow-up draft and is the
   advisor's to edit; a follow-up nudges, it doesn't advise.
   WhatsApp needs the person's agreement, so the advisor confirms it
   first. The leads carry no phone number, email address or consent
   record here, so that confirmation is a promise by the advisor,
   not a check.
   ============================================================ */

import { useState } from "react";
import { Button } from "@/components/fincaree/button";
import { Checkbox } from "@/components/fincaree/checkbox";
import { Input } from "@/components/fincaree/input";
import { Textarea } from "@/components/fincaree/textarea";
import { Modal, ModalContent, ModalDescription, ModalTitle } from "@/components/ui/modal";
import { type CallReminder, type PipelineLead } from "./pipeline-data";
import { draftFollowUp } from "./finny-brief-data";
import { contentMessage, type LeadContent } from "./lead-content";
import { PIPELINE_TODAY } from "./meeting-calendar";

export type ContactChannel = "whatsapp" | "call" | "email";

export const CHANNEL_LABEL: Record<ContactChannel, string> = { whatsapp: "WhatsApp message", call: "Call reminder", email: "Email" };

export type ContactResult =
  | { channel: "whatsapp" | "email"; shared?: LeadContent }
  | { channel: "call"; reminder: CallReminder };

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function formatReminder(r: CallReminder): string {
  return new Date(`${r.date}T${r.time}`).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function Form({ lead, channel, content, onClose, onDone }: { lead: PipelineLead; channel: ContactChannel; content?: LeadContent; onClose: () => void; onDone: (r: ContactResult) => void }) {
  const first = lead.name.split(" ")[0];
  const draft = content ? contentMessage(lead, content) : draftFollowUp(lead);
  const today = ymd(PIPELINE_TODAY);
  const tomorrow = ymd(new Date(PIPELINE_TODAY.getTime() + 86_400_000));

  const [message, setMessage] = useState(channel === "email" ? `${draft}\n\nRegards,\nAditya Sharma` : draft);
  const [subject, setSubject] = useState(content ? content.title : "Following up on your Fincaree advisory enquiry");
  const [agreed, setAgreed] = useState(false);
  const [date, setDate] = useState(tomorrow);
  const [time, setTime] = useState("10:00");
  const [note, setNote] = useState("");

  const past = date < today;
  const canSubmit =
    channel === "call" ? Boolean(date && time) && !past : message.trim() !== "" && (channel === "email" ? subject.trim() !== "" : agreed);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    onDone(channel === "call" ? { channel, reminder: { date, time, note: note.trim() } } : { channel, shared: content });
  }

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pb-4">
        {channel === "call" ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input size="sm" type="date" label="Date" required min={today} value={date} onChange={(e) => setDate(e.target.value)} error={past ? "Choose today or later" : undefined} />
              <Input size="sm" type="time" label="Time" required value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            <Input size="sm" label="What to cover (optional)" value={note} onChange={(e) => setNote(e.target.value)} hint={`For example: ask ${first} about the bank statements`} />
            <p className="text-xs text-[var(--text-tertiary)]">The reminder is shown on {first}’s card. A reminder isn’t a contact, so {first} stays where they are until you reach out.</p>
          </>
        ) : (
          <>
            {channel === "email" && <Input size="sm" label="Subject" required value={subject} onChange={(e) => setSubject(e.target.value)} />}
            <Textarea
              label={channel === "email" ? "Message" : "WhatsApp message"}
              required
              rows={channel === "email" ? 8 : 6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              hint={content ? "Finny’s draft with the link. Edit it before sending." : "Finny’s draft. Edit it before sending, and keep it to a follow-up: no advice or product suggestions."}
            />
            {channel === "whatsapp" && (
              <Checkbox size="sm" checked={agreed} onChange={() => setAgreed((v) => !v)}>
                I’ve confirmed {first} agreed to be messaged on WhatsApp
              </Checkbox>
            )}
          </>
        )}
      </div>

      <div className="shrink-0 space-y-2 border-t border-[var(--border-tertiary)] px-5 py-3">
        <p className="text-xs font-medium text-[var(--text-status-warning)]">
          Prototype: {channel === "call" ? "no alert will go off." : "nothing is actually sent. " + (content ? "This records that you shared it." : "This records the contact and moves the lead to Contacted.")}
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" size="sm" type="submit" disabled={!canSubmit}>
            {channel === "call" ? "Set reminder" : channel === "email" ? "Send email" : "Send message"}
          </Button>
        </div>
      </div>
    </form>
  );
}

export function ContactDialog({ target, onClose, onDone }: { target: { lead: PipelineLead; channel: ContactChannel; content?: LeadContent } | null; onClose: () => void; onDone: (lead: PipelineLead, r: ContactResult) => void }) {
  return (
    <Modal open={target !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <ModalContent className="max-w-[560px]">
        {target && (
          <>
            <div className="shrink-0 px-5 pb-3 pr-12 pt-5">
              <ModalTitle>{target.content ? `Share ${target.content.kind}` : CHANNEL_LABEL[target.channel]} · {target.lead.name}</ModalTitle>
              <ModalDescription className="mt-0.5">
                {target.channel === "call" ? "Pick when you’ll call." : "Uses the contact details saved for this lead."}
              </ModalDescription>
            </div>
            {/* Remounted per lead and channel, so nothing typed carries over. */}
            <Form key={`${target.lead.id}-${target.channel}-${target.content?.id ?? ""}`} lead={target.lead} channel={target.channel} content={target.content} onClose={onClose} onDone={(r) => onDone(target.lead, r)} />
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
