"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/fincaree/badge";
import { Button, buttonVariants } from "@/components/fincaree/button";
import { Chip } from "@/components/fincaree/chip";
import { Input } from "@/components/fincaree/input";
import { ShieldCheck } from "lucide-react";
import { TOPIC_LABEL, type ContentItem } from "@/components/client-suggestions/content-data";
import { audienceOf } from "@/components/client-suggestions/delivery-data";
import { getTypeVisual, typeLabel } from "@/components/client-suggestions/content-visual";
import { CHANNELS, type ChannelId, channelName, pauseReason, postText, profileComplete, publicBlock } from "./growth-data";
import { CampaignPicker } from "./CampaignPicker";
import { updateGrowth, useGrowth } from "./growth-store";

/** The reader's local date as YYYY-MM-DD. */
const today = () => new Date().toLocaleDateString("en-CA");

function Composer({ item, onDone, onNeedSetup }: { item: ContentItem; onDone: (message: string) => void; onNeedSetup: () => void }) {
  const { profile, channels, itemCampaign } = useGrowth();
  const [campaignId, setCampaignId] = useState(itemCampaign[item.id] ?? "none");
  const added = CHANNELS.filter((c) => channels[c.id]);
  const [picked, setPicked] = useState<ChannelId[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const setupNeeded = !profileComplete(profile) || added.length === 0;
  /* "Now" is read when the form opens and when the time changes, and checked again on submit. */
  const [now, setNow] = useState(() => Date.now());
  const at = new Date(`${date}T${time || "00:00"}`).getTime();
  const past = Boolean(date) && at <= now;
  const chosen = picked.filter((id) => channels[id]);
  const canSchedule = !setupNeeded && !publicBlock(item) && chosen.length > 0 && Boolean(date && time) && !past;

  function schedule(e: React.FormEvent) {
    e.preventDefault();
    if (!canSchedule) return;
    if (at <= Date.now()) {
      setNow(Date.now());
      return;
    }
    const stamp = Date.now().toString(36);
    updateGrowth((s) => ({ ...s, posts: [...s.posts, ...chosen.map((channelId) => ({ id: `${stamp}-${channelId}`, itemId: item.id, channelId, date, time, campaignId }))], itemCampaign: { ...s.itemCampaign, [item.id]: campaignId } }));
    onDone(`Added “${item.title}” to the schedule for ${chosen.map(channelName).join(", ")}. Nothing will actually be published in this prototype.`);
  }

  return (
    <form onSubmit={schedule} aria-label={`Schedule ${item.title}`} className="mt-3 space-y-4 border-t border-[var(--border-tertiary)] pt-4">
      <div>
        <p className="text-xs font-semibold text-[var(--text-tertiary)]">Post wording · locked to what was approved</p>
        <p className="mt-1.5 whitespace-pre-line rounded-[var(--radius-lg)] bg-[var(--bg-secondary)] px-4 py-3 text-sm text-[var(--text-primary)]">{postText(item, profile)}</p>
        <p className="mt-1.5 text-xs text-[var(--text-tertiary)]">To change the wording, edit it in Content Management and get it approved again. Check each platform’s length and file limits.</p>
      </div>

      {setupNeeded ? (
        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--text-status-warning)]">
          Add your registration details and at least one account first.
          <Button variant="link-brand" size="sm" type="button" onClick={onNeedSetup}>Go to Channels</Button>
        </p>
      ) : (
        <>
          <div role="group" aria-label="Where to post" className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-[var(--text-tertiary)]">Post to</span>
            {added.map((c) => (
              <Chip key={c.id} size="lg" selected={picked.includes(c.id)} onSelectChange={(on) => setPicked((p) => (on ? [...p, c.id] : p.filter((x) => x !== c.id)))}>{c.name}</Chip>
            ))}
          </div>
          <CampaignPicker value={campaignId} onChange={setCampaignId} />
          <div className="flex flex-wrap items-start gap-3">
            <Input size="sm" type="date" label="Date" min={today()} value={date} onChange={(e) => { setDate(e.target.value); setNow(Date.now()); }} error={past ? "Choose a time in the future" : undefined} />
            <Input size="sm" type="time" label="Time" value={time} onChange={(e) => { setTime(e.target.value); setNow(Date.now()); }} />
          </div>
        </>
      )}
      <Button variant="primary" size="sm" type="submit" disabled={!canSchedule}>Add to schedule</Button>
    </form>
  );
}

export function PublishPanel({ items, openId, onOpen, onNeedSetup }: { items: ContentItem[]; openId: string | null; onOpen: (id: string | null) => void; onNeedSetup: () => void }) {
  const { profile, channels, posts, campaigns } = useGrowth();
  const [message, setMessage] = useState("");
  const publicItems = items.filter((i) => audienceOf(i) === "public").sort((a, b) => Number(Boolean(publicBlock(a))) - Number(Boolean(publicBlock(b))));
  const upcoming = [...posts].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));

  return (
    <div className="space-y-5">
      <p role="status" className={message ? "rounded-[var(--radius-lg)] border border-[var(--border-brand-secondary)] bg-[var(--bg-brand-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)]" : "sr-only"}>{message}</p>

      <div className="grid grid-cols-12 items-start gap-4">
        <section aria-labelledby="growth-library" className="col-span-12 rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-tertiary)] px-5 py-4">
            <div>
              <h2 id="growth-library" className="text-base font-semibold text-[var(--text-primary)]">Public content</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">Checked and approved in Content Management.</p>
            </div>
            <Link href="/content-management" className={buttonVariants({ variant: "secondary", size: "sm" })}>
              <span className="fc-btn-content inline-flex items-center justify-center gap-[inherit]"><span className="fc-btn-label">Open Content Management</span></span>
            </Link>
          </div>
          <ul>
            {publicItems.map((item) => {
              const blocked = publicBlock(item);
              const visual = getTypeVisual(item);
              const open = openId === item.id && !blocked;
              return (
                <li key={item.id} className="border-b border-[var(--border-tertiary)] px-5 py-4 last:border-b-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <span aria-hidden="true" className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-lg)]", visual.bgColor, visual.iconColor)}>{visual.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</p>
                      <p className="text-xs text-[var(--text-tertiary)]">{typeLabel(item)} · {TOPIC_LABEL[item.topic]}</p>
                      {blocked ? (
                        <p className="mt-1 text-xs font-semibold text-[var(--text-status-warning)]">Can’t post: {blocked}</p>
                      ) : (
                        <p className="mt-1 flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                          <ShieldCheck size={12} strokeWidth={1.75} aria-hidden="true" className="text-[var(--icon-status-success)]" />
                          Approved{item.compliance.ref ? ` · ${item.compliance.ref}` : ""}
                        </p>
                      )}
                    </div>
                    {blocked ? (
                      <Link href={`/content-management?open=${item.id}`} aria-label={`Review ${item.title}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
                        <span className="fc-btn-content inline-flex items-center justify-center gap-[inherit]"><span className="fc-btn-label">Review</span></span>
                      </Link>
                    ) : (
                      <Button variant="secondary" size="sm" aria-expanded={open} aria-label={`${open ? "Close" : "Schedule"} ${item.title}`} onClick={() => { setMessage(""); onOpen(open ? null : item.id); }}>
                        {open ? "Close" : "Schedule"}
                      </Button>
                    )}
                  </div>
                  {open && <Composer item={item} onNeedSetup={onNeedSetup} onDone={(m) => { setMessage(m); onOpen(null); }} />}
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="growth-schedule" className="col-span-12 rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] lg:col-span-5">
          <div className="border-b border-[var(--border-tertiary)] px-5 py-4">
            <h2 id="growth-schedule" className="text-base font-semibold text-[var(--text-primary)]">Schedule</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">A post pauses if its content loses approval. Nothing is published in this prototype.</p>
          </div>
          {upcoming.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-[var(--text-tertiary)]">Nothing scheduled yet.</p>
          ) : (
            <ul>
              {upcoming.map((post) => {
                const item = items.find((i) => i.id === post.itemId);
                const paused = pauseReason(post, items, channels, profile);
                return (
                  <li key={post.id} className="flex items-start gap-3 border-b border-[var(--border-tertiary)] px-5 py-3.5 last:border-b-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{item?.title ?? "Removed content"}</p>
                      <p className="text-xs text-[var(--text-tertiary)]">
                        {channelName(post.channelId)} · {new Date(`${post.date}T${post.time}`).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}{campaigns.find((c) => c.id === post.campaignId) ? ` · ${campaigns.find((c) => c.id === post.campaignId)?.name}` : ""}
                      </p>
                      {paused && <p className="mt-1 text-xs font-semibold text-[var(--text-status-warning)]">Paused: {paused}</p>}
                    </div>
                    <Badge size="sm" color={paused ? "warning" : "gray"} leadingIcon="dot">{paused ? "Paused" : "Planned"}</Badge>
                    <Button variant="link-grey" size="sm" className="text-xs" aria-label={`Remove ${item?.title ?? "post"} from ${channelName(post.channelId)}`} onClick={() => updateGrowth((s) => ({ ...s, posts: s.posts.filter((p) => p.id !== post.id) }))}>
                      Remove
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
