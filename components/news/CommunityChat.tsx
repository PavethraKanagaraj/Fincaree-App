"use client";

/* ============================================================
   Community chat: held back for the community's second release,
   so no page shows it at the moment. Rooms across
   the top, then the conversation and message box. Stories and
   events can open a room with a message started. Prototype only;
   see community-chat-data.ts.
   ============================================================ */

import { useEffect, useRef, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/fincaree/avatar";
import { Button } from "@/components/fincaree/button";
import { Textarea } from "@/components/fincaree/textarea";
import { Chip } from "@/components/fincaree/chip";
import { Flag, MessagesSquare, Send, ShieldCheck, Trash2 } from "lucide-react";
import { type ChatMessage, MAX_LENGTH, ROOMS, type RoomId, SAMPLE_MESSAGES, postingBlock } from "./community-chat-data";

interface ChatState {
  messages: ChatMessage[];
  /** Messages the advisor reported; hidden for them. */
  reported: string[];
  roomId: RoomId;
  /** One unsent draft per room, so switching rooms never moves text into the wrong one. */
  drafts: Partial<Record<RoomId, string>>;
}

/* Kept here so the conversation survives moving between pages. A reload resets it. */
const INITIAL: ChatState = { messages: SAMPLE_MESSAGES, reported: [], roomId: "general", drafts: {} };
let state = INITIAL;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
function update(fn: (s: ChatState) => ChatState) {
  state = fn(state);
  listeners.forEach((l) => l());
}

/** Opens a room with a message started. Anything already typed there is kept. Nothing is sent. */
export function startDiscussion(roomId: RoomId, opening: string) {
  update((s) => {
    const current = s.drafts[roomId] ?? "";
    const draft = !current ? opening : current.includes(opening.trim()) ? current : `${current}\n${opening}`;
    return { ...s, roomId, drafts: { ...s.drafts, [roomId]: draft.slice(0, MAX_LENGTH) } };
  });
}

const initials = (name: string) => name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export function CommunityChat({ className }: { className?: string }) {
  const { messages, reported, roomId, drafts } = useSyncExternalStore(subscribe, () => state, () => INITIAL);
  const setRoomId = (id: RoomId) => update((s) => ({ ...s, roomId: id }));
  const setDraft = (value: string) => update((s) => ({ ...s, drafts: { ...s.drafts, [s.roomId]: value } }));
  const logRef = useRef<HTMLDivElement>(null);

  const room = ROOMS.find((r) => r.id === roomId)!;
  const inRoom = messages.filter((m) => m.room === roomId);
  const draft = drafts[roomId] ?? "";
  const blocked = postingBlock(draft);
  const canSend = Boolean(draft.trim()) && !blocked;

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [roomId, inRoom.length]);

  function send() {
    if (!canSend) return;
    const at = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    update((s) => ({ ...s, messages: [...s.messages, { id: `me-${Date.now().toString(36)}`, room: roomId, author: "You", detail: "", at, text: draft.trim(), mine: true }] }));
    setDraft("");
  }

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-secondary)] bg-[var(--bg-primary)] shadow-[var(--shadow-sm)]", className)}>
      <header className="shrink-0 bg-[var(--bg-brand-primary)] px-4 py-3 text-white">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <MessagesSquare size={18} strokeWidth={1.75} aria-hidden="true" />
          Community chat
        </h2>
        <p className="mt-0.5 text-xs">Prototype: members are samples, and nobody receives what you write.</p>
      </header>

      <nav aria-label="Chat rooms" className="shrink-0 border-b border-[var(--border-tertiary)] px-4 py-2.5">
        <ul className="flex flex-wrap gap-1.5">
          {ROOMS.map((r) => (
            <li key={r.id}>
              <Chip size="md" selected={r.id === roomId} onSelectChange={() => setRoomId(r.id)}>{r.name}</Chip>
            </li>
          ))}
        </ul>
      </nav>

        <section aria-label={`${room.name} room`} className="flex min-h-0 min-w-0 flex-1 flex-col">
          <p className="flex shrink-0 items-start gap-2 border-b border-[var(--border-tertiary)] bg-[var(--bg-secondary)] px-4 py-2 text-xs text-[var(--text-secondary)]">
            <ShieldCheck size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-[var(--icon-brand-primary)]" />
            No client details, stock tips or return promises. Members’ views aren’t compliance advice.
          </p>

          <div ref={logRef} role="log" aria-label={`Messages in ${room.name}`} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {inRoom.map((m) =>
              reported.includes(m.id) ? (
                <p key={m.id} className="text-xs text-[var(--text-tertiary)]">You reported a message, so it’s hidden for you. No moderator receives reports in this prototype.</p>
              ) : (
                <article key={m.id} className={cn("group flex items-start gap-3", m.mine && "flex-row-reverse")}>
                  {!m.mine && <Avatar size="sm" initials={initials(m.author)} />}
                  <div className={cn("min-w-0 max-w-[82%]", m.mine && "flex flex-col items-end")}>
                    <p className="text-xs text-[var(--text-tertiary)]">
                      <span className="font-semibold text-[var(--text-primary)]">{m.author}</span>
                      {m.detail ? ` · ${m.detail}` : ""} · {m.at}
                    </p>
                    <p className={cn("mt-1 whitespace-pre-wrap break-words rounded-[var(--radius-xl)] px-3.5 py-2 text-sm", m.mine ? "bg-[var(--bg-brand-primary)] text-white" : "bg-[var(--bg-secondary)] text-[var(--text-primary)]")}>
                      {m.text}
                    </p>
                  </div>
                  <Button
                    variant="tertiary"
                    size="sm"
                    iconOnly
                    className="mt-4 shrink-0 opacity-60 hover:opacity-100 focus-visible:opacity-100"
                    leadingIcon={m.mine ? <Trash2 size={13} strokeWidth={1.75} /> : <Flag size={13} strokeWidth={1.75} />}
                    aria-label={m.mine ? `Delete your message sent at ${m.at}` : `Report message from ${m.author}`}
                    onClick={() =>
                      update((s) => (m.mine ? { ...s, messages: s.messages.filter((x) => x.id !== m.id) } : { ...s, reported: [...s.reported, m.id] }))
                    }
                  />
                </article>
              )
            )}
          </div>

          <form
            className="shrink-0 border-t border-[var(--border-tertiary)] px-4 py-3"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <Textarea
                  rows={2}
                  maxLength={MAX_LENGTH}
                  aria-label={`Message the ${room.name} room`}
                  aria-invalid={blocked ? true : undefined}
                  aria-describedby="community-chat-help"
                  placeholder={`Message ${room.name}…`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    /* Enter sends; Shift+Enter adds a line. Not while an input method is composing. */
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      send();
                    }
                  }}
                />
              </div>
              <Button variant="primary" size="md" iconOnly type="submit" disabled={!canSend} leadingIcon={<Send size={15} strokeWidth={2} />} aria-label="Send message" />
            </div>
            <p id="community-chat-help" role="status" className={cn("mt-1.5 text-xs", blocked ? "font-semibold text-[var(--text-status-error)]" : "text-[var(--text-tertiary)]")}>
              {blocked ?? `Enter to send · ${draft.length}/${MAX_LENGTH}`}
            </p>
          </form>
        </section>
    </div>
  );
}
