"use client";

/* ============================================================
   Content store — one library for every page

   Content Management creates, checks and approves content; the
   Growth page and the meeting room only use what it has approved.
   They all read this store, so an approval (or removing one) shows
   everywhere at once. In-session only: a reload restores the
   starting data.
   ============================================================ */

import { useSyncExternalStore } from "react";
import { CONTENT_ITEMS, type ContentItem } from "./content-data";
import { seedContentItems } from "./delivery-data";

const SEED = seedContentItems(CONTENT_ITEMS);
let items: ContentItem[] = SEED;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Same shape as a useState setter. */
function setItems(next: ContentItem[] | ((prev: ContentItem[]) => ContentItem[])) {
  items = typeof next === "function" ? next(items) : next;
  listeners.forEach((l) => l());
}

export function useContentItems() {
  const current = useSyncExternalStore(subscribe, () => items, () => SEED);
  return [current, setItems] as const;
}
