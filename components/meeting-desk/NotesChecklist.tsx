"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/fincaree/button";
import { Checkbox } from "@/components/fincaree/checkbox";
import { Input } from "@/components/fincaree/input";
import { X } from "lucide-react";
import { type MeetingRecord } from "./data";
import { type DecisionRecord, newNote } from "./decisions";

/* ============================================================
   Meeting notes as a checklist, inside the Decisions tab.
   Advisor only — notes are never sent to the client.
     In the meeting   add, tick and delete
     Afterwards       tick off
   ============================================================ */

interface NotesChecklistProps {
  record: DecisionRecord;
  onChange: (next: DecisionRecord) => void;
  /** In the meeting room: notes can be added and deleted. */
  editable?: boolean;
}

export function NotesChecklist({ record, onChange, editable = false }: NotesChecklistProps) {
  const titleId = useId();
  const notes = record.notes ?? [];
  const draft = record.noteDraft ?? "";
  const done = notes.filter((n) => n.done).length;

  if (!editable && notes.length === 0) return null;

  return (
    <section aria-labelledby={titleId} className="border-b border-[var(--border-tertiary)] px-5 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id={titleId} className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">Meeting notes</h3>
        {notes.length > 0 && <span className="text-xs text-[var(--text-tertiary)]">{done} of {notes.length} done</span>}
      </div>
      {!editable && <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">Only you see these.</p>}

      {notes.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2.5">
          {notes.map((note) => (
            <li key={note.id} className="flex items-start gap-2.5">
              <Checkbox
                size="sm"
                className="mt-0.5"
                checked={note.done}
                onChange={() => onChange({ ...record, notes: notes.map((n) => (n.id === note.id ? { ...n, done: !n.done } : n)) })}
                aria-label={`Done: ${note.text}`}
              />
              <p className={cn("min-w-0 flex-1 break-words text-sm", note.done ? "text-[var(--text-tertiary)] line-through" : "text-[var(--text-primary)]")}>{note.text}</p>
              <span className="shrink-0 pt-0.5 text-xs text-[var(--text-tertiary)]">{note.at}</span>
              {editable && (
                <Button
                  variant="tertiary"
                  size="sm"
                  iconOnly
                  className="-my-1.5 shrink-0"
                  leadingIcon={<X size={13} strokeWidth={2} />}
                  aria-label={`Delete note: ${note.text}`}
                  onClick={() => onChange({ ...record, notes: notes.filter((n) => n.id !== note.id) })}
                />
              )}
            </li>
          ))}
        </ul>
      )}

      {editable && (
        <form
          className="mt-3 flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (draft.trim()) onChange({ ...record, notes: [...notes, newNote(draft.trim())], noteDraft: "" });
          }}
        >
          <div className="min-w-0 flex-1">
            <Input
              size="sm"
              aria-label="New meeting note"
              placeholder="Add a note, then press Enter"
              value={draft}
              onChange={(e) => onChange({ ...record, noteDraft: e.target.value })}
            />
          </div>
          <Button variant="secondary" size="sm" type="submit" disabled={!draft.trim()}>Add</Button>
        </form>
      )}
    </section>
  );
}

/** What was agreed last time, folded away until needed. */
export function LastMeetingReference({ meeting }: { meeting: MeetingRecord }) {
  const openActions = meeting.actionItems.filter((a) => a.status !== "completed");
  const lastDecisions = meeting.lastMeetingDetail?.decisions ?? [];
  if (!meeting.lastMeetingSummary) return null;

  return (
    <details className="px-5 py-4">
      <summary className="cursor-pointer text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">
        Last meeting{meeting.lastMeetingDate ? ` · ${meeting.lastMeetingDate}` : ""}
      </summary>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{meeting.lastMeetingSummary}</p>
      {lastDecisions.length > 0 && (
        <>
          <h4 className="mt-3 text-xs font-semibold text-[var(--text-tertiary)]">Decided then</h4>
          <ul className="mt-1 list-disc pl-4 text-sm text-[var(--text-secondary)]">
            {lastDecisions.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </>
      )}
      {openActions.length > 0 && (
        <>
          <h4 className="mt-3 text-xs font-semibold text-[var(--text-tertiary)]">Still open</h4>
          <ul className="mt-1 list-disc pl-4 text-sm text-[var(--text-secondary)]">
            {openActions.map((a) => <li key={a.id}>{a.text} ({a.owner}, due {a.dueDate})</li>)}
          </ul>
        </>
      )}
    </details>
  );
}
