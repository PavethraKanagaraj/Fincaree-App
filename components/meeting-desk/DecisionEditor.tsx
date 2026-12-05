"use client";

import { useState } from "react";
import { Button } from "@/components/fincaree/button";
import { Input } from "@/components/fincaree/input";
import { SegmentControl } from "@/components/fincaree/segment-control";
import { type DecisionResult, type PlanDecision, RESULT_LABELS, changedTerms, decisionGap, newPlan } from "./decisions";

/* The controls for one plan's decision, used live and when editing
   afterwards. Advisor only. Changes apply as they are made. */

export function DecisionControls({ plan, onChange }: { plan: PlanDecision; onChange: (next: PlanDecision) => void }) {
  const gap = decisionGap(plan);
  return (
    <div className="flex flex-col gap-3">
      <SegmentControl
        size="sm"
        className="flex w-full"
        aria-label={`Client's decision on ${plan.title}`}
        options={(Object.keys(RESULT_LABELS) as DecisionResult[]).map((value) => ({ value, label: RESULT_LABELS[value] }))}
        value={plan.result ?? ""}
        onChange={(v) => onChange({ ...plan, result: v as DecisionResult })}
      />

      {plan.result === "altered" &&
        plan.terms.map((t) => (
          <Input
            key={t.id}
            size="sm"
            label={`Agreed: ${t.label.toLowerCase()}`}
            hint={`Proposed: ${t.value}`}
            placeholder={t.value}
            value={plan.agreed[t.id] ?? ""}
            onChange={(e) => onChange({ ...plan, agreed: { ...plan.agreed, [t.id]: e.target.value } })}
          />
        ))}

      {(plan.result === "altered" || plan.result === "rejected") && (
        <Input
          size="sm"
          label={plan.result === "altered" ? "Why it changed" : "Why it was rejected"}
          value={plan.reason}
          onChange={(e) => onChange({ ...plan, reason: e.target.value })}
        />
      )}

      {plan.result === "altered" && changedTerms(plan).length > 0 && (
        <p className="rounded-[var(--radius-md)] bg-[var(--bg-status-warning-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-status-warning)]">
          This differs from the proposal. Check it still suits the client before it goes into the plan.
        </p>
      )}

      {plan.result && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[var(--text-status-warning)]">{gap}</span>
          <Button variant="link-grey" size="sm" className="text-xs" onClick={() => onChange({ ...plan, result: null, agreed: {}, reason: "" })}>
            Clear decision
          </Button>
        </div>
      )}
    </div>
  );
}

/** A plan that came up in the conversation and wasn't prepared. */
export function AddPlanForm({ onAdd }: { onAdd: (plan: PlanDecision) => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [proposal, setProposal] = useState("");

  if (!open) {
    return (
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        + Add a plan
      </Button>
    );
  }
  return (
    <form
      className="flex w-full flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim() || !proposal.trim()) return;
        onAdd(newPlan(title.trim(), proposal.trim()));
        setTitle("");
        setProposal("");
        setOpen(false);
      }}
    >
      <Input size="sm" label="Plan name" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      <Input size="sm" label="What you proposed" hint="The client sees this if you show the plan." value={proposal} onChange={(e) => setProposal(e.target.value)} />
      <div className="flex gap-2">
        <Button variant="primary" size="sm" type="submit" disabled={!title.trim() || !proposal.trim()}>Add plan</Button>
        <Button variant="secondary" size="sm" type="button" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </form>
  );
}
