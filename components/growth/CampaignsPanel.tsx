"use client";

/* ============================================================
   Campaigns: a goal that runs across channels.
   A campaign holds a goal, an audience and a period. It has no status
   of its own, because the content inside it does: one piece may be
   published, another scheduled, another still a draft. So the card lists
   its content, each piece with its own status, channel and format.
   One button on each card adds content: create new, or choose from what
   Content Management has approved.
   Prototype: the sample campaigns and their results are invented.
   ============================================================ */

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/fincaree/badge";
import { Button } from "@/components/fincaree/button";
import { Checkbox } from "@/components/fincaree/checkbox";
import { Chip } from "@/components/fincaree/chip";
import { Input } from "@/components/fincaree/input";
import { Modal, ModalContent, ModalDescription, ModalTitle } from "@/components/ui/modal";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChevronDown, FilePlus2, Library, Plus } from "lucide-react";
import { TOPIC_LABEL, type ContentItem } from "@/components/client-suggestions/content-data";
import { audienceOf } from "@/components/client-suggestions/delivery-data";
import { typeLabel } from "@/components/client-suggestions/content-visual";
import { ChannelLogo } from "./ChannelLogo";
import { AGES, GROUPS } from "./analytics-data";
import { type ChannelId, channelName, publicBlock } from "./growth-data";
import { type Campaign, type ItemStatus, GOALS, isRunning } from "./campaigns-data";
import { createCampaign, tagContent, useGrowth } from "./growth-store";

const PREVIEW = 3;
const num = (n: number) => n.toLocaleString("en-IN");
const day = (iso: string) => new Date(`${iso}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const today = () => new Date().toLocaleDateString("en-CA");

/** One line in a campaign: sample content and content tagged from the library look the same. */
interface Row {
  key: string;
  title: string;
  format: string;
  channels: ChannelId[];
  status: ItemStatus;
  date?: string;
  viewers?: number;
  leads?: number;
  /** Library content that is ready to go but not yet scheduled. */
  itemId?: string;
}

const STATUS: Record<ItemStatus, { label: string; color: "success" | "warning" | "gray" | "brand" }> = {
  published: { label: "Published", color: "success" },
  scheduled: { label: "Scheduled", color: "warning" },
  ready: { label: "Ready to schedule", color: "brand" },
  draft: { label: "Draft", color: "gray" },
};

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[var(--radius-lg)] bg-[var(--bg-secondary)] px-5 py-4">
      <p className="text-3xl font-bold leading-none tabular-nums text-[var(--text-primary)]">{value}</p>
      <p className="mt-2 text-sm text-[var(--text-tertiary)]">{label}</p>
    </div>
  );
}

/** Pick from what Content Management has checked and approved for the public. Nothing here is unapproved. */
function AddContentDialog({ campaign, items, onClose }: { campaign: Campaign | null; items: ContentItem[]; onClose: () => void }) {
  const { itemCampaign } = useGrowth();
  const [picked, setPicked] = useState<string[]>([]);
  const ready = items.filter((i) => audienceOf(i) === "public" && !publicBlock(i) && itemCampaign[i.id] !== campaign?.id);

  function add() {
    if (!campaign) return;
    picked.forEach((id) => tagContent(id, campaign.id));
    setPicked([]);
    onClose();
  }

  return (
    <Modal open={campaign !== null} onOpenChange={(o) => { if (!o) { setPicked([]); onClose(); } }}>
      <ModalContent className="max-w-[560px]">
        {campaign && (
          <>
            <div className="px-5 pb-3 pr-12 pt-5">
              <ModalTitle>Add content to {campaign.name}</ModalTitle>
              <ModalDescription className="mt-0.5">Only content that is checked and approved in Content Management can be added.</ModalDescription>
            </div>
            <div className="max-h-[50vh] overflow-y-auto px-5 pb-3">
              {ready.length === 0 ? (
                <p className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-secondary)] px-4 py-8 text-center text-sm text-[var(--text-tertiary)]">
                  Nothing approved is waiting. Create content and get it approved in Content Management first.
                </p>
              ) : (
                <ul className="flex flex-col gap-1">
                  {ready.map((i) => (
                    <li key={i.id} className="rounded-[var(--radius-lg)] border border-[var(--border-tertiary)] px-3 py-2.5">
                      <Checkbox size="sm" checked={picked.includes(i.id)} onChange={() => setPicked((p) => (p.includes(i.id) ? p.filter((x) => x !== i.id) : [...p, i.id]))}>
                        <span className="font-semibold text-[var(--text-primary)]">{i.title}</span>
                        <span className="ml-2 text-xs text-[var(--text-tertiary)]">{typeLabel(i)} · {TOPIC_LABEL[i.topic]}</span>
                      </Checkbox>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-[var(--border-tertiary)] px-5 py-3">
              <Button variant="secondary" size="sm" onClick={() => { setPicked([]); onClose(); }}>Cancel</Button>
              <Button variant="primary" size="sm" disabled={picked.length === 0} onClick={add}>{picked.length > 0 ? `Add ${picked.length} to campaign` : "Add to campaign"}</Button>
            </div>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}

function NewCampaignDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState("");
  const [goal, setGoal] = useState(GOALS[0]);
  const [age, setAge] = useState<string>(AGES[1]);
  const [group, setGroup] = useState<string>(GROUPS[0]);
  const canCreate = name.trim().length > 0;

  function create(e: React.FormEvent) {
    e.preventDefault();
    if (!canCreate) return;
    createCampaign(name, goal, `${age} · ${group}`);
    setName("");
    onCreated();
    onClose();
  }

  const row = "flex flex-wrap items-center gap-2";
  const label = "mr-1 w-20 shrink-0 text-xs font-semibold text-[var(--text-tertiary)]";
  return (
    <Modal open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <ModalContent className="max-w-[560px]">
        <form onSubmit={create}>
          <div className="px-5 pb-3 pr-12 pt-5">
            <ModalTitle>New campaign</ModalTitle>
            <ModalDescription className="mt-0.5">Set the goal and who it is for. It runs for 30 days from today. Add content to it afterwards.</ModalDescription>
          </div>
          <div className="space-y-4 px-5 pb-4">
            <Input size="sm" label="Campaign name" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
            <div role="group" aria-label="Goal" className={row}>
              <span className={label}>Goal</span>
              {GOALS.map((g) => <Chip key={g} size="lg" selected={goal === g} onSelectChange={() => setGoal(g)}>{g}</Chip>)}
            </div>
            <div role="group" aria-label="Age group" className={row}>
              <span className={label}>Age group</span>
              {AGES.map((a) => <Chip key={a} size="lg" selected={age === a} onSelectChange={() => setAge(a)}>{a}</Chip>)}
            </div>
            <div role="group" aria-label="User group" className={row}>
              <span className={label}>User group</span>
              {GROUPS.map((g) => <Chip key={g} size="lg" selected={group === g} onSelectChange={() => setGroup(g)}>{g}</Chip>)}
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-[var(--border-tertiary)] px-5 py-3">
            <Button variant="secondary" size="sm" type="button" onClick={onClose}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit" disabled={!canCreate}>Create campaign</Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}

export function CampaignsPanel({ items, onSchedule }: { items: ContentItem[]; onViewResults?: () => void; onSchedule: (id: string) => void }) {
  const { campaigns, itemCampaign, posts } = useGrowth();
  const [adding, setAdding] = useState<Campaign | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const now = today();

  const rowsOf = (c: Campaign): Row[] => {
    const sample: Row[] = c.items.map((i) => ({ key: i.id, title: i.title, format: i.format, channels: [i.channel], status: i.status, date: i.date, viewers: i.viewers, leads: i.leads }));
    const live: Row[] = items
      .filter((i) => itemCampaign[i.id] === c.id)
      .map((i) => {
        const mine = posts.filter((p) => p.itemId === i.id);
        const first = [...mine].sort((a, b) => a.date.localeCompare(b.date))[0];
        const status: ItemStatus = mine.length > 0 ? "scheduled" : publicBlock(i) ? "draft" : "ready";
        return { key: i.id, title: i.title, format: typeLabel(i), channels: [...new Set(mine.map((p) => p.channelId))], status, date: first?.date, itemId: i.id };
      });
    return [...sample, ...live];
  };

  const all = campaigns.map((c) => ({ c, rows: rowsOf(c) }));
  const rank = (c: Campaign) => (isRunning(c, now) ? 0 : c.from > now ? 1 : 2);
  const sorted = [...all].sort((a, b) => rank(a.c) - rank(b.c));
  const running = campaigns.filter((c) => isRunning(c, now)).length;
  const viewers = all.reduce((n, x) => n + x.rows.reduce((m, r) => m + (r.viewers ?? 0), 0), 0);
  const leads = all.reduce((n, x) => n + x.rows.reduce((m, r) => m + (r.leads ?? 0), 0), 0);
  const clients = campaigns.reduce((n, c) => n + (c.clients ?? 0), 0);

  return (
    <div className="space-y-6">
      <section aria-label="Campaign summary" className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Campaigns</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">A goal that runs across your channels. Each campaign lists its content, and each piece has its own status.</p>
          </div>
          <Button variant="primary" size="sm" leadingIcon={<Plus size={14} strokeWidth={2} />} onClick={() => setCreating(true)}>New campaign</Button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat value={String(campaigns.length).padStart(2, "0")} label="Total campaigns" />
          <Stat value={String(running).padStart(2, "0")} label="Running now" />
          <Stat value={num(viewers)} label="Viewers reached" />
          <Stat value={`${leads} · ${clients}`} label="Leads · Clients" />
        </div>
      </section>

      <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {sorted.map(({ c, rows }) => {
          const ended = c.to < now;
          const cLeads = rows.reduce((n, r) => n + (r.leads ?? 0), 0);
          const published = rows.filter((r) => r.status === "published");
          const best = published.length ? [...published].sort((a, b) => (b.leads ?? 0) - (a.leads ?? 0))[0] : undefined;
          return (
            <li key={c.id} className="flex flex-col gap-3 rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">{c.name}</h3>
                  <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{c.goal} · {c.audience}</p>
                  <p className="text-xs text-[var(--text-tertiary)]">{ended ? "Ran" : isRunning(c, now) ? "Runs" : "Starts"} {day(c.from)} – {day(c.to)}</p>
                </div>
                {!ended && (
                  <Popover open={menuFor === c.id} onOpenChange={(o) => setMenuFor(o ? c.id : null)}>
                    <PopoverTrigger render={<Button variant="primary" size="sm" leadingIcon={<Plus size={14} strokeWidth={2} />} aria-label={`Add content to ${c.name}`} />}>Add content</PopoverTrigger>
                    <PopoverContent side="bottom" align="end" className="w-60 p-1.5">
                      <Link href={`/content-management?campaign=${c.id}`} onClick={() => setMenuFor(null)} className="flex items-start gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 hover:bg-[var(--bg-secondary)]">
                        <FilePlus2 size={16} strokeWidth={1.75} className="mt-0.5 text-[var(--icon-brand-primary)]" aria-hidden="true" />
                        <span><span className="block text-sm font-semibold text-[var(--text-primary)]">Create new content</span><span className="block text-xs text-[var(--text-tertiary)]">Opens Content Management</span></span>
                      </Link>
                      <button type="button" onClick={() => { setMenuFor(null); setAdding(c); }} className="flex w-full items-start gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-left hover:bg-[var(--bg-secondary)]">
                        <Library size={16} strokeWidth={1.75} className="mt-0.5 text-[var(--icon-brand-primary)]" aria-hidden="true" />
                        <span><span className="block text-sm font-semibold text-[var(--text-primary)]">Choose approved content</span><span className="block text-xs text-[var(--text-tertiary)]">Checked and ready to send</span></span>
                      </button>
                    </PopoverContent>
                  </Popover>
                )}
              </div>

              {rows.length === 0 ? (
                <p className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-secondary)] px-4 py-6 text-center text-sm text-[var(--text-tertiary)]">No content yet. Use Add content to start.</p>
              ) : (
                <ul aria-label={`${c.name}: content`} className="divide-y divide-[var(--border-tertiary)] rounded-[var(--radius-lg)] border border-[var(--border-tertiary)]">
                  {(open.has(c.id) ? rows : rows.slice(0, PREVIEW)).map((r) => {
                    const s = STATUS[r.status];
                    return (
                      <li key={r.key} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3.5 py-2.5">
                        <div className="min-w-0 flex-1 basis-48">
                          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{r.title}</p>
                          <p className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--text-tertiary)]">
                            {r.channels.length > 0 && <span className="inline-flex items-center gap-1">{r.channels.map((ch) => <ChannelLogo key={ch} id={ch} size={13} />)}{r.channels.map(channelName).join(", ")}</span>}
                            <span>{r.format}</span>
                            {r.viewers !== undefined && <span>{num(r.viewers)} viewers · {r.leads ?? 0} {(r.leads ?? 0) === 1 ? "lead" : "leads"}</span>}
                          </p>
                        </div>
                        {r.status === "ready" && r.itemId ? (
                          <Button variant="secondary" size="sm" aria-label={`Schedule ${r.title}`} onClick={() => onSchedule(r.itemId as string)}>Schedule</Button>
                        ) : (
                          <Badge size="sm" color={s.color}>{s.label}{r.date ? ` · ${day(r.date)}` : ""}</Badge>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              {rows.length > PREVIEW && (
                <button type="button" onClick={() => toggle(c.id)} aria-expanded={open.has(c.id)} className="flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] py-1.5 text-sm font-semibold text-[var(--text-brand-primary)] hover:bg-[var(--bg-secondary)]">
                  {open.has(c.id) ? "Show fewer" : `Show all ${rows.length} pieces`}
                  <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" className={open.has(c.id) ? "rotate-180" : ""} />
                </button>
              )}

              {(cLeads > 0 || (c.clients ?? 0) > 0) && (
                <p className="rounded-[var(--radius-md)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-secondary)]">
                  <span className="font-semibold tabular-nums text-[var(--text-primary)]">{cLeads}</span> {cLeads === 1 ? "lead" : "leads"} · <span className="font-semibold tabular-nums text-[var(--text-primary)]">{c.clients ?? 0}</span> {(c.clients ?? 0) === 1 ? "client" : "clients"}
                  {best && (best.leads ?? 0) > 0 ? ` · Best: ${best.title}` : ""}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      <AddContentDialog campaign={adding} items={items} onClose={() => setAdding(null)} />
      <NewCampaignDialog open={creating} onClose={() => setCreating(false)} onCreated={() => {}} />
    </div>
  );
}
