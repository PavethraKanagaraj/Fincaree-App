/* What is attached to each workshop. Starts from the sample data; changes last until reload. */

import { useSyncExternalStore } from "react";
import { type AttachRole, type Attachment, COMMERCIAL } from "./workshop-data";

type State = Record<string, Attachment[]>;
const INITIAL: State = Object.fromEntries(Object.entries(COMMERCIAL).map(([id, c]) => [id, c.attached]));
let state = INITIAL;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
function set(next: State) { state = next; listeners.forEach((l) => l()); }

export const useAttachments = () => useSyncExternalStore(subscribe, () => state, () => INITIAL);

export function attach(workshopId: string, contentIds: string[], role: AttachRole) {
  const have = state[workshopId] ?? [];
  set({ ...state, [workshopId]: [...have, ...contentIds.filter((id) => !have.some((a) => a.id === id)).map((id) => ({ id, role }))] });
}
export const detach = (workshopId: string, contentId: string) => set({ ...state, [workshopId]: (state[workshopId] ?? []).filter((a) => a.id !== contentId) });
