"use client";

/* ============================================================
   Workshops — /workshops
   The workshops that are published or scheduled, how full each one is,
   what it has earned, and what content is attached to it.
   Workshops are made in Content Management, so that is where "Create"
   goes; this page is for running them.
   Prototype: tickets, sign-ups and revenue are sample data
   (components/workshops/workshop-data.ts).
   ============================================================ */

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { PageFrame } from "@/components/layout/PageFrame";
import { KpiCard } from "@/components/layout/KpiCard";
import { Badge } from "@/components/fincaree/badge";
import { buttonVariants } from "@/components/fincaree/button";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTrigger } from "@/components/fincaree/tabs";
import { cn } from "@/lib/utils";
import { ChevronRight, Gauge, Globe, IndianRupee, MapPin, Paperclip, Plus, Presentation, Users } from "lucide-react";
import { type WorkshopContent } from "@/components/client-suggestions/content-data";
import { useContentItems } from "@/components/client-suggestions/content-store";
import { PUBLICATION_BADGE_COLOR } from "@/components/client-suggestions/content-visual";
import { where } from "@/components/workshops/WorkshopDetail";
import { COMMERCIAL, NO_SALES, netRevenue, refundedRevenue, registered, rupees } from "@/components/workshops/workshop-data";
import { useAttachments } from "@/components/workshops/workshop-store";

type Tab = "published" | "drafts";
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export default function WorkshopsPage() {
  const [library] = useContentItems();
  const attachments = useAttachments();
  const [tab, setTab] = useState<Tab>("published");

  const workshops = library.filter((i): i is WorkshopContent => i.category === "workshop" && i.publication !== "archived");
  const sales = (w: WorkshopContent) => COMMERCIAL[w.id] ?? NO_SALES;
  const live = workshops.filter((w) => w.publication === "published" || w.publication === "scheduled");
  const draftList = workshops.filter((w) => w.publication === "draft");

  const seats = live.reduce((n, w) => n + registered(sales(w)), 0);
  const net = live.reduce((n, w) => n + netRevenue(sales(w)), 0);
  const refunds = live.reduce((n, w) => n + refundedRevenue(sales(w)), 0);
  const limited = live.filter((w) => w.capacity);
  const filled = limited.reduce((n, w) => n + registered(sales(w)), 0);
  const room = limited.reduce((n, w) => n + (w.capacity ?? 0), 0);
  const drafts = draftList.length;

  const table = (list: WorkshopContent[], empty: string) => (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-tertiary)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                  <th scope="col" className="px-5 py-2.5 font-semibold">Workshop</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Status</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Registrations</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-semibold">Price</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-semibold">Revenue</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">Content attached</th>
                  <th scope="col" className="w-10 px-3 py-2.5"><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 && <tr><td colSpan={7} className="px-5 py-10 text-center text-sm text-[var(--text-tertiary)]">{empty}</td></tr>}
                {list.map((w) => {
                  const c = sales(w);
                  const n = registered(c);
                  const pct = w.capacity ? Math.min(100, Math.round((n / w.capacity) * 100)) : null;
                  const attached = attachments[w.id] ?? [];
                  const names = attached.map((a) => library.find((i) => i.id === a.id)?.title).filter(Boolean) as string[];
                  return (
                    <tr key={w.id} onClick={() => window.open(`/workshops/${w.id}`, "_blank", "noopener")} className="cursor-pointer border-b border-[var(--border-tertiary)] last:border-b-0 hover:bg-[var(--bg-secondary)]">
                      <td className="px-5 py-3.5">
                        <Link href={`/workshops/${w.id}`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="rounded-[var(--radius-sm)] font-semibold text-[var(--text-primary)] hover:text-[var(--text-brand-primary)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">{w.title}</Link>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--text-tertiary)]">
                          <span className="inline-flex items-center gap-1">{w.mode === "online" ? <Globe size={12} strokeWidth={1.75} aria-hidden="true" /> : <MapPin size={12} strokeWidth={1.75} aria-hidden="true" />}{where(w)}</span>
                          <span>{w.scheduledFor ?? w.duration}</span>
                        </p>
                      </td>
                      <td className="px-3 py-3.5"><Badge size="sm" color={PUBLICATION_BADGE_COLOR[w.publication]}>{cap(w.publication)}</Badge></td>
                      <td className="px-3 py-3.5">
                        {n === 0 ? <span className="text-[var(--text-tertiary)]">No registrations</span> : (
                          <div className="w-36">
                            <p className="tabular-nums text-[var(--text-primary)]"><span className="font-semibold">{n}</span>{w.capacity ? <span className="text-[var(--text-tertiary)]"> / {w.capacity}</span> : <span className="text-[var(--text-tertiary)]"> · no seat limit</span>}</p>
                            {c.closes && <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">Closes {c.closes.replace(" 2026", "").replace(" · ", ", ")}</p>}
                            {pct !== null && <span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--bg-secondary)]"><span className={cn("block h-full rounded-full", pct >= 90 ? "bg-[var(--color-warning-500)]" : "bg-[var(--bg-brand-primary)]")} style={{ width: `${pct}%` }} /></span>}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3.5 text-right tabular-nums text-[var(--text-secondary)]">{c.price === 0 ? "Free" : rupees(c.price)}</td>
                      <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-[var(--text-primary)]">{c.price === 0 || n === 0 ? "–" : rupees(netRevenue(c))}</td>
                      <td className="px-3 py-3.5">
                        {attached.length === 0 ? <span className="text-[var(--text-tertiary)]">No content</span> : (
                          <p className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                            <Paperclip size={13} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-[var(--icon-tertiary)]" />
                            <span className="font-semibold text-[var(--text-primary)]">{attached.length}</span>
                            <span className="max-w-[200px] truncate text-xs text-[var(--text-tertiary)]">{names.slice(0, 1).join("")}{names.length > 1 ? ` +${names.length - 1}` : ""}</span>
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3.5 text-[var(--icon-tertiary)]"><ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
  );

  return (
    <AppShell>
      <PageFrame
        width="full"
        title="Workshops"
        description="Your workshops: registrations, revenue and the content attached to each"
        actions={
          <Link href="/content-management" className={buttonVariants({ variant: "primary", size: "md" })}>
            <span className="fc-btn-content inline-flex items-center justify-center gap-[inherit]">
              <Plus size={15} strokeWidth={2.25} aria-hidden="true" />
              <span className="fc-btn-label">Create workshop</span>
            </span>
          </Link>
        }
      >
        <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <KpiCard icon={<Presentation size={18} strokeWidth={1.75} />} label="Published workshops" value={String(live.length)} detail={drafts > 0 ? `${drafts} in draft, not yet published` : "No drafts"} />
          <KpiCard icon={<Users size={18} strokeWidth={1.75} />} label="Registrations" value={String(seats)} detail={`Across ${live.length} published workshops`} />
          <KpiCard icon={<IndianRupee size={18} strokeWidth={1.75} />} label="Revenue" value={rupees(net)} detail={refunds > 0 ? `After ${rupees(refunds)} in refunds` : "No refunds"} />
          <KpiCard icon={<Gauge size={18} strokeWidth={1.75} />} label="Seats filled" value={room ? `${Math.round((filled / room) * 100)}%` : "–"} detail={room ? `${filled} of ${room} seats, on workshops with a seat limit` : "No seat limits set"} />
        </section>

        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} variant="line">
          <TabsList aria-label="Workshops" className="w-full border-b border-[var(--border-tertiary)]">
            <TabsTrigger value="published" count={live.length}>Published</TabsTrigger>
            <TabsTrigger value="drafts" count={drafts}>Drafts</TabsTrigger>
            <TabsIndicator />
          </TabsList>
          <section aria-label="Workshops" className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)]">
            <TabsPanel value="published">{table(live, "No published workshops yet.")}</TabsPanel>
            <TabsPanel value="drafts">{table(draftList, "No drafts. Workshops you start in Content Management appear here until you publish them.")}</TabsPanel>
          </section>
        </Tabs>

      </PageFrame>
    </AppShell>
  );
}
