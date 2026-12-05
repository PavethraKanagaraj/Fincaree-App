/* Sample details for the community's upcoming events (venues and times are invented). */

import { RIA_EVENTS } from "@/components/home/home-data";

export interface CommunityEvent {
  id: string;
  title: string;
  /** "24 May" */
  date: string;
  /** City, or "Online". */
  place: string;
  online: boolean;
  time: string;
  address?: string;
  /** Set when the event is about to begin. */
  startsInMin?: number;
}

const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });

const DETAIL: Record<string, { online: boolean; time: string; address?: string; startsInMin?: number }> = {
  e1: { online: false, time: "6:00 pm to 8:00 pm", address: "4th Floor, 100 Feet Road, Indiranagar, Bengaluru 560038" },
  /* The sample scene: it is 3:45 pm, and the webinar the advisor registered for starts at 4:00 pm today. */
  e2: { online: true, time: "4:00 pm to 5:00 pm IST", startsInMin: 15 },
  e3: { online: false, time: "10:30 am to 1:00 pm", address: "Community Hall, 2nd Avenue, Anna Nagar, Chennai 600040" },
};

export const COMMUNITY_EVENTS: CommunityEvent[] = RIA_EVENTS.map((e) => ({ id: e.id, title: e.title, date: e.id === "e2" ? today : e.date, place: e.tag, ...DETAIL[e.id] })).sort((a, b) => Number(b.startsInMin !== undefined) - Number(a.startsInMin !== undefined));
