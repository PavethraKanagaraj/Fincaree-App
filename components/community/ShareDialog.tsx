"use client";

/* Create a post: choose what to share, then fill it in. Checks run as you type. */

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/fincaree/button";
import { Checkbox } from "@/components/fincaree/checkbox";
import { Input } from "@/components/fincaree/input";
import { SelectField, SelectItem } from "@/components/fincaree/select";
import { Textarea } from "@/components/fincaree/textarea";
import { Modal, ModalContent, ModalDescription, ModalTitle } from "@/components/ui/modal";
import { ArrowLeft, CalendarDays, HelpCircle, Newspaper } from "lucide-react";
import { ME_ID, type PostKind, TOPICS, type TopicId, isWebLink, postingBlock, postingWarning, similarQuestions } from "./data";
import { type CommunityState, update, visiblePosts } from "./store";

const CHOICES: { kind: PostKind; title: string; text: string; icon: React.ReactNode }[] = [
  { kind: "question", title: "Ask a question", text: "Get help with a practice problem", icon: <HelpCircle size={20} strokeWidth={1.75} /> },
  { kind: "news", title: "Share news", text: "A useful update, with its source", icon: <Newspaper size={20} strokeWidth={1.75} /> },
  { kind: "event", title: "Add an event", text: "A meetup or webinar", icon: <CalendarDays size={20} strokeWidth={1.75} /> },
];

const COPY: Record<PostKind, { title: string; titleHint: string; body: string; submit: string }> = {
  question: { title: "Your question", titleHint: "One clear sentence gets better replies", body: "Details", submit: "Post question" },
  news: { title: "Headline", titleHint: "Say what changed", body: "Why it matters", submit: "Share news" },
  event: { title: "Event name", titleHint: "", body: "What happens at the event", submit: "Add event" },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Form({ kind, state, onDone, onBack, onOpenPost }: { kind: PostKind; state: CommunityState; onDone: (id: string) => void; onBack: () => void; onOpenPost: (id: string) => void }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [topic, setTopic] = useState<TopicId | "">("");
  const [anonymous, setAnonymous] = useState(false);
  const [link, setLink] = useState("");
  const [date, setDate] = useState("");
  const [place, setPlace] = useState("");
  const [sponsored, setSponsored] = useState(false);
  /* The reader's own date, read once when the form opens. */
  const [today] = useState(() => new Date().toLocaleDateString("en-CA"));

  const copy = COPY[kind];
  const text = `${title}\n${body}\n${place}`;
  const blocked = postingBlock(text);
  const warning = postingWarning(text);
  const similar = kind === "question" ? similarQuestions(title, visiblePosts(state)) : [];
  const linkBad = kind === "news" && link.trim() !== "" && !isWebLink(link);
  const past = kind === "event" && date !== "" && date < today;
  const complete = title.trim() && body.trim() && topic && (kind !== "news" || isWebLink(link)) && (kind !== "event" || (date && !past && place.trim()));
  const canPost = Boolean(complete) && !blocked;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canPost || !topic) return;
    const id = `me-${Date.now().toString(36)}`;
    const [, month, day] = date.split("-");
    update((s) => ({
      posts: [
        {
          id, kind, topic, title: title.trim(), body: body.trim(), authorId: ME_ID, at: "Today", order: Date.now(), replies: [], helpful: [],
          anonymous: kind === "question" && anonymous,
          link: kind === "news" ? link.trim() : undefined,
          eventDate: kind === "event" ? `${Number(day)} ${MONTHS[Number(month) - 1]}` : undefined,
          eventOn: kind === "event" ? date : undefined,
          place: kind === "event" ? place.trim() : undefined,
          sponsored: kind === "event" && sponsored,
        },
        ...s.posts,
      ],
      followed: [...s.followed, id],
    }));
    onDone(id);
  }

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pb-4">
        <Input size="sm" label={copy.title} required hint={copy.titleHint || undefined} value={title} maxLength={140} onChange={(e) => setTitle(e.target.value)} autoFocus />

        {similar.length > 0 && (
          <div role="region" aria-label="Similar questions" className="rounded-[var(--radius-lg)] bg-[var(--bg-secondary)] px-4 py-3">
            <p className="text-xs font-semibold text-[var(--text-primary)]">Has this been answered? Check the date, because rules change.</p>
            <ul className="mt-1.5 space-y-1.5">
              {similar.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => onOpenPost(p.id)} className="rounded-[var(--radius-sm)] text-left text-sm font-medium text-[var(--text-brand-primary)] underline underline-offset-2 cursor-pointer">{p.title}</button>
                  <span className="ml-1.5 text-xs text-[var(--text-tertiary)]">{p.at}{p.solvedReplyId ? " · Solved" : ""}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Textarea label={copy.body} required rows={4} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} />

        <SelectField size="sm" label="Topic" required placeholder="Choose a topic" className="w-full" items={Object.fromEntries(TOPICS.map((t) => [t.id, t.label]))} value={topic || null} onValueChange={(v: unknown) => setTopic((v as TopicId) ?? "")}>
          {TOPICS.map((t) => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
        </SelectField>

        {kind === "news" && (
          <Input size="sm" type="url" label="Source link" required placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} error={linkBad ? "Enter a full web link, starting with https://" : undefined} hint="Members can check it. A link isn’t proof the update is correct." />
        )}

        {kind === "event" && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input size="sm" type="date" label="Date" required min={today} value={date} onChange={(e) => setDate(e.target.value)} error={past ? "Choose today or later" : undefined} />
              <Input size="sm" label="City, or “Online”" required value={place} onChange={(e) => setPlace(e.target.value)} />
            </div>
            <Checkbox size="sm" checked={sponsored} onChange={() => setSponsored((v) => !v)}>This event is sponsored or sells something</Checkbox>
          </>
        )}

        {kind === "question" && (
          <div>
            <Checkbox size="sm" checked={anonymous} onChange={() => setAnonymous((v) => !v)}>Ask anonymously</Checkbox>
            <p className="mt-1 text-xs text-[var(--text-tertiary)]">Members won’t see your name. Authorised moderators can. Your wording may still show who you are.</p>
          </div>
        )}
      </div>

      <div className="shrink-0 space-y-2 border-t border-[var(--border-tertiary)] px-5 py-3">
        <p role="status" className={cn("text-sm", blocked ? "font-semibold text-[var(--text-status-error)]" : warning ? "font-medium text-[var(--text-status-warning)]" : "text-xs text-[var(--text-tertiary)]")}>
          {blocked ?? warning ?? "Simple checks only. You’re responsible for leaving out anything that identifies a client."}
        </p>
        <div className="flex justify-between gap-2">
          <Button variant="tertiary" size="sm" type="button" leadingIcon={<ArrowLeft size={14} strokeWidth={2} />} onClick={onBack}>Back</Button>
          <Button variant="primary" size="sm" type="submit" disabled={!canPost}>{warning && !blocked ? "I’ve checked it · " : ""}{copy.submit}</Button>
        </div>
      </div>
    </form>
  );
}

export function ShareDialog({ open, initialKind, state, onClose, onOpenPost }: { open: boolean; initialKind: PostKind | null; state: CommunityState; onClose: () => void; onOpenPost: (id: string) => void }) {
  /* null = the choice screen. */
  const [chosen, setChosen] = useState<PostKind | null>(null);
  const kind = chosen ?? initialKind;
  const close = () => {
    setChosen(null);
    onClose();
  };
  const go = (id: string) => {
    close();
    onOpenPost(id);
  };

  return (
    <Modal open={open} onOpenChange={(o) => { if (!o) close(); }} disablePointerDismissal>
      <ModalContent className="max-w-[600px]">
        <div className="shrink-0 px-5 pb-3 pr-12 pt-5">
          <ModalTitle>{kind ? CHOICES.find((c) => c.kind === kind)!.title : "Share with the community"}</ModalTitle>
          <ModalDescription className="mt-0.5">Prototype: your post stays in this browser session. No other adviser receives it.</ModalDescription>
        </div>
        {kind ? (
          <Form key={kind} kind={kind} state={state} onDone={go} onOpenPost={go} onBack={() => (initialKind ? close() : setChosen(null))} />
        ) : (
          <ul className="grid gap-3 px-5 pb-5 sm:grid-cols-3">
            {CHOICES.map((c) => (
              <li key={c.kind}>
                <button type="button" onClick={() => setChosen(c.kind)} className="flex h-full w-full flex-col items-start gap-2 rounded-[var(--radius-xl)] border border-[var(--border-secondary)] p-4 text-left cursor-pointer hover:border-[var(--border-brand-secondary)] hover:bg-[var(--bg-brand-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">
                  <span aria-hidden="true" className="text-[var(--icon-brand-primary)]">{c.icon}</span>
                  <span className="text-sm font-semibold text-[var(--text-primary)]">{c.title}</span>
                  <span className="text-xs text-[var(--text-tertiary)]">{c.text}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </ModalContent>
    </Modal>
  );
}
