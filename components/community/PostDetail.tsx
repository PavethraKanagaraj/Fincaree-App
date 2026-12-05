"use client";

/* One post with its replies. The asker can mark a reply as the one that solved it. */

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/fincaree/badge";
import { Button } from "@/components/fincaree/button";
import { Textarea } from "@/components/fincaree/textarea";
import { ArrowLeft, Bell, BellRing, Bookmark, BookmarkCheck, Check, CheckCircle2, ExternalLink, Flag, Star, ThumbsUp, Trash2 } from "lucide-react";
import { DateTile } from "@/components/home/RiaUpdateParts";
import { KIND_LABEL, ME_ID, type Post, type Reply, fullEventDate, isWebLink, memberById, postingBlock, postingWarning, topicLabel } from "./data";
import { MemberName, PersonMark, PostBadges, ReportDialog, type ReportTarget } from "./parts";
import { type CommunityState, authorName, toggleIn, update, updatePost, visibleReplies } from "./store";

export function PostDetail({ post, state, onBack }: { post: Post; state: CommunityState; onBack: () => void }) {
  const [text, setText] = useState("");
  const [report, setReport] = useState<ReportTarget | null>(null);
  const [appeal, setAppeal] = useState("");
  const mine = post.authorId === ME_ID;
  const blocked = postingBlock(text);
  const warning = postingWarning(text);
  /* The reply that solved it comes first. */
  const replies = [...visibleReplies(state, post)].sort((a, b) => Number(b.id === post.solvedReplyId) - Number(a.id === post.solvedReplyId));
  const saved = state.saved.includes(post.id);
  const followed = state.followed.includes(post.id);
  const interested = state.interested.includes(post.id);
  const replyName = (r: Reply) => (r.authorId === ME_ID ? (post.anonymous && mine ? "You, anonymously (asker)" : "You") : (memberById(r.authorId)?.name ?? "Former member"));

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || blocked) return;
    updatePost(post.id, (p) => ({ ...p, replies: [...p.replies, { id: `me-r-${Date.now().toString(36)}`, authorId: ME_ID, at: "Today", body: text.trim(), helpful: [] }] }));
    setText("");
  }

  return (
    <div className="space-y-4">
      <Button variant="tertiary" size="sm" leadingIcon={<ArrowLeft size={14} strokeWidth={2} />} onClick={onBack}>Back</Button>

      <article className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge size="sm" color="gray">{KIND_LABEL[post.kind]} · {topicLabel(post.topic)}</Badge>
          <PostBadges post={post} />
        </div>
        <div className="mt-3 flex items-start gap-3">
          {post.kind === "event" && post.eventDate && <DateTile date={post.eventDate} kind="events" />}
          <h2 className="text-xl font-semibold leading-snug text-[var(--text-primary)]">{post.title}</h2>
        </div>
        <p className="mt-3 flex items-center gap-2 text-xs text-[var(--text-tertiary)]">
          <PersonMark post={post} authorId={post.authorId} />
          <span>{post.kind === "event" ? "Hosted by " : ""}{post.official || post.anonymous ? <span className="font-semibold text-[var(--text-primary)]">{authorName(post)}</span> : <MemberName authorId={post.authorId} name={authorName(post)} />} · {post.at}{post.kind === "event" ? ` · Takes place ${fullEventDate(post)}` : ""}{post.place ? ` · ${post.place}` : ""}</span>
        </p>
        {post.kind === "news" && <p className="mt-4 text-xs font-semibold text-[var(--text-tertiary)]">Why it matters</p>}
        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--text-secondary)]">{post.body}</p>
        {post.kind === "news" && (
          post.link && isWebLink(post.link) ? (
            <a href={post.link} target="_blank" rel="noopener noreferrer nofollow" className="mt-3 inline-flex max-w-full items-center gap-1.5 text-sm font-semibold text-[var(--text-brand-primary)] underline underline-offset-2">
              <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
              <span className="truncate">Open source: {post.link}</span>
            </a>
          ) : <p className="mt-3 text-xs text-[var(--text-tertiary)]">Sample item: there is no source link.</p>
        )}

        {post.removed ? (
          <div className="mt-4 rounded-[var(--radius-lg)] bg-[var(--bg-status-error-subtle)] px-4 py-3">
            <p className="text-sm font-semibold text-[var(--text-status-error)]">A moderator removed this. Only you can see it.</p>
            <p className="mt-1 text-sm text-[var(--text-primary)]">Reason: {post.removed.reason}</p>
            {post.removed.final ? <p className="mt-2 text-sm text-[var(--text-secondary)]">Your appeal was reviewed. The post stays removed.</p> : post.removed.appeal ? <p className="mt-2 text-sm text-[var(--text-secondary)]">Your appeal is waiting for review: {post.removed.appeal}</p> : (
              <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); if (appeal.trim()) updatePost(post.id, (p) => ({ ...p, removed: { ...p.removed!, appeal: appeal.trim() } })); }}>
                <Textarea label="Appeal this decision" rows={2} value={appeal} onChange={(e) => setAppeal(e.target.value)} />
                <Button variant="secondary" size="sm" type="submit" disabled={!appeal.trim()}>Send appeal</Button>
              </form>
            )}
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border-tertiary)] pt-3">
            {post.kind === "event" && (
              <Button variant={interested ? "secondary" : "primary"} size="sm" aria-pressed={interested} leadingIcon={interested ? <Check size={14} strokeWidth={2.5} /> : <Star size={14} strokeWidth={1.75} />} onClick={() => update((s) => ({ interested: toggleIn(s.interested, post.id) }))}>
                {interested ? "Interested" : "I’m interested"}
              </Button>
            )}
            {!mine && !post.official && (
              <Button variant="secondary" size="sm" aria-pressed={post.helpful.includes(ME_ID)} leadingIcon={<ThumbsUp size={14} strokeWidth={1.75} />} onClick={() => updatePost(post.id, (p) => ({ ...p, helpful: toggleIn(p.helpful, ME_ID) }))}>
                Helpful{post.helpful.length ? ` · ${post.helpful.length}` : ""}
              </Button>
            )}
            <Button variant="tertiary" size="sm" aria-pressed={followed} leadingIcon={followed ? <BellRing size={14} strokeWidth={1.75} /> : <Bell size={14} strokeWidth={1.75} />} onClick={() => update((s) => ({ followed: toggleIn(s.followed, post.id) }))}>{followed ? "Following" : "Follow"}</Button>
            <Button variant="tertiary" size="sm" aria-pressed={saved} leadingIcon={saved ? <BookmarkCheck size={14} strokeWidth={1.75} /> : <Bookmark size={14} strokeWidth={1.75} />} onClick={() => update((s) => ({ saved: toggleIn(s.saved, post.id) }))}>{saved ? "Saved" : "Save"}</Button>
            {mine ? (
              <Button variant="tertiary" size="sm" className="ml-auto" leadingIcon={<Trash2 size={14} strokeWidth={1.75} />} onClick={() => { update((s) => ({ posts: s.posts.filter((p) => p.id !== post.id) })); onBack(); }}>Delete my post</Button>
            ) : (
              <Button variant="tertiary" size="sm" className="ml-auto" leadingIcon={<Flag size={14} strokeWidth={1.75} />} onClick={() => setReport({ postId: post.id })}>Report</Button>
            )}
          </div>
        )}
      </article>

      {!post.removed && (
        <section aria-label="Replies" className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)]">
          <h3 className="border-b border-[var(--border-tertiary)] px-5 py-3.5 text-base font-semibold text-[var(--text-primary)]">{replies.length} repl{replies.length === 1 ? "y" : "ies"}</h3>
          {replies.length === 0 && <p className="px-5 py-6 text-center text-sm text-[var(--text-tertiary)]">No replies yet.{post.kind === "question" && !mine ? " Can you help?" : ""}</p>}
          <ul>
            {replies.map((r) => {
              const solved = r.id === post.solvedReplyId;
              return (
                <li key={r.id} className={cn("flex items-start gap-3 border-b border-[var(--border-tertiary)] px-5 py-4", solved && "bg-[var(--bg-status-success-subtle)]")}>
                  <PersonMark authorId={r.authorId} />
                  <div className="min-w-0 flex-1">
                    {solved && <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-status-success)]"><CheckCircle2 size={13} strokeWidth={2.5} aria-hidden="true" />The asker says this solved it</p>}
                    <p className="text-xs text-[var(--text-tertiary)]"><MemberName authorId={r.authorId} name={replyName(r)} /> · {r.at}</p>
                    {r.removed ? <p className="mt-1 text-sm italic text-[var(--text-tertiary)]">Removed by a moderator.</p> : <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[var(--text-primary)]">{r.body}</p>}
                    {!r.removed && (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {r.authorId !== ME_ID && (
                          <Button variant="tertiary" size="sm" aria-pressed={r.helpful.includes(ME_ID)} leadingIcon={<ThumbsUp size={13} strokeWidth={1.75} />} aria-label={`Helpful: reply from ${replyName(r)}`} onClick={() => updatePost(post.id, (p) => ({ ...p, replies: p.replies.map((x) => (x.id === r.id ? { ...x, helpful: toggleIn(x.helpful, ME_ID) } : x)) }))}>
                            Helpful{r.helpful.length ? ` · ${r.helpful.length}` : ""}
                          </Button>
                        )}
                        {r.authorId === ME_ID && r.helpful.length > 0 && <span className="text-xs text-[var(--text-tertiary)]">{r.helpful.length} found this helpful</span>}
                        {post.kind === "question" && mine && r.authorId !== ME_ID && (
                          <Button variant="link-brand" size="sm" className="text-xs" onClick={() => updatePost(post.id, (p) => ({ ...p, solvedReplyId: solved ? undefined : r.id }))}>{solved ? "Unmark as solved" : "This solved it"}</Button>
                        )}
                        {r.authorId === ME_ID ? (
                          <Button variant="tertiary" size="sm" leadingIcon={<Trash2 size={13} strokeWidth={1.75} />} aria-label="Delete my reply" onClick={() => updatePost(post.id, (p) => ({ ...p, replies: p.replies.filter((x) => x.id !== r.id), solvedReplyId: p.solvedReplyId === r.id ? undefined : p.solvedReplyId }))}>Delete</Button>
                        ) : (
                          <Button variant="tertiary" size="sm" leadingIcon={<Flag size={13} strokeWidth={1.75} />} aria-label={`Report reply from ${replyName(r)}`} onClick={() => setReport({ postId: post.id, replyId: r.id })}>Report</Button>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <form onSubmit={send} className="space-y-2 px-5 py-4">
            <Textarea label="Your reply" rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p role="status" className={cn("min-w-0 flex-1 text-xs", blocked ? "font-semibold text-[var(--text-status-error)]" : warning ? "font-semibold text-[var(--text-status-warning)]" : "text-[var(--text-tertiary)]")}>
                {blocked ?? warning ?? (post.anonymous && mine ? "Your replies here stay anonymous to members." : "Replies show your name. Don’t include client details.")}
              </p>
              <Button variant="primary" size="sm" type="submit" disabled={!text.trim() || Boolean(blocked)}>{warning && !blocked ? "I’ve checked it · Reply" : "Reply"}</Button>
            </div>
          </form>
        </section>
      )}

      <ReportDialog target={report} onClose={() => { const wasPost = report && !report.replyId && state.reports.some((x) => x.postId === post.id && !x.replyId && x.id.startsWith("rep-me")); setReport(null); if (wasPost) onBack(); }} />
    </div>
  );
}
