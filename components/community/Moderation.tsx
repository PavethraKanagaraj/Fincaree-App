"use client";

/* The moderator view (a preview in the prototype): reports oldest first, then appeals.
   Every removal needs a reason, which the author sees. Moderators can see who
   wrote an anonymous post, and the view says so. */

import { useState } from "react";
import { Badge } from "@/components/fincaree/badge";
import { Button } from "@/components/fincaree/button";
import { Input } from "@/components/fincaree/input";
import { ArrowLeft } from "lucide-react";
import { RESPONSE_TARGET, type Report, memberById } from "./data";
import { type CommunityState, update, updatePost } from "./store";

function decide(report: Report, remove: boolean, reason: string) {
  update((s) => ({
    reports: s.reports.map((r) => (r.id === report.id ? { ...r, status: remove ? "removed" : "kept", decision: reason } : r)),
    posts: s.posts.map((p) => {
      if (p.id !== report.postId || !remove) return p;
      return report.replyId
        ? { ...p, replies: p.replies.map((x) => (x.id === report.replyId ? { ...x, removed: true } : x)), solvedReplyId: p.solvedReplyId === report.replyId ? undefined : p.solvedReplyId }
        : { ...p, removed: { reason } };
    }),
  }));
}

function ReportItem({ report, state }: { report: Report; state: CommunityState }) {
  const [reason, setReason] = useState("");
  const post = state.posts.find((p) => p.id === report.postId);
  const reply = post?.replies.find((r) => r.id === report.replyId);
  const target = report.replyId ? reply : post;
  const author = target ? (memberById(target.authorId)?.name ?? "Fincaree") : "";

  return (
    <li className="border-b border-[var(--border-tertiary)] px-5 py-4 last:border-b-0">
      <div className="flex flex-wrap items-center gap-2">
        <Badge size="sm" color="warning" leadingIcon="dot">{report.reason}</Badge>
        <span className="text-xs text-[var(--text-tertiary)]">Reported {report.at} · {report.replyId ? "Reply" : "Post"}</span>
      </div>
      {!target ? <p className="mt-2 text-sm text-[var(--text-tertiary)]">The author has deleted it.</p> : (
        <blockquote className="mt-2 border-l-2 border-[var(--border-secondary)] pl-3 text-sm text-[var(--text-primary)]">
          {!report.replyId && post && <p className="font-semibold">{post.title}</p>}
          <p>{report.replyId ? reply!.body : post!.body}</p>
          <p className="mt-1 text-xs text-[var(--text-tertiary)]">Written by {author}{!report.replyId && post?.anonymous ? " · posted anonymously, shown to moderators only" : ""}</p>
        </blockquote>
      )}
      {report.note && <p className="mt-2 text-sm text-[var(--text-secondary)]">Reporter’s note: {report.note}</p>}
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <div className="min-w-[260px] flex-1">
          <Input size="sm" label="Reason for your decision" required value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
        <Button variant="secondary" size="sm" disabled={!reason.trim()} onClick={() => decide(report, false, reason.trim())}>Keep it</Button>
        <Button variant="primary" size="sm" disabled={!reason.trim() || !target} onClick={() => decide(report, true, reason.trim())}>Remove it</Button>
      </div>
    </li>
  );
}

export function Moderation({ state, onBack }: { state: CommunityState; onBack: () => void }) {
  const open = state.reports.filter((r) => r.status === "open");
  const closed = state.reports.filter((r) => r.status !== "open");
  const appeals = state.posts.filter((p) => p.removed?.appeal);
  const card = "rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)]";
  const head = "border-b border-[var(--border-tertiary)] px-5 py-3.5 text-base font-semibold text-[var(--text-primary)]";
  const empty = "px-5 py-6 text-center text-sm text-[var(--text-tertiary)]";

  return (
    <div className="space-y-4">
      <Button variant="tertiary" size="sm" leadingIcon={<ArrowLeft size={14} strokeWidth={2} />} onClick={onBack}>Back to community</Button>
      <p className="rounded-[var(--radius-lg)] bg-[var(--bg-status-warning-subtle)] px-4 py-3 text-sm font-medium text-[var(--text-status-warning)]">
        Moderator preview. There are no real roles or permissions in this prototype. A real version must limit this view to authorised people and record what they open and decide.
      </p>
      <dl className="grid grid-cols-3 divide-x divide-[var(--border-tertiary)] rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)]">
        {[{ k: "Open reports", v: open.length }, { k: "Appeals waiting", v: appeals.length }, { k: "Decided", v: closed.length }].map((x) => (
          <div key={x.k} className="px-5 py-4"><dt className="text-sm text-[var(--text-secondary)]">{x.k}</dt><dd className="mt-1 text-2xl font-bold tabular-nums text-[var(--text-primary)]">{x.v}</dd></div>
        ))}
      </dl>

      <section aria-label="Open reports" className={card}>
        <h2 className={head}>Open reports <span className="ml-2 text-xs font-normal text-[var(--text-tertiary)]">Oldest first · {RESPONSE_TARGET}</span></h2>
        {open.length === 0 ? <p className={empty}>No open reports.</p> : <ul>{open.map((r) => <ReportItem key={r.id} report={r} state={state} />)}</ul>}
      </section>

      <section aria-label="Appeals" className={card}>
        <h2 className={head}>Appeals</h2>
        {appeals.length === 0 ? <p className={empty}>No appeals waiting.</p> : (
          <ul>
            {appeals.map((p) => (
              <li key={p.id} className="flex flex-wrap items-start gap-3 border-b border-[var(--border-tertiary)] px-5 py-4 last:border-b-0">
                <div className="min-w-[260px] flex-1">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{p.title}</p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">Removed because: {p.removed!.reason}</p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">Appeal: {p.removed!.appeal}</p>
                  <p className="mt-1 text-xs text-[var(--text-tertiary)]">A different moderator from the first decision should review this.</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => updatePost(p.id, (x) => ({ ...x, removed: { reason: `${x.removed!.reason} (kept after appeal)`, final: true } }))}>Keep removed</Button>
                <Button variant="primary" size="sm" onClick={() => updatePost(p.id, (x) => ({ ...x, removed: undefined }))}>Restore</Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {closed.length > 0 && (
        <section aria-label="Decisions" className={card}>
          <h2 className={head}>Decisions</h2>
          <ul>{closed.map((r) => <li key={r.id} className="border-b border-[var(--border-tertiary)] px-5 py-3 text-sm text-[var(--text-secondary)] last:border-b-0"><span className="font-semibold text-[var(--text-primary)]">{r.status === "removed" ? "Removed" : "Kept"}</span> · {r.reason} · {r.decision}</li>)}</ul>
        </section>
      )}
    </div>
  );
}
