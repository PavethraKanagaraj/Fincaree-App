"use client";

/* Member entry: who can join, why not (if not), and the rules to accept. */

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/fincaree/button";
import { Checkbox } from "@/components/fincaree/checkbox";
import { Check, Lock, MessagesSquare, Newspaper, CalendarDays, ShieldCheck, X } from "lucide-react";
import { RULES } from "./data";
import { type CommunityState, eligible, update } from "./store";
import { PreviewControls } from "./Sidebar";

export function Gate({ state }: { state: CommunityState }) {
  const [accepted, setAccepted] = useState(false);
  const ok = eligible(state);
  const checks = [
    {
      label: "Listed on Fincaree for consumers",
      met: state.listing === "active",
      fix: state.listing === "paused" ? "Your listing is paused. Resume it to get back in." : "You don’t have a listing yet. Create and publish one to join.",
    },
    { label: "SEBI registration verified", met: state.verified, fix: "Your verification has lapsed or isn’t complete. Update your registration details and ask for verification." },
  ];

  return (
    <div className="grid grid-cols-12 gap-4">
      <section aria-labelledby="gate-title" className="col-span-12 rounded-[var(--radius-xl)] border border-[var(--border-brand-secondary)] bg-[linear-gradient(135deg,var(--bg-brand-subtle),var(--bg-primary)_70%)] p-6 lg:col-span-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-[var(--text-brand-primary)]">
          <ShieldCheck size={16} strokeWidth={1.75} aria-hidden="true" />
          For verified, listed advisers only
        </p>
        <h2 id="gate-title" className="mt-3 text-2xl font-semibold leading-tight text-[var(--text-primary)]">Get help from advisers who face the same problems</h2>
        <ul className="mt-5 space-y-3">
          {[
            { icon: <MessagesSquare size={16} strokeWidth={1.75} />, text: "Ask about your practice and help others" },
            { icon: <Newspaper size={16} strokeWidth={1.75} />, text: "Share useful news, and say why it matters" },
            { icon: <CalendarDays size={16} strokeWidth={1.75} />, text: "Find and host meetups and webinars" },
            { icon: <Lock size={16} strokeWidth={1.75} />, text: "Consumers on Fincaree can’t see anything here" },
          ].map((b) => (
            <li key={b.text} className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--bg-primary)] text-[var(--icon-brand-primary)]">{b.icon}</span>
              {b.text}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Join the community" className="col-span-12 rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-6 lg:col-span-7">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">Your eligibility</h3>
        <p className="mt-1 text-xs text-[var(--text-tertiary)]">Prototype: these results are simulated. Your listing and registration aren’t really checked.</p>
        <ul className="mt-3 space-y-2">
          {checks.map((c) => (
            <li key={c.label} className="flex items-start gap-3">
              <span aria-hidden="true" className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full", c.met ? "bg-[var(--bg-status-success-subtle)] text-[var(--icon-status-success)]" : "bg-[var(--bg-status-error-subtle)] text-[var(--icon-status-error)]")}>
                {c.met ? <Check size={12} strokeWidth={3} /> : <X size={12} strokeWidth={3} />}
              </span>
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{c.label}<span className="sr-only">: {c.met ? "met" : "not met"}</span></p>
                {!c.met && <p className="text-sm text-[var(--text-status-error)]">{c.fix}</p>}
              </div>
            </li>
          ))}
        </ul>

        <h3 className="mt-6 text-base font-semibold text-[var(--text-primary)]">Community rules</h3>
        <ol className="mt-2 divide-y divide-[var(--border-tertiary)] border-y border-[var(--border-tertiary)]">
          {RULES.map((r) => (
            <li key={r.title} className="py-2 text-sm text-[var(--text-secondary)]"><span className="font-semibold text-[var(--text-primary)]">{r.title}.</span> {r.text}</li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Members see your name and profile. If you ask anonymously, members don’t see your name, but authorised moderators can. Moderators can read and remove posts.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Checkbox size="sm" checked={accepted} disabled={!ok} onChange={() => setAccepted((v) => !v)}>
            I’ve read and accept the community rules
          </Checkbox>
          <Button variant="primary" size="md" disabled={!ok || !accepted} onClick={() => update(() => ({ joined: true }))}>Join the community</Button>
        </div>
      </section>

      <div className="col-span-12"><PreviewControls state={state} /></div>
    </div>
  );
}
