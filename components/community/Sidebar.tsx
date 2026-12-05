"use client";

/* The side panel: what's active, what's coming, what you saved, what you
   can help with, and (prototype only) switches to preview locked states. */

import { Button } from "@/components/fincaree/button";
import { Chip } from "@/components/fincaree/chip";
import { SelectField, SelectItem } from "@/components/fincaree/select";
import { Checkbox } from "@/components/fincaree/checkbox";
import { DateTile } from "@/components/home/RiaUpdateParts";
import { RULES, TOPICS, byEventDate, fullEventDate, memberById } from "./data";
import { type CommunityState, type ListingStatus, authorName, toggleIn, update, visiblePosts, visibleReplies } from "./store";

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-4">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

const linkRow = "block w-full rounded-[var(--radius-md)] text-left text-sm font-medium text-[var(--text-primary)] cursor-pointer hover:text-[var(--text-brand-primary)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]";
const none = (text: string) => <p className="text-sm text-[var(--text-tertiary)]">{text}</p>;

export function PreviewControls({ state }: { state: CommunityState }) {
  return (
    <details className="rounded-[var(--radius-xl)] border border-dashed border-[var(--border-secondary)] px-4 py-3">
      <summary className="cursor-pointer text-xs font-semibold text-[var(--text-secondary)]">Prototype only: preview access states</summary>
      <div className="mt-3 flex flex-wrap items-end gap-4">
        <SelectField
          size="sm"
          label="Consumer listing"
          className="w-48"
          items={{ active: "Active", paused: "Paused", missing: "No listing" }}
          value={state.listing}
          onValueChange={(v: unknown) => update(() => ({ listing: v as ListingStatus }))}
        >
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="paused">Paused</SelectItem>
          <SelectItem value="missing">No listing</SelectItem>
        </SelectField>
        <Checkbox size="sm" checked={state.verified} onChange={() => update((s) => ({ verified: !s.verified }))}>Registration verified</Checkbox>
        {state.joined && <Button variant="secondary" size="sm" onClick={() => update(() => ({ joined: false }))}>Show the entry screen</Button>}
      </div>
    </details>
  );
}

export function Sidebar({ state, onOpen, onModerate }: { state: CommunityState; onOpen: (id: string) => void; onModerate: () => void }) {
  const posts = visiblePosts(state).filter((p) => !p.removed);
  const waiting = [...posts].filter((p) => p.kind === "question" && visibleReplies(state, p).length === 0).sort((a, b) => b.order - a.order).slice(0, 3);
  const events = posts.filter((p) => p.kind === "event").sort(byEventDate).slice(0, 3);
  const openReports = state.reports.filter((r) => r.status === "open").length;

  return (
    <>
      <Panel title="Needs a reply">
        {waiting.length === 0 ? none("Every question has a reply.") : (
          <ul className="space-y-3">
            {waiting.map((p) => (
              <li key={p.id}>
                <button type="button" className={linkRow} onClick={() => onOpen(p.id)}>{p.title}</button>
                <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{authorName(p)} · {p.at}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Upcoming events">
        {events.length === 0 ? none("No events yet.") : (
          <ul className="space-y-3">
            {events.map((p) => (
              <li key={p.id} className="flex items-start gap-3">
                <DateTile date={p.eventDate!} kind="events" />
                <div className="min-w-0">
                  <button type="button" className={linkRow} onClick={() => onOpen(p.id)}>{p.title}</button>
                  <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{fullEventDate(p)} · {p.place}{state.interested.includes(p.id) ? " · You’re interested" : ""}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <details className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-[var(--text-primary)]">Your settings and community rules</summary>
        <div className="mt-3 space-y-4">
      <Panel title="Topics you can help with">
        <div className="flex flex-wrap gap-1.5">
          {TOPICS.map((t) => (
            <Chip key={t.id} size="md" selected={state.helpTopics.includes(t.id)} onSelectChange={() => update((s) => ({ helpTopics: toggleIn(s.helpTopics, t.id) as typeof s.helpTopics }))}>{t.label}</Chip>
          ))}
        </div>
        <p className="mt-2 text-xs text-[var(--text-tertiary)]">Unanswered questions on these appear in your notifications.</p>
      </Panel>

      {state.muted.length > 0 && (
        <Panel title="Muted members">
          <ul className="space-y-2">
            {state.muted.map((id) => (
              <li key={id} className="flex items-center justify-between gap-2 text-sm text-[var(--text-secondary)]">
                {memberById(id)?.name ?? "Fincaree"}
                <Button variant="link-brand" size="sm" className="text-xs" aria-label={`Unmute ${memberById(id)?.name}`} onClick={() => update((s) => ({ muted: toggleIn(s.muted, id) }))}>Unmute</Button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <details className="rounded-[var(--radius-lg)] border border-[var(--border-tertiary)] px-3 py-2">
        <summary className="cursor-pointer text-sm font-semibold text-[var(--text-primary)]">Community rules</summary>
        <ul className="mt-2 space-y-2 text-sm text-[var(--text-secondary)]">{RULES.map((r) => <li key={r.title}><span className="font-semibold text-[var(--text-primary)]">{r.title}.</span> {r.text}</li>)}</ul>
      </details>

      <div className="rounded-[var(--radius-xl)] border border-dashed border-[var(--border-secondary)] px-4 py-3">
        <p className="text-xs text-[var(--text-tertiary)]">Prototype only. In the real product, only authorised moderators would see this.</p>
        <Button variant="secondary" size="sm" className="mt-2" onClick={onModerate}>Preview moderator view{openReports ? ` · ${openReports}` : ""}</Button>
      </div>

      <PreviewControls state={state} />
        </div>
      </details>
    </>
  );
}
