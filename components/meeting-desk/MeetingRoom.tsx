"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/fincaree/badge";
import { Button } from "@/components/fincaree/button";
import { Modal, ModalContent, ModalDescription, ModalTitle } from "@/components/ui/modal";
import { ExternalLink, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { type ContentItem } from "@/components/client-suggestions/content-data";
import { type MeetingRecord } from "./data";
import {
  type ClientContent,
  type ClientScreen,
  type ClientViewMessage,
  type PlanDecision,
  clientViewChannel,
  clockTime,
  countResults,
  decisionGap,
  newNote,
  setDecisionRecord,
  stamp,
  toProposal,
  useDecisionRecord,
} from "./decisions";
import { AddPlanForm, DecisionControls } from "./DecisionEditor";
import { ClientScreenView } from "./ClientSlide";
import { ContentPanel, toClientContent } from "./ContentPanel";
import { LastMeetingReference, NotesChecklist } from "./NotesChecklist";
import { ResultBadge } from "./CompletedPanels";

/* ============================================================
   Meeting room — the advisor's console during a meeting.
   Left: the content library. Middle: a preview of what the
   client sees. Right: private decisions, with a notes checklist. The advisor
   shares the separate client view window, never this screen.
   ============================================================ */

export function MeetingRoom({ meeting, onLeave, onEnd }: { meeting: MeetingRecord; onLeave: () => void; onEnd: () => void }) {
  const record = useDecisionRecord(meeting.id);
  const plans = record.plans;
  /* What is on the client's screen: a plan, library content, or nothing. */
  const [onScreen, setOnScreen] = useState<{ kind: "plan"; id: string } | { kind: "content"; content: ClientContent } | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const shownId = onScreen?.kind === "plan" ? onScreen.id : null;
  const sharedContentId = onScreen?.kind === "content" ? onScreen.content.id : null;
  const shownIndex = plans.findIndex((p) => p.id === shownId);
  const screen: ClientScreen | null =
    onScreen?.kind === "content"
      ? onScreen
      : shownIndex >= 0
        ? { kind: "plan", plan: toProposal(plans[shownIndex]), position: shownIndex + 1, total: plans.length }
        : null;
  const message: ClientViewMessage = { type: "show", screen };
  /* Sent only when what the client sees changes — not on every decision. */
  const payload = JSON.stringify(message);
  const latest = useRef(payload);
  const channel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const c = new BroadcastChannel(clientViewChannel(meeting.id));
    c.onmessage = (e: MessageEvent<ClientViewMessage>) => {
      if (e.data.type === "ready") c.postMessage(JSON.parse(latest.current));
    };
    channel.current = c;
    return () => {
      c.close();
      channel.current = null;
    };
  }, [meeting.id]);

  useEffect(() => {
    latest.current = payload;
    channel.current?.postMessage(JSON.parse(payload));
  }, [payload]);

  const update = (next: PlanDecision[]) => setDecisionRecord(meeting.id, { ...record, plans: next });
  const counts = countResults(plans);
  const decided = plans.length - counts.undecided;

  function shareContent(item: ContentItem) {
    setOnScreen({ kind: "content", content: toClientContent(item) });
    const shared = record.shared ?? [];
    if (!shared.some((s) => s.id === item.id)) {
      setDecisionRecord(meeting.id, { ...record, shared: [...shared, { id: item.id, title: item.title, at: clockTime() }] });
    }
  }

  function openClientView() {
    const win = window.open(`/client-view/${meeting.id}`, `client-view-${meeting.id}`, "popup,width=1100,height=760");
    setBlocked(!win);
  }

  function leave() {
    channel.current?.postMessage({ type: "show", screen: null } satisfies ClientViewMessage);
    onLeave();
  }

  function end() {
    channel.current?.postMessage({ type: "ended" } satisfies ClientViewMessage);
    // A note still in the box is kept, not lost.
    const pending = record.noteDraft?.trim();
    setDecisionRecord(meeting.id, {
      ...record,
      notes: pending ? [...(record.notes ?? []), newNote(pending)] : record.notes,
      noteDraft: "",
      savedAt: stamp(),
    });
    setReviewing(false);
    onEnd();
  }

  return (
    <>
      <Modal open onOpenChange={(open) => { if (!open) leave(); }} disablePointerDismissal>
        <ModalContent showClose={false} className="h-[calc(100vh-1rem)] max-h-none w-[calc(100vw-1rem)] max-w-none">
          <header className="flex shrink-0 flex-wrap items-center gap-3 border-b border-[var(--border-tertiary)] px-5 py-3">
            <div className="mr-auto">
              <ModalTitle>{meeting.client.name} · {meeting.meetingType}</ModalTitle>
              <ModalDescription>{meeting.mode} · {meeting.dateLabel}</ModalDescription>
            </div>
            <Badge color="gray" leadingIcon="dot" size="sm">Audio is not recorded in this prototype</Badge>
            <Button
              variant="secondary"
              size="sm"
              aria-expanded={libraryOpen}
              leadingIcon={libraryOpen ? <PanelLeftClose size={14} strokeWidth={1.75} /> : <PanelLeftOpen size={14} strokeWidth={1.75} />}
              onClick={() => setLibraryOpen((v) => !v)}
            >
              {libraryOpen ? "Hide library" : "Content library"}
            </Button>
            <Button variant="secondary" size="sm" onClick={leave}>Leave for now</Button>
            <Button variant="primary" size="sm" onClick={() => setReviewing(true)}>End meeting</Button>
          </header>

          <div className="flex min-h-0 flex-1">
            {/* Hidden, not removed, so the search and open item are kept. */}
            <aside aria-label="Private content library" className={cn("w-[320px] shrink-0 flex-col border-r border-[var(--border-secondary)]", libraryOpen ? "flex" : "hidden")}>
              <div className="shrink-0 bg-[var(--bg-inverse-primary)] px-4 py-3">
                <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-inverse-primary)]">Only you see this</h2>
                <p className="mt-0.5 text-sm text-[var(--text-inverse-primary)]">Content library</p>
              </div>
              <ContentPanel clientId={meeting.client.id} sharedId={sharedContentId} onShare={shareContent} onStopSharing={() => setOnScreen(null)} />
            </aside>
            <section aria-label="Preview of the client view" className="flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto bg-[var(--bg-secondary)] p-5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-brand-primary)]">Client sees this</h2>
                <span className="mr-auto text-xs text-[var(--text-secondary)]">Share only the client view window — never this screen.</span>
                {screen && <Button variant="tertiary" size="sm" onClick={() => setOnScreen(null)}>Clear client screen</Button>}
                <Button variant="secondary" size="sm" onClick={openClientView} trailingIcon={<ExternalLink size={13} strokeWidth={2} />}>
                  Open client view
                </Button>
              </div>
              {blocked && <p role="alert" className="text-xs font-semibold text-[var(--text-status-error)]">The browser blocked the window. Allow pop-ups for this site, then try again.</p>}
              <div className="flex flex-1 rounded-[var(--radius-xl)] border-2 border-[var(--border-brand-secondary)] bg-[var(--bg-primary)] p-8">
                {/* m-auto centres it, and still lets tall content scroll from the top. */}
                <div className="m-auto w-full max-w-2xl">
                  {screen ? (
                    <ClientScreenView screen={screen} />
                  ) : (
                    <p className="text-center text-sm text-[var(--text-secondary)]">Nothing is on the client&apos;s screen. Show a plan, or share content from the library.</p>
                  )}
                </div>
              </div>
            </section>

            <aside aria-label="Private decisions and notes" className="flex w-[380px] shrink-0 flex-col border-l border-[var(--border-secondary)]">
              <div className="shrink-0 bg-[var(--bg-inverse-primary)] px-5 py-3">
                <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-inverse-primary)]">Only you see this</h2>
                <p className="mt-0.5 text-sm text-[var(--text-inverse-primary)]">Decisions and meeting notes</p>
              </div>
              {/* One scroll: the plans, then the notes checklist. */}
              <div className="min-h-0 flex-1 overflow-y-auto">
              <ul>
                {plans.length === 0 && <li className="px-5 py-8 text-center text-sm text-[var(--text-tertiary)]">No plans yet. Add each one as you discuss it.</li>}
                {plans.map((plan) => (
                  <li key={plan.id} className={cn("border-b border-[var(--border-tertiary)] px-5 py-4", plan.id === shownId && "bg-[var(--bg-brand-subtle)]")}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{plan.title}</h3>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{plan.terms.map((t) => `${t.label}: ${t.value}`).join(" · ")}</p>
                      </div>
                      {plan.id === shownId ? (
                        <Button variant="link-grey" size="sm" className="shrink-0 text-xs" onClick={() => setOnScreen(null)}>Stop showing</Button>
                      ) : (
                        <Button variant="link-brand" size="sm" className="shrink-0 text-xs" onClick={() => setOnScreen({ kind: "plan", id: plan.id })}>Show to client</Button>
                      )}
                    </div>
                    <div className="mt-3">
                      <DecisionControls plan={plan} onChange={(next) => update(plans.map((p) => (p.id === next.id ? next : p)))} />
                    </div>
                  </li>
                ))}
              </ul>
              <NotesChecklist editable record={record} onChange={(next) => setDecisionRecord(meeting.id, next)} />
              <LastMeetingReference meeting={meeting} />
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--border-tertiary)] px-5 py-3">
                <span role="status" className="text-sm font-semibold text-[var(--text-primary)]">{decided} of {plans.length} decided</span>
                <AddPlanForm onAdd={(plan) => update([...plans, plan])} />
              </div>
            </aside>
          </div>
        </ModalContent>
      </Modal>

      <Modal open={reviewing} onOpenChange={setReviewing}>
        <ModalContent showClose={false} className="max-w-[640px]">
          <div className="shrink-0 px-6 pt-5 pb-4">
            <ModalTitle>Check the decisions before you end</ModalTitle>
            <ModalDescription>Only you should see this. Stop sharing your screen first.</ModalDescription>
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {plans.length === 0 && <li className="border-t border-[var(--border-tertiary)] px-6 py-4 text-sm text-[var(--text-secondary)]">No plans were added to this meeting.</li>}
            {plans.map((plan) => (
              <li key={plan.id} className="flex items-start justify-between gap-3 border-t border-[var(--border-tertiary)] px-6 py-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{plan.title}</p>
                  {decisionGap(plan) && <p className="mt-0.5 text-xs font-semibold text-[var(--text-status-warning)]">{decisionGap(plan)}</p>}
                </div>
                <ResultBadge plan={plan} />
              </li>
            ))}
          </ul>
          {counts.undecided > 0 && (
            <p className="shrink-0 bg-[var(--bg-status-warning-subtle)] px-6 py-3 text-sm font-medium text-[var(--text-status-warning)]">
              {counts.undecided === 1 ? "1 plan has no decision. It" : `${counts.undecided} plans have no decision. They`} will be saved as carried to the next meeting.
            </p>
          )}
          <div className="flex shrink-0 justify-end gap-2 border-t border-[var(--border-tertiary)] px-6 py-4">
            <Button variant="secondary" size="sm" onClick={() => setReviewing(false)}>Back to meeting</Button>
            <Button variant="primary" size="sm" onClick={end}>Save and end meeting</Button>
          </div>
        </ModalContent>
      </Modal>
    </>
  );
}
