"use client";

/* One workshop as a page: seats and money, where sign-ups came from,
   the content attached to it, and the latest registrations. */

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/fincaree/badge";
import { Button } from "@/components/fincaree/button";
import { Checkbox } from "@/components/fincaree/checkbox";
import { Tag } from "@/components/fincaree/tag";
import { Modal, ModalContent, ModalDescription, ModalTitle } from "@/components/ui/modal";
import { ArrowLeft, ArrowRight, CalendarClock, CalendarDays, Clock, ExternalLink, Globe, IndianRupee, MapPin, Plus, Send, Users, X } from "lucide-react";
import { type ContentItem, type WorkshopContent } from "@/components/client-suggestions/content-data";
import { ChannelLogo } from "@/components/growth/ChannelLogo";
import { FinnyLogo } from "@/components/growth/FinnyLogo";
import { CHANNEL_COLOR } from "@/components/growth/growth-data";
import { PUBLICATION_BADGE_COLOR, getTypeVisual, typeLabel } from "@/components/client-suggestions/content-visual";
import { type AttachRole, COMMERCIAL, NO_SALES, ROLE_LABEL, latestRegistrants, socialTotal, netRevenue, refundedRevenue, registered, rupees } from "./workshop-data";
import { insightsFor } from "./workshop-insights";
import { attach, detach, useAttachments } from "./workshop-store";

const ROLE_COLOR: Record<AttachRole, "info" | "grey" | "success"> = { "pre-read": "info", session: "grey", "follow-up": "success" };
const PAY_COLOR = { Paid: "success", Free: "gray", Refunded: "error" } as const;

export const where = (w: WorkshopContent) => (w.mode === "online" ? "Online" : w.venue ?? w.location ?? "Venue to be confirmed");

/** "04 Oct 2026 · 6:00 PM" as { date: "Sun, 4 Oct 2026", time: "6:00 PM" }. A date with no time gives no time. */
function when(s?: string) {
  if (!s) return { date: "Not scheduled", time: "" };
  const [d, time = ""] = s.split(" · ");
  const parsed = new Date(`${d} 12:00`);
  const date = Number.isNaN(parsed.getTime()) ? d : parsed.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).replace(/, (\d{4})$/, " $1");
  return { date, time };
}

function Fact({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="flex shrink-0 items-center text-[var(--icon-tertiary)]">{icon}</span>
      {children}
    </span>
  );
}

/** The workshop's facts as one wrapping line for the page header: status, when, where, registration, price, seats. Spans only, so it can sit inside the header's paragraph. */
export function WorkshopFacts({ workshop: w }: { workshop: WorkshopContent }) {
  const c = COMMERCIAL[w.id] ?? NO_SALES;
  const at = when(w.scheduledFor);
  const place = w.mode === "online" ? "Online" : [w.venue, w.location].filter(Boolean).join(", ") || "Venue to be confirmed";
  return (
    <span className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-[var(--text-secondary)]">
      <Badge size="sm" color={PUBLICATION_BADGE_COLOR[w.publication]}>{w.publication[0].toUpperCase() + w.publication.slice(1)}</Badge>
      <Fact icon={<CalendarDays size={15} strokeWidth={1.75} />}>{at.date}</Fact>
      <Fact icon={<Clock size={15} strokeWidth={1.75} />}>{[at.time, w.duration].filter(Boolean).join(" · ")}</Fact>
      <Fact icon={w.mode === "online" ? <Globe size={15} strokeWidth={1.75} /> : <MapPin size={15} strokeWidth={1.75} />}>{place}</Fact>
      <Fact icon={<IndianRupee size={15} strokeWidth={1.75} />}>{c.price > 0 ? `${rupees(c.price)} per seat` : "Free"}</Fact>
    </span>
  );
}

function Figure({ icon, label, value, note, progress }: { icon: React.ReactNode; label: string; value: string; note?: string; progress?: number }) {
  return (
    <div className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-5">
      <p className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><span aria-hidden="true" className="text-[var(--icon-tertiary)]">{icon}</span>{label}</p>
      <p className="mt-2 text-2xl font-bold leading-none tabular-nums text-[var(--text-primary)]">{value}</p>
      {progress !== undefined && <span aria-hidden="true" className="mt-3 block h-1.5 overflow-hidden rounded-full bg-[var(--bg-secondary)]"><span className={cn("block h-full rounded-full", progress >= 90 ? "bg-[var(--color-warning-500)]" : "bg-[var(--bg-brand-primary)]")} style={{ width: `${Math.min(100, progress)}%` }} /></span>}
      {note && <p className="mt-2 text-xs leading-snug text-[var(--text-tertiary)]">{note}</p>}
    </div>
  );
}

function AttachDialog({ workshop, library, open, onClose }: { workshop: WorkshopContent; library: ContentItem[]; open: boolean; onClose: () => void }) {
  const attached = useAttachments()[workshop.id] ?? [];
  const [picked, setPicked] = useState<string[]>([]);
  const [role, setRole] = useState<AttachRole>("follow-up");
  const options = library.filter((i) => i.category !== "workshop" && i.publication === "published" && !attached.some((a) => a.id === i.id));
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const close = () => { setPicked([]); onClose(); };

  return (
    <Modal open={open} onOpenChange={(o) => { if (!o) close(); }}>
      <ModalContent className="max-w-[560px]">
        <div className="px-5 pb-3 pr-12 pt-5">
          <ModalTitle>Attach content</ModalTitle>
          <ModalDescription className="mt-0.5">Published content from Content Management.</ModalDescription>
        </div>
        <div role="group" aria-label="When it is used" className="flex flex-wrap items-center gap-2 px-5 pb-3">
          <span className="text-xs font-semibold text-[var(--text-tertiary)]">Attach as</span>
          {(Object.keys(ROLE_LABEL) as AttachRole[]).map((r) => (
            <button key={r} type="button" aria-pressed={role === r} onClick={() => setRole(r)} className={cn("rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer", role === r ? "border-[var(--bg-brand-primary)] bg-[var(--bg-brand-subtle)] text-[var(--text-brand-primary)]" : "border-[var(--border-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]")}>{ROLE_LABEL[r]}</button>
          ))}
        </div>
        <ul className="max-h-[320px] divide-y divide-[var(--border-tertiary)] overflow-y-auto border-y border-[var(--border-tertiary)]">
          {options.length === 0 && <li className="px-5 py-8 text-center text-sm text-[var(--text-tertiary)]">All published content is already attached.</li>}
          {options.map((i) => (
            <li key={i.id} className="px-5 py-2.5">
              <Checkbox size="sm" checked={picked.includes(i.id)} onChange={() => toggle(i.id)}>
                <span className="font-semibold">{i.title}</span> <span className="text-[var(--text-tertiary)]">· {typeLabel(i)}</span>
              </Checkbox>
            </li>
          ))}
        </ul>
        <div className="flex justify-end gap-2 px-5 py-3">
          <Button variant="secondary" size="sm" onClick={close}>Cancel</Button>
          <Button variant="primary" size="sm" disabled={picked.length === 0} onClick={() => { attach(workshop.id, picked, role); close(); }}>{picked.length > 0 ? `Attach ${picked.length}` : "Attach"}</Button>
        </div>
      </ModalContent>
    </Modal>
  );
}

export function WorkshopDetail({ workshop: w, library }: { workshop: WorkshopContent; library: ContentItem[] }) {
  const attachments = useAttachments();
  const [adding, setAdding] = useState(false);
  const c = COMMERCIAL[w.id] ?? NO_SALES;
  const list = attachments[w.id] ?? [];
  const n = registered(c);
  const total = socialTotal(c) + c.invite;
  const parts = [
    { name: "LinkedIn", n: c.social.linkedin, color: CHANNEL_COLOR.linkedin },
    { name: "Instagram", n: c.social.instagram, color: CHANNEL_COLOR.instagram },
    { name: "YouTube", n: c.social.youtube, color: CHANNEL_COLOR.youtube },
    { name: "Invites", n: c.invite, color: "var(--bg-brand-primary)" },
  ].filter((x) => x.n > 0);
  const insights = insightsFor(w, c, list, library);
  const rows = latestRegistrants(c);
  const card = "rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-5";

  return (
    <div className="space-y-6">
      <Link href="/workshops" className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] text-sm font-semibold text-[var(--text-brand-primary)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">
        <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />All workshops
      </Link>

      <section aria-label="Seats and revenue" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Figure
          icon={<Users size={16} strokeWidth={1.75} />}
          label="Registrations"
          value={w.capacity ? `${n} of ${w.capacity}` : String(n)}
          progress={w.capacity ? Math.round((n / w.capacity) * 100) : undefined}
          note={w.capacity ? `${Math.max(0, w.capacity - n)} ${w.capacity - n === 1 ? "seat" : "seats"} left` : "No seat limit"}
        />
        <Figure
          icon={<IndianRupee size={16} strokeWidth={1.75} />}
          label="Revenue"
          value={rupees(netRevenue(c))}
          note={c.price === 0 ? "Free workshop" : c.refunded > 0 ? `${n} × ${rupees(c.price)}, after ${rupees(refundedRevenue(c))} in refunds` : `${n} × ${rupees(c.price)}`}
        />
        <Figure
          icon={<CalendarClock size={16} strokeWidth={1.75} />}
          label="Registration closes"
          value={c.closes ? when(c.closes).date : "No closing date"}
          note={c.closes ? `${when(c.closes).time}${w.capacity ? ", or sooner if seats fill" : ""}` : w.publication === "draft" ? "Set one before you publish" : "Open until the workshop"}
        />
      </section>

      <div className="grid grid-cols-12 items-start gap-4">
        <div className="col-span-12 min-w-0 space-y-4 xl:col-span-8">
          <section aria-label="Content attached" className={card}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Content attached · {list.length}</h2>
              <Button variant="secondary" size="sm" leadingIcon={<Plus size={14} strokeWidth={2} />} onClick={() => setAdding(true)}>Attach content</Button>
            </div>
            {list.length === 0 ? (
              <p className="mt-4 rounded-[var(--radius-lg)] border border-dashed border-[var(--border-secondary)] px-4 py-8 text-center text-sm text-[var(--text-tertiary)]">No content attached. Attach a pre-read, a presentation or a follow-up course.</p>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--border-tertiary)] rounded-[var(--radius-lg)] border border-[var(--border-tertiary)]">
                {list.map((a) => {
                  const item = library.find((i) => i.id === a.id);
                  if (!item) return null;
                  const v = getTypeVisual(item);
                  return (
                    <li key={a.id} className="flex items-center gap-3 px-3.5 py-3">
                      <span aria-hidden="true" className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)]", v.bgColor, v.iconColor)}>{v.icon}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{item.title}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-tertiary)]">{typeLabel(item)}<Tag size="sm" color={ROLE_COLOR[a.role]}>{ROLE_LABEL[a.role]}</Tag></p>
                      </div>
                      <Link href={`/content-management?open=${item.id}`} aria-label={`Open ${item.title} in Content Management`} className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--icon-secondary)] hover:bg-[var(--bg-secondary)]"><ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" /></Link>
                      <button type="button" aria-label={`Remove ${item.title}`} onClick={() => detach(w.id, a.id)} className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--icon-secondary)] cursor-pointer hover:bg-[var(--bg-secondary)]"><X size={14} strokeWidth={2} aria-hidden="true" /></button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-label="Recent registrations" className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)]">
            <div className="flex items-baseline justify-between gap-3 px-5 py-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Recent registrations</h2>
              {n > 0 && <span className="text-xs text-[var(--text-tertiary)]">{rows.length} of {n}</span>}
            </div>
            {rows.length === 0 ? (
              <p className="border-t border-[var(--border-tertiary)] px-5 py-8 text-center text-sm text-[var(--text-tertiary)]">No registrations yet.</p>
            ) : (
              <div className="overflow-x-auto border-t border-[var(--border-tertiary)]">
                <table className="w-full min-w-[420px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-tertiary)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                      <th scope="col" className="px-5 py-2.5 font-semibold">Name</th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">Type</th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">Registered</th>
                      <th scope="col" className="px-5 py-2.5 text-right font-semibold">Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.name} className="border-b border-[var(--border-tertiary)] last:border-b-0">
                        <th scope="row" className="px-5 py-3 text-left font-semibold text-[var(--text-primary)]">{r.name}</th>
                        <td className="px-3 py-3"><Tag size="sm" color={r.kind === "Client" ? "brand" : "grey"}>{r.kind}</Tag></td>
                        <td className="px-3 py-3 text-[var(--text-secondary)]">{r.on}</td>
                        <td className="px-5 py-3 text-right"><Badge size="sm" color={PAY_COLOR[r.status]}>{r.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <aside aria-label="About this workshop" className="col-span-12 space-y-4 xl:sticky xl:top-4 xl:col-span-4">
          {total > 0 && (
            <section aria-label="Finny insights" className={cn(card, "border-[var(--border-brand-secondary)]")}>
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
                <FinnyLogo size={18} className="text-[var(--icon-brand-primary)]" />
                Finny insights
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">Where registrations came from, and what to do next.</p>

              <div className="mt-4" role="img" aria-label={`Registrations by source: ${parts.map((x) => `${x.name} ${x.n}`).join(", ")}`}>
                <div className="flex h-2.5 overflow-hidden rounded-full bg-[var(--bg-secondary)]">
                  {parts.map((x) => <span key={x.name} className="block h-full" style={{ width: `${(x.n / total) * 100}%`, backgroundColor: x.color }} />)}
                </div>
                <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--text-secondary)]">
                  {parts.map((x) => (
                    <li key={x.name} className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: x.color }} />{x.name} <span className="font-semibold tabular-nums text-[var(--text-primary)]">{x.n}</span></li>
                  ))}
                </ul>
              </div>

              <ul className="mt-4 divide-y divide-[var(--border-tertiary)] border-t border-[var(--border-tertiary)]">
                {insights.map((i) => (
                  <li key={i.id} className="flex items-start gap-3 py-3.5 last:pb-0">
                    <span aria-hidden="true" className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg-brand-subtle)] text-[var(--icon-brand-primary)]">
                      {i.channel ? <ChannelLogo id={i.channel} size={18} /> : i.kind === "invites" ? <Send size={16} strokeWidth={1.75} /> : <Users size={16} strokeWidth={1.75} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-snug text-[var(--text-primary)]">{i.title}</p>
                      <p className="mt-1 text-sm leading-snug text-[var(--text-secondary)]">{i.detail}</p>
                      {i.action && <Link href={i.action.href} className="mt-1.5 inline-flex items-center gap-1 rounded-[var(--radius-sm)] text-sm font-semibold text-[var(--text-brand-primary)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">{i.action.label}<ArrowRight size={14} strokeWidth={2} aria-hidden="true" /></Link>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      <AttachDialog key={w.id} workshop={w} library={library} open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
