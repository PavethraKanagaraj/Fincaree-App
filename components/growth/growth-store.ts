"use client";

/* Growth settings and schedule, in memory so they survive moving between pages.
   A reload clears them. */

import { useSyncExternalStore } from "react";
import { type ChannelId, type PracticeProfile, type ScheduledPost } from "./growth-data";
import { type Campaign, CAMPAIGNS } from "./campaigns-data";

export interface GrowthState {
  profile: PracticeProfile;
  /** Added accounts: channel to the name or address the advisor typed. */
  channels: Partial<Record<ChannelId, string>>;
  posts: ScheduledPost[];
  campaigns: Campaign[];
  /** Which campaign a piece of content belongs to, set when it is created or scheduled. */
  itemCampaign: Record<string, string>;
}

/* Sample details, so the page can be seen set up. Made-up names and a
   placeholder registration number, connected to nothing. */
const INITIAL: GrowthState = {
  profile: { registeredName: "Sample Advisory Services", registrationNumber: "INA000000000" },
  channels: {
    linkedin: "linkedin.com/company/sample-advisory",
    instagram: "@sample.advisory",
    youtube: "youtube.com/@sample-advisory",
    facebook: "facebook.com/sampleadvisory",
    whatsapp: "Sample Advisory Updates",
  },
  posts: [],
  campaigns: CAMPAIGNS,
  itemCampaign: {},
};
let state = INITIAL;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function updateGrowth(fn: (s: GrowthState) => GrowthState) {
  state = fn(state);
  listeners.forEach((l) => l());
}

export const useGrowth = () => useSyncExternalStore(subscribe, () => state, () => INITIAL);

/** A new campaign, running from today for 30 days. Returns its id so the caller can pick it. */
export function createCampaign(name: string, goal = "Discovery calls", audience = "Everyone you reach"): string {
  const id = `n${Date.now()}`;
  const from = new Date();
  const to = new Date(from.getTime() + 30 * 86400000);
  const iso = (d: Date) => d.toLocaleDateString("en-CA");
  updateGrowth((s) => ({ ...s, campaigns: [{ id, name: name.trim(), goal, audience, from: iso(from), to: iso(to), items: [] }, ...s.campaigns] }));
  return id;
}

export function tagContent(itemId: string, campaignId: string) {
  updateGrowth((s) => ({ ...s, itemCampaign: { ...s.itemCampaign, [itemId]: campaignId } }));
}
