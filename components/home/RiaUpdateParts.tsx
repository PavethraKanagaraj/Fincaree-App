/* The date tile and topic/location line shared by the Home news card and the
   News & Community page, so an item looks the same in both places. */

import { cn } from "@/lib/utils";
import { MapPin, Tag } from "lucide-react";
import { RIA_EVENTS, RIA_NEWS, type RiaUpdate } from "./home-data";

export type RiaUpdateKind = "news" | "events";

export const RIA_LISTS: Record<RiaUpdateKind, { label: string; items: RiaUpdate[] }> = {
  news: { label: "News", items: RIA_NEWS },
  events: { label: "Events", items: RIA_EVENTS },
};
export const RIA_KINDS = Object.keys(RIA_LISTS) as RiaUpdateKind[];

/** "24 May" as a small calendar tile: outlined for news, solid for events you can attend. */
export function DateTile({ date, kind }: { date: string; kind: RiaUpdateKind }) {
  const [day, month] = date.split(" ");
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-[var(--radius-lg)] leading-none",
        kind === "events"
          ? "bg-[var(--bg-brand-primary)] text-white"
          : "border border-[var(--border-brand-secondary)] bg-[var(--bg-primary)] text-[var(--text-brand-primary)]"
      )}
    >
      <span className="text-sm font-bold tabular-nums">{day}</span>
      <span className="mt-0.5 text-xs font-semibold uppercase">{month}</span>
    </span>
  );
}

export function ItemMeta({ item, kind }: { item: RiaUpdate; kind: RiaUpdateKind }) {
  const Icon = kind === "events" ? MapPin : Tag;
  return (
    <span className="flex min-w-0 items-center gap-1 text-xs text-[var(--text-tertiary)]">
      <Icon size={12} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
      <span className="truncate">{item.tag}</span>
    </span>
  );
}
