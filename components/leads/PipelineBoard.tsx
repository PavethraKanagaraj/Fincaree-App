"use client";

import { useState } from "react";
import { PipelineCard } from "./PipelineCard";
import { SuggestedLeadCard } from "./SuggestedLeadCard";
import { type ContactChannel } from "./ContactDialog";
import { FUNNEL_STATES, SAMPLE_OUTCOME_LEADS, countIn, isSampleState, leadsIn } from "./funnel-states";
import { Avatar } from "@/components/fincaree/avatar";
import { Tag } from "@/components/fincaree/tag";
import { Clock } from "lucide-react";
import type { LeadContent } from "./lead-content";
import { PLAN_TAG_COLOR, PipelineLead, PipelineStageId } from "./pipeline-data";
import { Tabs, TabsList, TabsTrigger } from "@/components/fincaree/tabs";

/* ============================================================
   Pipeline Board — six columns, one per lead state (see
   funnel-states.ts): New Lead, Discovery Call Scheduled, Follow-up
   Required, Conversion Ready, Converted, Not Converted. Same shape as
   the Meeting Desk’s MeetingBoard: a soft-tinted column, a numbered
   accent circle + title + count pill in the header, and a thin accent
   bar underneath. A state made of several pipeline stages has tabs
   inside its column, so every real lead is still here. Converted and
   Not Converted hold sample leads.
   ============================================================ */

/* Suggested and Invited are both New Lead — nobody has talked to them
   yet — and differ only in who acts next (the advisor accepts a
   suggestion; the contact joins an invite). They share one column
   with a tab for each source. */
export type NewLeadsTab = "suggested" | "invited";

/** Leads waiting on us to reach out, who get the WhatsApp, call and email actions. */
/* Follow-up and Conversion Ready leads can be reached from the card. */
const CONTACT_STAGES: PipelineStageId[] = ["awaiting-details", "needs-followup", "ready-for-advice", "plan-discussion", "decision-pending"];

interface PipelineBoardProps {
  leads: PipelineLead[];
  onOpenLead: (lead: PipelineLead) => void;
  onAcceptLead: (lead: PipelineLead) => void;
  onDeclineLead: (lead: PipelineLead) => void;
  /** WhatsApp, call reminder or email, from a card in Follow-up Required. */
  onContactLead: (lead: PipelineLead, channel: ContactChannel) => void;
  /** Open the Attend meeting window, for a discovery call happening today. */
  onAttendLead: (lead: PipelineLead) => void;
  onShareContent: (lead: PipelineLead, content: LeadContent) => void;
  newTab: NewLeadsTab;
  onNewTabChange: (tab: NewLeadsTab) => void;
}

export function PipelineBoard({ leads, onOpenLead, onAcceptLead, onDeclineLead, onContactLead, onAttendLead, onShareContent, newTab, onNewTabChange }: PipelineBoardProps) {
  function renderCard(lead: PipelineLead) {
    return lead.stage === "suggested" ? (
      <SuggestedLeadCard
        key={lead.id}
        lead={lead}
        onOpen={() => onOpenLead(lead)}
        onAccept={() => onAcceptLead(lead)}
        onDecline={() => onDeclineLead(lead)}
      />
    ) : (
      <PipelineCard
        key={lead.id}
        lead={lead}
        onOpen={() => onOpenLead(lead)}
        onContact={CONTACT_STAGES.includes(lead.stage) ? (channel) => onContactLead(lead, channel) : undefined}
        onShareContent={(content) => onShareContent(lead, content)}
        onAttend={lead.stage === "discovery-call" && lead.meetingLabel?.startsWith("Today") ? () => onAttendLead(lead) : undefined}
      />
    );
  }

  /* The chosen tab inside a column made of several stages. "all" shows every lead in it. */
  const [subTab, setSubTab] = useState<Record<string, string>>({});

  return (
    <div className="fc-board-scroller">
      {FUNNEL_STATES.map((state, i) => {
        const sample = isSampleState(state);
        const columnLeads = leadsIn(state, leads);
        const isNew = state.id === "new";
        /* A column with tabs opens on its first tab: the leads still to contact. */
        const chosen = subTab[state.id] ?? state.subTabs?.[0]?.id ?? "all";
        const visible = isNew
          ? columnLeads.filter((l) => l.stage === newTab)
          : state.subTabs && chosen !== "all"
            ? columnLeads.filter(state.subTabs.find((t) => t.id === chosen)?.test ?? (() => true))
            : columnLeads;
        const stageCount = (id: PipelineStageId) => leads.filter((l) => l.stage === id).length;

        return (
          <section
            key={state.id}
            aria-label={state.label}
            id={`stage-${state.id}`}
            className="flex-1 min-w-[320px] max-w-[420px] flex flex-col rounded-[var(--radius-xl)] bg-[var(--bg-subtle)]"
          >
            <header className="px-3 pt-3 pb-2.5">
              <div className="flex items-center gap-2">
                <span
                  className="w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-[12px] font-bold text-white"
                  style={{ backgroundColor: state.accent }}
                >
                  {i + 1}
                </span>
                <h2 className="text-base font-bold text-[var(--text-primary)] leading-tight">{state.label}</h2>
                <span className="ml-auto text-[12px] font-semibold text-[var(--text-tertiary)] bg-[var(--bg-primary)] border border-[var(--border-secondary)] rounded-full px-2 py-0.5">
                  {countIn(state, leads)}
                </span>
              </div>
              <p className="text-[12px] text-[var(--text-tertiary)] leading-snug mt-1.5">{state.subtitle}</p>
              <div className="mt-2.5 h-0.5 rounded-full" style={{ backgroundColor: state.accent }} />
              {isNew && (
                <Tabs value={newTab} onValueChange={(v) => onNewTabChange(v as NewLeadsTab)} className="mt-2.5">
                  <TabsList aria-label="New leads source">
                    <TabsTrigger value="suggested">Suggested · {stageCount("suggested")}</TabsTrigger>
                    <TabsTrigger value="invited">Invited · {stageCount("invited")}</TabsTrigger>
                  </TabsList>
                </Tabs>
              )}
              {state.subTabs && (
                <Tabs value={chosen} size="sm" onValueChange={(v) => setSubTab((p) => ({ ...p, [state.id]: v as string }))} className="mt-2.5">
                  <TabsList aria-label={`${state.label} stages`} className="max-w-full overflow-x-auto">
                    {state.subTabs.map((t) => (
                      <TabsTrigger key={t.id} value={t.id}>{t.label} · {columnLeads.filter(t.test).length}</TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
              )}
            </header>

            <div className="px-3 pb-3 flex flex-col gap-2.5 flex-1">
              {sample ? (
                SAMPLE_OUTCOME_LEADS.filter((l) => l.state === state.id).map((l) => (
                  <article key={l.id} aria-label={`${l.name}, sample lead`} className="flex flex-col gap-2.5 rounded-[12px] bg-[var(--bg-primary)] px-3.5 py-3.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar size="sm" initials={l.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()} />
                      <p className="min-w-0 truncate text-sm font-bold leading-tight text-[var(--text-primary)]">{l.name}</p>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{l.age} yrs · {l.occupation}</p>
                    <ul className="flex flex-wrap items-center gap-1" aria-label="Goal and experience">
                      {[l.goal, l.experience].map((t) => (
                        <li key={t}><Tag color="grey" size="sm">{t}</Tag></li>
                      ))}
                    </ul>
                    {l.plan && (
                      <div className="flex items-baseline justify-between gap-3 border-t border-[var(--border-tertiary)] pt-2.5">
                        <span className="text-xs text-[var(--text-secondary)]">Plan chosen</span>
                        <Tag color={PLAN_TAG_COLOR[l.plan] ?? "grey"} size="sm" dot>{l.plan}</Tag>
                      </div>
                    )}
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--text-primary)]">
                      <Clock size={13} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-[var(--icon-tertiary)]" />
                      {l.detail}
                    </p>
                  </article>
                ))
              ) : visible.length === 0 ? (
                <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-secondary)] py-8 text-center text-[12px] text-[var(--text-tertiary)]">
                  {isNew
                    ? newTab === "suggested" ? "No suggestions waiting" : "No pending invites"
                    : "No leads here"}
                </div>
              ) : (
                visible.map(renderCard)
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
