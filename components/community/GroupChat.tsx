"use client";

/* ============================================================
   The community chat, laid out like WhatsApp:
     left   chat list: the group and direct messages, with a count of
            unread messages and an @ when someone mentioned you
     right  the open conversation: header, bubbles with the time inside,
            day dividers, and a message bar at the bottom
   On a phone it shows the list, then the chat, with a back arrow.
   Prototype: members and messages are samples (chat-store.ts).
   ============================================================ */

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/fincaree/avatar";
import { Chip } from "@/components/fincaree/chip";
import { Input } from "@/components/fincaree/input";
import { AlarmClock, ArrowLeft, AtSign, Bell, CalendarCheck, Search, Send, ShieldCheck, Users } from "lucide-react";
import { type ChatState, GROUP, MAX_LENGTH, ME, type Msg, NOTICES, groupUnread, noticesUnread, openChat, postingBlock, send, setDraft } from "./chat-store";

const initials = (name: string) => name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
const first = (name: string) => name.split(" ")[0];

/* A colour per sender, as WhatsApp does in groups. */
const INK = ["var(--color-info-600)", "var(--color-rose-500)", "var(--color-success-600)", "var(--color-warning-600)", "var(--color-brand-700)"];
const inkOf = (name: string) => INK[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % INK.length];

/** @Name in bold; yours stands out. */
function Text({ text }: { text: string }) {
  return (
    <>
      {text.split(/(@\w+)/g).map((part, i) =>
        part.startsWith("@") ? <strong key={i} className={cn("font-semibold", part.toLowerCase() === `@${ME.toLowerCase()}` && "text-[var(--text-brand-primary)]")}>{part}</strong> : <span key={i}>{part}</span>
      )}
    </>
  );
}

type Filter = "all" | "unread" | "mentions";

interface Row { id: string; name: string; sub: string; preview: string; time: string; unread: number; mention: boolean; kind: "group" | "notices" | "dm" }

function rows(s: ChatState): Row[] {
  const lastG = s.messages[s.messages.length - 1];
  const g = groupUnread(s);
  const lastN = s.notices[s.notices.length - 1];
  const list: Row[] = [
    ...(lastN ? [{ id: NOTICES, name: "Notifications", sub: "", preview: `${lastN.title}: ${lastN.text}`, time: lastN.day === "Today" ? lastN.at : lastN.day, unread: noticesUnread(s), mention: false, kind: "notices" as const }] : []),
    { id: GROUP, name: "Fincaree advisors", sub: "", preview: `${lastG.mine ? "You" : first(lastG.author)}: ${lastG.text}`, time: lastG.day === "Today" ? lastG.at : lastG.day, unread: g.count, mention: g.mention, kind: "group" },
    ...s.dms.map((d) => {
      const last = d.thread[d.thread.length - 1];
      return { id: d.id, name: d.from, sub: d.city, preview: `${last.mine ? "You: " : ""}${last.text}`, time: last.day === "Today" ? last.at : last.day, unread: d.read ? 0 : 1, mention: false, kind: "dm" as const };
    }),
  ];
  return list;
}

function ChatList({ state, onOpen, className }: { state: ChatState; onOpen: (id: string) => void; className?: string }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const all = rows(state);
  const shown = all.filter((r) => (filter === "unread" ? r.unread > 0 : filter === "mentions" ? r.mention : true) && r.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <aside aria-label="Chats" className={cn("flex min-h-0 flex-col border-[var(--border-tertiary)] md:border-r", className)}>
      <div className="space-y-3 px-4 pb-3 pt-4">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">Chats</h2>
        <Input size="sm" aria-label="Search chats" placeholder="Search chats" value={q} onChange={(e) => setQ(e.target.value)} leadingIcon={<Search size={14} strokeWidth={1.75} />} />
        <div role="group" aria-label="Show" className="flex flex-wrap gap-1.5">
          <Chip size="md" selected={filter === "all"} onSelectChange={() => setFilter("all")}>All</Chip>
          <Chip size="md" selected={filter === "unread"} onSelectChange={() => setFilter("unread")}>Unread</Chip>
          <Chip size="md" selected={filter === "mentions"} onSelectChange={() => setFilter("mentions")}>Mentions</Chip>
        </div>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {shown.length === 0 && <li className="px-4 py-8 text-center text-sm text-[var(--text-tertiary)]">No chats here.</li>}
        {shown.map((r) => {
          const current = state.active === r.id;
          return (
            <li key={r.id}>
              <button type="button" aria-current={current ? "true" : undefined} onClick={() => onOpen(r.id)} className={cn("flex w-full items-center gap-3 px-4 py-3 text-left cursor-pointer hover:bg-[var(--bg-secondary)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-ring-border-primary)]", current && "bg-[var(--bg-secondary)]")}>
                {r.kind !== "dm" ? (
                  <span aria-hidden="true" className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--icon-brand-primary)]", current ? "bg-[var(--bg-primary)]" : "bg-[var(--bg-brand-subtle)]")}>{r.kind === "notices" ? <Bell size={20} strokeWidth={1.75} /> : <Users size={20} strokeWidth={1.75} />}</span>
                ) : <Avatar size="md" initials={initials(r.name)} />}
                <span className="min-w-0 flex-1 border-b border-[var(--border-tertiary)] pb-3 pt-0.5">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={cn("truncate text-sm text-[var(--text-primary)]", r.unread ? "font-bold" : "font-semibold")}>{r.name}</span>
                    <span className={cn("shrink-0 text-xs", r.unread ? "font-semibold text-[var(--text-brand-primary)]" : "text-[var(--text-tertiary)]")}>{r.time}</span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span className={cn("truncate text-sm", r.unread ? "text-[var(--text-primary)]" : "text-[var(--text-tertiary)]")}>{r.preview}</span>
                    <span className="flex shrink-0 items-center gap-1">
                      {r.mention && <span aria-label="You were mentioned" className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--bg-brand-primary)] text-white"><AtSign size={12} strokeWidth={2.5} aria-hidden="true" /></span>}
                      {r.unread > 0 && <span aria-label={`${r.unread} unread`} className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--bg-brand-primary)] px-1.5 text-xs font-bold text-white">{r.unread}</span>}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

function Empty({ className }: { className?: string }) {
  return (
    <section aria-label="No chat open" className={cn("flex min-w-0 flex-col items-center justify-center gap-2 bg-[var(--bg-secondary)] px-6 text-center", className)}>
      <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-primary)] text-[var(--icon-brand-primary)] shadow-[var(--shadow-sm)]"><Users size={26} strokeWidth={1.5} /></span>
      <p className="text-base font-semibold text-[var(--text-primary)]">Advisor community</p>
      <p className="max-w-xs text-sm text-[var(--text-tertiary)]">Open the group to talk with other advisors, or a direct message to reply. No client details, stock tips or return promises.</p>
    </section>
  );
}

function Conversation({ state, id, onBack, className }: { state: ChatState; id: string; onBack: () => void; className?: string }) {
  const dm = state.dms.find((d) => d.id === id);
  const isGroup = id === GROUP;
  const isNotices = id === NOTICES;
  const messages = isGroup ? state.messages : isNotices ? state.notices : dm?.thread ?? [];
  const draft = state.drafts[id] ?? "";
  const blocked = postingBlock(draft);
  const canSend = Boolean(draft.trim()) && !blocked;
  const log = useRef<HTMLDivElement>(null);

  /* Opens at the first unread message, or at the newest. */
  useEffect(() => {
    const el = log.current;
    if (!el) return;
    const target = state.anchor ? el.querySelector<HTMLElement>(`[data-msg="${state.anchor}"]`) : null;
    el.scrollTop = target ? Math.max(0, target.offsetTop - 56) : el.scrollHeight;
  }, [id, messages.length, state.anchor]);

  const name = isGroup ? "Fincaree advisors" : isNotices ? "Notifications" : dm?.from ?? "";
  const members = [...new Set(state.messages.filter((x) => !x.mine).map((x) => first(x.author)))];

  return (
    <section aria-label={`Chat with ${name}`} className={cn("flex min-h-0 min-w-0 flex-col", className)}>
      <header className="flex items-center gap-3 border-b border-[var(--border-tertiary)] bg-[var(--bg-primary)] px-4 py-2.5">
        <button type="button" aria-label="Back to chats" onClick={onBack} className="-ml-1 flex h-9 w-9 items-center justify-center rounded-full text-[var(--icon-secondary)] cursor-pointer hover:bg-[var(--bg-secondary)] md:hidden"><ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" /></button>
        {isGroup || isNotices ? (
          <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bg-brand-subtle)] text-[var(--icon-brand-primary)]">{isNotices ? <Bell size={18} strokeWidth={1.75} /> : <Users size={18} strokeWidth={1.75} />}</span>
        ) : <Avatar size="md" initials={initials(name)} />}
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold leading-tight text-[var(--text-primary)]">{name}</h2>
          <p className="truncate text-xs text-[var(--text-tertiary)]">{isGroup ? `${members.join(", ")}, You` : isNotices ? "Registrations and reminders for events" : dm?.city}</p>
        </div>
        {isGroup && <p className="ml-auto hidden items-center gap-1.5 text-xs text-[var(--text-secondary)] lg:flex"><ShieldCheck size={14} strokeWidth={1.75} aria-hidden="true" className="text-[var(--icon-brand-primary)]" />No client details, stock tips or return promises</p>}
      </header>

      <div ref={log} role="log" aria-label="Messages" className="relative min-h-0 flex-1 overflow-y-auto bg-[var(--bg-secondary)] px-4 py-3 md:px-8">
        {messages.map((x: Msg, i) => {
          const prev = messages[i - 1];
          const newDay = !prev || prev.day !== x.day;
          const run = !newDay && prev.author === x.author;
          return (
            <div key={x.id}>
              {newDay && <p className="my-3 flex justify-center"><span className="rounded-[var(--radius-md)] bg-[var(--bg-primary)] px-3 py-1 text-xs font-semibold text-[var(--text-tertiary)] shadow-[var(--shadow-sm)]">{x.day}</span></p>}
              <div data-msg={x.id} className={cn("flex", x.mine ? "justify-end" : "justify-start", run ? "mt-0.5" : "mt-2")}>
                <div className={cn(
                  "max-w-[85%] rounded-[var(--radius-lg)] px-3 py-1.5 text-sm md:max-w-[70%]",
                  x.mine ? "bg-[var(--bg-brand-secondary)]" : "bg-[var(--bg-primary)]",
                  !run && (x.mine ? "rounded-tr-none" : "rounded-tl-none")
                )}>
                  {isGroup && x.mine && !run && <span className="block text-xs font-semibold text-[var(--text-brand-primary)]">You</span>}
                  {isGroup && !x.mine && !run && (
                    <button type="button" title={`Mention ${first(x.author)}`} onClick={() => setDraft(id, `${draft}${draft && !draft.endsWith(" ") ? " " : ""}@${first(x.author)} `)} className="block rounded-[var(--radius-sm)] text-xs font-semibold cursor-pointer hover:underline focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]" style={{ color: inkOf(x.author) }}>{x.author}</button>
                  )}
                  {x.title && <p className={cn("mb-0.5 flex items-center gap-1.5 text-sm font-semibold", x.reminder ? "text-[var(--text-status-warning)]" : "text-[var(--text-status-success)]")}>{x.reminder ? <AlarmClock size={14} strokeWidth={2} aria-hidden="true" /> : <CalendarCheck size={14} strokeWidth={2} aria-hidden="true" />}{x.title}</p>}
                  <p className="whitespace-pre-wrap break-words text-[var(--text-primary)]">
                    <Text text={x.text} />
                    <span className={cn("float-right ml-3 mt-2 translate-y-1 text-xs", x.mine ? "text-[var(--text-secondary)]" : "text-[var(--text-tertiary)]")}>{x.at}</span>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!isNotices && <form className="border-t border-[var(--border-tertiary)] bg-[var(--bg-primary)] px-3 py-2.5" onSubmit={(e) => { e.preventDefault(); send(id); }}>
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <Input
              size="md"
              aria-label={`Message ${name}`}
              aria-invalid={blocked ? true : undefined}
              maxLength={MAX_LENGTH}
              placeholder={isGroup ? "Type a message. Use @name to mention someone." : "Type a message"}
              value={draft}
              onChange={(e) => setDraft(id, e.target.value)}
              autoComplete="off"
            />
          </div>
          <button type="submit" disabled={!canSend} aria-label="Send message" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bg-brand-primary)] text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring-border-primary)]"><Send size={17} strokeWidth={2} aria-hidden="true" /></button>
        </div>
        {blocked && <p role="status" className="mt-1.5 px-1 text-xs font-semibold text-[var(--text-status-error)]">{blocked}</p>}
      </form>}
    </section>
  );
}

export function WhatsAppChat({ state }: { state: ChatState }) {
  /* On a phone only one pane shows. */
  const [inChat, setInChat] = useState(false);
  return (
    <section aria-label="Community chat" className="flex h-[max(760px,calc(100vh-11rem))] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)]">
      <ChatList state={state} onOpen={(id) => { openChat(id); setInChat(true); }} className={cn("w-full md:w-[340px] md:shrink-0", inChat && "hidden md:flex")} />
      {state.active ? <Conversation key={state.active} state={state} id={state.active} onBack={() => setInChat(false)} className={cn("flex-1", !inChat && "hidden md:flex")} /> : <Empty className={cn("flex-1", "hidden md:flex")} />}
    </section>
  );
}
