"use client";

/* Pieces shared by the community lists and the post page. */

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/fincaree/avatar";
import { Badge } from "@/components/fincaree/badge";
import { Button } from "@/components/fincaree/button";
import { SelectField, SelectItem } from "@/components/fincaree/select";
import { Textarea } from "@/components/fincaree/textarea";
import { Modal, ModalContent, ModalDescription, ModalTitle } from "@/components/ui/modal";
import { Briefcase, CalendarDays, CheckCircle2, Coins, EyeOff, HelpCircle, MapPin, MessageSquare, Newspaper, ShieldCheck, Target, ThumbsUp, UserRound, Users, Video, Wrench } from "lucide-react";
import { DateTile } from "@/components/home/RiaUpdateParts";
import { KIND_LABEL, ME_ID, type Post, type PostKind, REPORT_REASONS, type TopicId, fullEventDate, memberById, topicLabel } from "./data";
import { authorName, toggleIn, update, useCommunity } from "./store";

const initials = (name: string) => name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export function PersonMark({ post, authorId }: { post?: Post; authorId: string }) {
  const hidden = post?.anonymous || post?.official;
  const member = memberById(authorId);
  if (hidden || !member) {
    return (
      <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-secondary)] text-[var(--icon-tertiary)]">
        <UserRound size={16} strokeWidth={1.75} />
      </span>
    );
  }
  return <Avatar size="sm" initials={initials(member.name)} />;
}

/** A member's name opens their profile. Anonymous, official and your own names don't. */
export function MemberName({ authorId, name }: { authorId: string; name: string }) {
  const [open, setOpen] = useState(false);
  const { muted } = useCommunity();
  const member = memberById(authorId);
  if (!member || authorId === ME_ID || name.startsWith("Anonymous")) return <span className="font-semibold text-[var(--text-primary)]">{name}</span>;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="rounded-[var(--radius-sm)] font-semibold text-[var(--text-primary)] cursor-pointer hover:underline focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">
        {name}
      </button>
      <Modal open={open} onOpenChange={setOpen}>
        <ModalContent className="max-w-[440px]">
          <div className="px-5 pb-5 pt-5">
            <ModalTitle>{member.name}</ModalTitle>
            <ModalDescription className="mt-0.5">Sample member · {member.city}</ModalDescription>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">{member.experience}</p>
            <p className="mt-3 text-xs font-semibold text-[var(--text-tertiary)]">Can help with</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {member.helpsWith.map((t) => <Badge key={t} size="sm" color="gray">{topicLabel(t)}</Badge>)}
            </div>
            <div className="mt-4 border-t border-[var(--border-tertiary)] pt-3">
              <Button variant="secondary" size="sm" leadingIcon={<EyeOff size={14} strokeWidth={1.75} />} onClick={() => { update((s) => ({ muted: toggleIn(s.muted, member.id) })); setOpen(false); }}>
                {muted.includes(member.id) ? "Show their posts" : "Mute"}
              </Button>
              <p className="mt-2 text-xs text-[var(--text-tertiary)]">Muting hides their posts and replies from you. They aren’t told. You can undo it in the side panel.</p>
            </div>
          </div>
        </ModalContent>
      </Modal>
    </>
  );
}

export interface ReportTarget {
  postId: string;
  replyId?: string;
}

export function ReportDialog({ target, onClose }: { target: ReportTarget | null; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");

  function close() {
    setReason("");
    setNote("");
    onClose();
  }

  return (
    <Modal open={target !== null} onOpenChange={(o) => { if (!o) close(); }}>
      <ModalContent className="max-w-[480px]">
        <form
          className="space-y-4 px-5 py-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!target || !reason) return;
            update((s) => ({ reports: [...s.reports, { id: `rep-me-${Date.now().toString(36)}`, ...target, reason, note: note.trim(), at: "Today", status: "open" }] }));
            close();
          }}
        >
          <div className="pr-8">
            <ModalTitle>Report this {target?.replyId ? "reply" : "post"}</ModalTitle>
            <ModalDescription className="mt-0.5">It’s hidden for you straight away. In this prototype it goes to the preview moderator view, not to a real moderator.</ModalDescription>
          </div>
          <SelectField size="sm" label="Reason" required placeholder="Choose a reason" value={reason || null} onValueChange={(v: unknown) => setReason((v as string) ?? "")} className="w-full">
            {REPORT_REASONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
          </SelectField>
          <Textarea label="Anything else? (optional)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" type="button" onClick={close}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit" disabled={!reason}>Send report</Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}

export function PostBadges({ post }: { post: Post }) {
  return (
    <>
      {post.official && <Badge size="sm" color="brand">Fincaree update · sample</Badge>}
      {post.sponsored && <Badge size="sm" color="warning">Sponsored</Badge>}
      {post.solvedReplyId && <Badge size="sm" color="success" leadingIcon={<CheckCircle2 size={11} strokeWidth={2.5} />}>Solved</Badge>}
      {post.kind === "question" && !post.solvedReplyId && post.replies.length === 0 && <Badge size="sm" color="warning" leadingIcon="dot">Needs a reply</Badge>}
      {post.removed && <Badge size="sm" color="error">Removed by a moderator</Badge>}
    </>
  );
}

/* A colour and icon per topic, so each post has a recognisable cover. */
const COVER: Record<TopicId, { bg: string; ink: string; Icon: typeof ShieldCheck }> = {
  compliance: { bg: "bg-[var(--bg-status-warning-subtle)]", ink: "text-[var(--icon-status-warning)]", Icon: ShieldCheck },
  practice: { bg: "bg-[var(--bg-brand-subtle)]", ink: "text-[var(--icon-brand-primary)]", Icon: Briefcase },
  fees: { bg: "bg-[var(--bg-status-info-subtle)]", ink: "text-[var(--icon-status-info)]", Icon: Coins },
  clients: { bg: "bg-[var(--bg-status-success-subtle)]", ink: "text-[var(--icon-status-success)]", Icon: Users },
  growth: { bg: "bg-[var(--bg-status-warning-subtle)]", ink: "text-[var(--icon-status-warning)]", Icon: Target },
  tools: { bg: "bg-[var(--bg-secondary)]", ink: "text-[var(--icon-secondary)]", Icon: Wrench },
};

/** A post as a feed card: who, when, what, and what people did with it. */
export function PostRow({ post, onOpen, replies }: { post: Post; onOpen: (id: string) => void; replies: number }) {
  const cover = COVER[post.topic];
  const CoverIcon = cover.Icon;
  const isEvent = post.kind === "event" && post.eventDate;
  return (
    <li className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] shadow-[var(--shadow-sm)] transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-[var(--shadow-md)] motion-reduce:transform-none">
      {post.kind === "news" && (
        <div aria-hidden="true" className={cn("relative flex h-20 items-center overflow-hidden px-5", cover.bg)}>
          <CoverIcon size={110} strokeWidth={0.75} className={cn("absolute -bottom-7 right-4 opacity-20", cover.ink)} />
          <span className={cn("relative flex h-10 w-10 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--bg-primary)] shadow-[var(--shadow-sm)]", cover.ink)}>
            <CoverIcon size={18} strokeWidth={1.75} />
          </span>
          <span className="relative ml-3 text-xs font-semibold text-[var(--text-secondary)]">{topicLabel(post.topic)}</span>
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start gap-3">
          {isEvent ? <DateTile date={post.eventDate!} kind="events" /> : <PersonMark post={post} authorId={post.authorId} />}
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-tertiary)]">
              <span className="font-semibold text-[var(--text-primary)]">{authorName(post)}</span>
              <span>· {post.kind === "event" ? "Hosted" : post.kind === "question" ? "Asked" : "Shared"} {post.at}</span>
              {post.place && <span className="inline-flex items-center gap-1">· {post.place === "Online" ? <Video size={11} strokeWidth={1.75} aria-hidden="true" /> : <MapPin size={11} strokeWidth={1.75} aria-hidden="true" />}{post.place}</span>}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge size="sm" color="gray">{KIND_LABEL[post.kind]}</Badge>
              <PostBadges post={post} />
            </div>
          </div>
        </div>

        <h3 className="mt-3">
          <button type="button" onClick={() => onOpen(post.id)} className="rounded-[var(--radius-sm)] text-left text-lg font-semibold leading-snug text-[var(--text-primary)] cursor-pointer hover:text-[var(--text-brand-primary)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">
            {post.title}
          </button>
        </h3>
        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">{post.body}</p>
        {isEvent && post.eventOn && <p className="mt-2 text-xs font-semibold text-[var(--text-brand-primary)]">{fullEventDate(post)}</p>}

        <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-[var(--border-tertiary)] pt-2.5">
          <button type="button" onClick={() => onOpen(post.id)} aria-label={`${replies} replies, open ${post.title}`} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer hover:bg-[var(--bg-secondary)]">
            <MessageSquare size={14} strokeWidth={1.75} aria-hidden="true" />
            {replies} {replies === 1 ? "reply" : "replies"}
          </button>
          <button type="button" onClick={() => onOpen(post.id)} aria-label={`${post.helpful.length} found helpful, open ${post.title}`} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer hover:bg-[var(--bg-secondary)]">
            <ThumbsUp size={14} strokeWidth={1.75} aria-hidden="true" />
            {post.helpful.length} helpful
          </button>
          {post.kind === "question" && post.solvedReplyId && (
            <span className="ml-auto inline-flex items-center gap-1 px-2 text-xs font-semibold text-[var(--text-status-success)]"><CheckCircle2 size={13} strokeWidth={2.5} aria-hidden="true" />Solved</span>
          )}
          <Button variant="link-brand" size="sm" className={cn("text-xs", !(post.kind === "question" && post.solvedReplyId) && "ml-auto")} onClick={() => onOpen(post.id)}>
            {post.kind === "question" ? "Help or read replies" : post.kind === "event" ? "View event" : "Read and discuss"}
          </Button>
        </div>
      </div>
    </li>
  );
}

/** The post box at the top of the feed. */
export function Composer({ name, onStart }: { name: string; onStart: (kind: PostKind | null) => void }) {
  return (
    <div className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-4 shadow-[var(--shadow-sm)]">
      <div className="flex items-center gap-3">
        <Avatar size="sm" initials={name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()} />
        <button type="button" onClick={() => onStart(null)} className="flex-1 rounded-full bg-[var(--bg-secondary)] px-4 py-2.5 text-left text-sm text-[var(--text-tertiary)] cursor-pointer hover:bg-[var(--bg-tertiary,var(--bg-secondary))] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring-border-primary)]">
          Share something with advisers…
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--border-tertiary)] pt-3">
        {([["question", "Ask for help", HelpCircle], ["news", "Share news", Newspaper], ["event", "Add event", CalendarDays]] as const).map(([kind, label, Icon]) => (
          <button key={kind} type="button" onClick={() => onStart(kind)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer hover:bg-[var(--bg-secondary)]">
            <Icon size={14} strokeWidth={1.75} aria-hidden="true" className="text-[var(--icon-brand-primary)]" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ListCard({ title, note, action, empty, children, className }: { title: string; note?: string; action?: React.ReactNode; empty?: string; children?: React.ReactNode[]; className?: string }) {
  return (
    <section aria-label={title} className={cn("", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 px-1 pb-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
          {note && <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{note}</p>}
        </div>
        {action}
      </div>
      {children && children.length > 0 ? <ul className="flex flex-col gap-4">{children}</ul> : <p className="rounded-[var(--radius-xl)] border border-dashed border-[var(--border-secondary)] px-5 py-8 text-center text-sm text-[var(--text-tertiary)]">{empty ?? "Nothing here yet."}</p>}
    </section>
  );
}
