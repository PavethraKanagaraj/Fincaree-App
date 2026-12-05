"use client";

/* ============================================================
   ContentReviewSheet: Finny's content plan for follow-ups

   One place for the advisor to act on what Finny found:
   - Send existing: for each lead, the library piece that answers
     their main worry. The advisor accepts it, edits it (its title,
     link or fee, for this lead only), changes it for another piece
     from the library, or rejects it. Accepted pieces are sent
     together from the footer; Finny drafts the message.
   - Create new: worries the library cannot answer, with what to
     make, and which leads are waiting on it.

   PROTOTYPE. Sending records the content as shared on the lead;
   nothing is actually sent. WhatsApp needs the lead's agreement, so
   the advisor confirms it once for the whole list.
   ============================================================ */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, FileText, Pencil, Presentation, Repeat2, Send, Undo2, Video, X, type LucideIcon } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar } from "@/components/fincaree/avatar";
import { Button } from "@/components/fincaree/button";
import { Checkbox } from "@/components/fincaree/checkbox";
import { SegmentControl } from "@/components/fincaree/segment-control";
import { Tabs, TabsList, TabsTrigger } from "@/components/fincaree/tabs";
import { Tag } from "@/components/fincaree/tag";
import type { PipelineLead } from "./pipeline-data";
import { contentGaps, type QueueItem } from "./finny-conversion-data";
import { contentById, contentMessage, priceLabel, type ContentKind, type LeadContent } from "./lead-content";
import { sourcesOf } from "./hesitation-themes";
import { stageLabel } from "./finny-brief-data";

const KIND_ICON: Record<ContentKind, LucideIcon> = { article: FileText, video: Video, webinar: Presentation };
const initialsOf = (lead: PipelineLead) => lead.initials.replace(/[0-9]/g, "");

type Channel = "whatsapp" | "email";
type Decision = {
  item: QueueItem;
  status: "pending" | "accepted" | "sent" | "rejected";
  contentId: string;
  /** The advisor's edits to this piece, for this lead only. The library is untouched. */
  edits: Partial<Pick<LeadContent, "title" | "price">>;
  editing: boolean;
  changing: boolean;
  via?: Channel;
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tab: "send" | "create";
  onTabChange: (tab: "send" | "create") => void;
  leads: PipelineLead[];
  queue: QueueItem[];
  gaps: ReturnType<typeof contentGaps>;
  onSend: (lead: PipelineLead, content: LeadContent, channel: Channel, message: string) => void;
  onOpenLead: (lead: PipelineLead) => void;
}

export function ContentReviewSheet({ open, onOpenChange, tab, onTabChange, queue, gaps, onSend, onOpenLead }: Props) {
  const router = useRouter();
  const [channel, setChannel] = useState<Channel>("whatsapp");
  const [consent, setConsent] = useState(false);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [dismissed, setDismissed] = useState<string[]>([]);

  const get = (item: QueueItem): Decision =>
    decisions[item.lead.id] ?? { item, status: "pending", contentId: item.content.id, edits: {}, editing: false, changing: false };
  const patch = (id: string, base: Decision, change: Partial<Decision>) => setDecisions((d) => ({ ...d, [id]: { ...base, ...change } }));
  /** The piece as it will go: the library's, with the advisor's edits on top. */
  const effective = (item: QueueItem, d: Decision): LeadContent => ({ ...(contentById(d.contentId) ?? item.content), ...d.edits });

  /* A sent lead leaves the queue (it now has the content shared), so its row is kept from this session and sinks to the bottom. */
  const queued = new Set(queue.map((q) => q.lead.id));
  const done = Object.values(decisions).filter((d) => d.status === "sent" && !queued.has(d.item.lead.id)).map((d) => d.item);
  const rows = [...queue, ...done];
  const pendingCount = rows.filter((r) => ["pending", "accepted"].includes(get(r).status)).length;
  const accepted = rows.filter((r) => get(r).status === "accepted");
  const canSend = accepted.length > 0 && (channel === "email" || consent);
  const visibleGaps = gaps.filter((g) => !dismissed.includes(g.theme.id));

  function sendAccepted() {
    accepted.forEach((item) => {
      const d = get(item);
      const content = effective(item, d);
      onSend(item.lead, content, channel, contentMessage(item.lead, content));
      patch(item.lead.id, d, { status: "sent", editing: false, changing: false, via: channel });
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:w-[560px]">
        <SheetHeader className="border-b border-[var(--border-tertiary)] pb-3">
          <SheetTitle className="pr-8 text-base">Content for follow-ups</SheetTitle>
          <SheetDescription className="text-xs text-[var(--text-tertiary)]">
            Finny read your meeting notes, conversion notes and keywords. Accept, edit, change or reject the content it suggests for each lead.
          </SheetDescription>
          <Tabs value={tab} size="sm" onValueChange={(v) => onTabChange(v as "send" | "create")} className="mt-2">
            <TabsList aria-label="Content plan">
              <TabsTrigger value="send">Send existing · {pendingCount}</TabsTrigger>
              <TabsTrigger value="create">Create new · {visibleGaps.length}</TabsTrigger>
            </TabsList>
          </Tabs>
        </SheetHeader>

        {tab === "send" ? (
          <>
            <div className="flex-1 overflow-y-auto">
              {rows.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-[var(--text-secondary)]">Nothing waiting. Every lead with a worry already has content shared.</p>
              ) : (
                <ul className="divide-y divide-[var(--border-tertiary)]">
                  {rows.map((item) => {
                    const d = get(item);
                    const content = effective(item, d);
                    const Icon = KIND_ICON[content.kind];
                    const evidence = sourcesOf(item.lead);
                    return (
                      <li key={item.lead.id} className="px-4 py-4">
                        <div className="flex items-start gap-2.5">
                          <Avatar size="sm" initials={initialsOf(item.lead)} />
                          <div className="min-w-0 flex-1">
                            <button type="button" onClick={() => onOpenLead(item.lead)} className="block max-w-full truncate rounded-sm text-left text-sm font-bold text-[var(--text-primary)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">
                              {item.lead.name}
                            </button>
                            <p className="text-xs text-[var(--text-tertiary)]">{stageLabel(item.lead.stage)}</p>
                          </div>
                          <Tag color="warning" size="sm">{item.theme.label}</Tag>
                        </div>

                        {d.status === "sent" ? (
                          <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-status-success)]">
                            <Check size={14} strokeWidth={2} aria-hidden="true" /> Sent by {d.via === "email" ? "email" : "WhatsApp"}: {content.title}
                          </p>
                        ) : d.status === "rejected" ? (
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <p className="text-xs text-[var(--text-tertiary)]">Rejected: {content.title}</p>
                            <Button variant="tertiary" size="sm" leadingIcon={<Undo2 size={13} strokeWidth={1.75} />} onClick={() => patch(item.lead.id, d, { status: "pending" })}>Undo</Button>
                          </div>
                        ) : (
                          <div className="mt-3 flex flex-col gap-3">
                            {/* Why Finny thinks so: what the advisor wrote. */}
                            <div className="flex flex-col gap-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="text-xs font-semibold text-[var(--text-tertiary)]">Why</p>
                                <ul className="flex flex-wrap gap-1" aria-label="From your notes">
                                  {evidence.map((e) => <li key={e.source}><Tag color="grey" size="sm">{e.source}{e.source === "Keywords" ? `: ${e.text}` : ""}</Tag></li>)}
                                </ul>
                              </div>
                              {item.lead.meetingNote && <p className="text-xs italic text-[var(--text-secondary)]">“{item.lead.meetingNote}”</p>}
                            </div>

                            {/* The suggestion: a piece from the library. */}
                            <div className="flex items-start gap-2.5">
                              <Icon size={16} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--icon-brand-primary)]" />
                              <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-semibold leading-snug text-[var(--text-primary)]">{content.title}</p>
                                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                                  {content.label}{content.when ? ` · ${content.when}` : ""} · {priceLabel(content)}
                                </p>
                                <Link href={content.url} target="_blank" rel="noreferrer" className="mt-0.5 flex w-fit items-center gap-1 rounded-sm text-xs font-semibold text-[var(--text-brand-primary)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">
                                  Open in library <ExternalLink size={12} strokeWidth={2} aria-hidden="true" />
                                </Link>
                              </div>
                              {d.status === "accepted" && <Tag color="success" size="sm" icon={<Check size={12} strokeWidth={2} />}>Accepted</Tag>}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {d.status === "accepted" ? (
                                <Button variant="tertiary" size="sm" leadingIcon={<Undo2 size={13} strokeWidth={1.75} />} onClick={() => patch(item.lead.id, d, { status: "pending" })}>Undo accept</Button>
                              ) : (
                                <Button variant="primary" size="sm" leadingIcon={<Check size={13} strokeWidth={2} />} onClick={() => patch(item.lead.id, d, { status: "accepted", editing: false, changing: false })} aria-label={`Accept ${content.title} for ${item.lead.name}`}>Accept</Button>
                              )}
                              <Button variant="secondary" size="sm" leadingIcon={<Pencil size={13} strokeWidth={1.75} />} onClick={() => { onOpenChange(false); router.push(`/content-management?open=${content.id}`); }}>Edit</Button>
                              <Button variant="secondary" size="sm" leadingIcon={<Repeat2 size={13} strokeWidth={1.75} />} onClick={() => { onOpenChange(false); router.push("/content-management"); }}>Change</Button>
                              <Button variant="tertiary" size="sm" leadingIcon={<X size={13} strokeWidth={2} />} onClick={() => patch(item.lead.id, d, { status: "rejected", editing: false, changing: false })}>Reject</Button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="shrink-0 space-y-2.5 border-t border-[var(--border-tertiary)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <SegmentControl size="sm" aria-label="Send by" value={channel} onChange={(v) => setChannel(v as Channel)} options={[{ value: "whatsapp", label: "WhatsApp" }, { value: "email", label: "Email" }]} />
                <Button variant="primary" size="sm" leadingIcon={<Send size={13} strokeWidth={2} />} disabled={!canSend} onClick={sendAccepted}>
                  Send {accepted.length} accepted
                </Button>
              </div>
              {channel === "whatsapp" && (
                <Checkbox size="sm" checked={consent} onChange={() => setConsent((v) => !v)}>I’ve confirmed these leads agreed to WhatsApp</Checkbox>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {visibleGaps.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-[var(--text-secondary)]">Your library answers every worry Finny found.</p>
            ) : (
              <ul className="divide-y divide-[var(--border-tertiary)]">
                {visibleGaps.map((g) => {
                  const Icon = KIND_ICON[g.suggestion.kind];
                  return (
                    <li key={g.theme.id} className="flex flex-col gap-3 px-4 py-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[var(--text-primary)]">{g.theme.short}</p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {g.leads.length} {g.leads.length === 1 ? "lead" : "leads"} hesitate here, and nothing in your library answers it
                          </p>
                        </div>
                        <Tag color="warning" size="sm">Gap</Tag>
                      </div>
                      <p className="text-xs text-[var(--text-tertiary)]">Waiting: {g.leads.map((l) => l.name).join(", ")}</p>
                      <div className="flex items-start gap-2.5">
                        <Icon size={16} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--icon-brand-primary)]" />
                        <div>
                          <p className="text-xs font-semibold text-[var(--text-tertiary)]">Finny suggests you create</p>
                          <p className="text-[13px] font-semibold text-[var(--text-primary)]">{g.suggestion.title} · {g.suggestion.kind === "video" ? "Video" : "Article"}</p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{g.suggestion.brief}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="primary" size="sm" onClick={() => { onOpenChange(false); router.push("/content-management"); }}>Create in Content</Button>
                        <Button variant="tertiary" size="sm" onClick={() => setDismissed((d) => [...d, g.theme.id])}>Not now</Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
