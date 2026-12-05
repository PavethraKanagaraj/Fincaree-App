"use client";

/* ============================================================
   Finny chat on the Growth page. A side window, not a modal, so
   the page stays usable beside it. Replies come from
   finny-replies.ts; no AI model is connected, and the window
   says so.
   ============================================================ */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/fincaree/button";
import { Chip } from "@/components/fincaree/chip";
import { Input } from "@/components/fincaree/input";
import { Copy, Send, X } from "lucide-react";
import { type ContentItem } from "@/components/client-suggestions/content-data";
import { type FinnyAction, type FinnyReply, type GrowthTab, SUGGESTED_QUESTIONS, finnyReply } from "./finny-replies";
import { FinnyLogo } from "./FinnyLogo";
import { useGrowth } from "./growth-store";

type Message = { id: number; from: "advisor"; text: string } | { id: number; from: "finny"; reply: FinnyReply };

const FinnyMark = ({ size }: { size: number }) => <FinnyLogo size={size} className="text-[var(--icon-brand-primary)]" />;

interface FinnyChatProps {
  items: ContentItem[];
  onTab: (tab: GrowthTab) => void;
  onPublish: (itemId: string) => void;
}

export function FinnyChat({ items, onTab, onPublish }: FinnyChatProps) {
  const growth = useGrowth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) panelRef.current?.querySelector("input")?.focus();
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, open]);

  function close() {
    setOpen(false);
    window.setTimeout(() => launcherRef.current?.focus(), 0);
  }

  function ask(question: string) {
    const q = question.trim();
    if (!q) return;
    const reply = finnyReply(q, items, growth);
    setMessages((m) => [...m, { id: nextId.current++, from: "advisor", text: q }, { id: nextId.current++, from: "finny", reply }]);
    setText("");
  }

  async function copy(id: number, draft: string) {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(id);
    } catch {
      setCopied(null);
    }
  }

  function actionControl(action: FinnyAction) {
    if ("href" in action) {
      return (
        <Link key={action.label} href={action.href} className={buttonVariants({ variant: "secondary", size: "sm" })}>
          <span className="fc-btn-content inline-flex items-center justify-center gap-[inherit]"><span className="fc-btn-label">{action.label}</span></span>
        </Link>
      );
    }
    return (
      <Button key={action.label} variant="secondary" size="sm" onClick={() => ("publishItemId" in action ? onPublish(action.publishItemId) : onTab(action.tab))}>
        {action.label}
      </Button>
    );
  }

  if (!open) {
    return (
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full bg-[var(--bg-brand-primary)] py-2.5 pl-2.5 pr-4 text-sm font-semibold text-white shadow-[var(--shadow-lg)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring-border-primary)]"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white"><FinnyMark size={20} /></span>
        Ask Finny
      </button>
    );
  }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Finny chat"
      onKeyDown={(e) => { if (e.key === "Escape") close(); }}
      className="fixed bottom-5 right-5 z-30 flex h-[min(600px,calc(100vh-6rem))] w-[min(400px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-secondary)] bg-[var(--bg-primary)] shadow-[var(--shadow-lg)]"
    >
      <header className="flex shrink-0 items-center gap-2.5 border-b border-[var(--border-tertiary)] px-4 py-3">
        <FinnyMark size={28} />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-[var(--text-brand-primary)]">Finny</h2>
          <p className="text-xs text-[var(--text-tertiary)]">Growth help · prototype, no live AI model</p>
        </div>
        <Button variant="tertiary" size="sm" iconOnly leadingIcon={<X size={15} strokeWidth={2} />} aria-label="Close Finny chat" onClick={close} />
      </header>

      <div role="log" aria-label="Conversation with Finny" className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <p className="text-sm text-[var(--text-secondary)]">
          Hi Aditya. Ask me about your content, schedule or sample results. I can suggest and prepare, but I won’t publish or approve anything.
        </p>

        {messages.map((m) =>
          m.from === "advisor" ? (
            <p key={m.id} className="ml-auto w-fit max-w-[85%] rounded-[var(--radius-xl)] bg-[var(--bg-brand-primary)] px-3.5 py-2 text-sm text-white">
              <span className="sr-only">You: </span>
              {m.text}
            </p>
          ) : (
            <div key={m.id} className="space-y-2 rounded-[var(--radius-xl)] bg-[var(--bg-secondary)] px-3.5 py-3">
              <p className="text-sm text-[var(--text-primary)]"><span className="sr-only">Finny: </span>{m.reply.text}</p>
              {m.reply.points && m.reply.points.length > 0 && (
                <ul className="list-disc space-y-1 pl-4 text-sm text-[var(--text-secondary)]">
                  {m.reply.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
              )}
              {m.reply.draft && (
                <>
                  <p className="whitespace-pre-line rounded-[var(--radius-lg)] border border-[var(--border-secondary)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm text-[var(--text-primary)]">{m.reply.draft}</p>
                  <Button variant="link-brand" size="sm" className="text-xs" leadingIcon={<Copy size={12} strokeWidth={2} />} onClick={() => copy(m.id, m.reply.draft!)}>
                    {copied === m.id ? "Copied" : "Copy outline"}
                  </Button>
                </>
              )}
              {m.reply.basis && <p className="text-xs text-[var(--text-tertiary)]">{m.reply.basis}</p>}
              {m.reply.actions && m.reply.actions.length > 0 && <div className="flex flex-wrap gap-2 pt-1">{m.reply.actions.map(actionControl)}</div>}
            </div>
          )
        )}
        <div ref={endRef} />
      </div>

      <div className="shrink-0 border-t border-[var(--border-tertiary)] px-4 py-3">
        <div role="group" aria-label="Suggested questions" className={cn("mb-2.5 flex gap-1.5", messages.length ? "overflow-x-auto pb-1" : "flex-wrap")}>
          {SUGGESTED_QUESTIONS.map((s) => (
            <Chip key={s} size="md" className="shrink-0" onClick={() => ask(s)}>{s}</Chip>
          ))}
        </div>
        <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
          <div className="min-w-0 flex-1">
            <Input size="sm" aria-label="Message Finny" placeholder="Ask about your growth…" value={text} onChange={(e) => setText(e.target.value)} />
          </div>
          <Button variant="primary" size="sm" iconOnly type="submit" disabled={!text.trim()} leadingIcon={<Send size={14} strokeWidth={2} />} aria-label="Send message" />
        </form>
        <p className="mt-2 text-xs text-[var(--text-tertiary)]">Don’t enter client details. This chat clears when you leave the page.</p>
      </div>
    </div>
  );
}
