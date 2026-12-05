"use client";

/* ============================================================
   NewsEventsCard — industry news and community events for RIAs,
   on two tabs. A feature card, not a number card, so it looks
   different from the KPI cards beside it: a brand-tinted surface
   and a date tile on every item.

   "All" and each item open the News & Community page on the same
   tab. Items are samples until a real source is connected; that
   page says so (home-data.ts).
   ============================================================ */

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/fincaree/button";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTrigger } from "@/components/fincaree/tabs";
import { ArrowRight } from "lucide-react";
import { DateTile, ItemMeta, RIA_KINDS, RIA_LISTS, type RiaUpdateKind } from "./RiaUpdateParts";

/** How many items fit on the card without making the KPI row taller than it needs. */
const ON_CARD = 2;

export function NewsEventsCard({ index, className }: { index: number; className?: string }) {
  const [kind, setKind] = useState<RiaUpdateKind>("news");
  const href = `/news?tab=${kind}`;

  return (
    <section
      aria-label="News and community events"
      style={{ "--rise-i": index } as React.CSSProperties}
      className={cn(
        "fc-rise flex min-w-0 flex-col rounded-[var(--radius-xl)] border border-[var(--border-brand-secondary)] px-4 pb-2.5 pt-2",
        "bg-[linear-gradient(135deg,var(--bg-brand-subtle),var(--bg-primary)_75%)] transition-shadow hover:shadow-[var(--shadow-sm)]",
        className
      )}
    >
      <Tabs value={kind} onValueChange={(v) => setKind(v as RiaUpdateKind)} variant="line" size="sm" className="!gap-0">
        <div className="flex items-center gap-2 border-b border-[var(--border-brand-secondary)]">
          <TabsList aria-label="News or community events" className="gap-4">
            {RIA_KINDS.map((k) => (
              <TabsTrigger key={k} value={k} count={RIA_LISTS[k].items.length}>{RIA_LISTS[k].label}</TabsTrigger>
            ))}
            <TabsIndicator />
          </TabsList>
          <Link href={href} aria-label={`View all ${RIA_LISTS[kind].label.toLowerCase()}`} className={cn(buttonVariants({ variant: "link-brand", size: "sm" }), "ml-auto shrink-0 text-xs font-semibold")}>
            <span className="fc-btn-content inline-flex items-center justify-center gap-[inherit]">
              <span className="fc-btn-label">All</span>
              <span className="fc-btn-icon shrink-0" aria-hidden="true">
                <ArrowRight size={12} strokeWidth={2.5} />
              </span>
            </span>
          </Link>
        </div>

        {RIA_KINDS.map((k) => (
          <TabsPanel key={k} value={k}>
            <ul className="mt-2 flex flex-col gap-1">
              {RIA_LISTS[k].items.slice(0, ON_CARD).map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/news?tab=${k}`}
                    className="group -mx-1.5 flex items-center gap-3 rounded-[var(--radius-lg)] px-1.5 py-1 hover:bg-[var(--bg-primary)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]"
                  >
                    <DateTile date={item.date} kind={k} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--text-brand-primary)]" title={item.title}>{item.title}</span>
                      <span className="sr-only">{item.date}, </span>
                      <ItemMeta item={item} kind={k} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </TabsPanel>
        ))}
      </Tabs>
    </section>
  );
}
