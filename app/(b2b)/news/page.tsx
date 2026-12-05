"use client";

/* ============================================================
   News & Community — /news
   Kept simple: upcoming events on top, then one group chat that every
   adviser in the community shares, laid out like WhatsApp: a chat list with
   unread counts and @ for mentions, and the open conversation beside it.
   The advisor is taken to have joined already.
   Prototype: members and messages are samples (chat-store.ts).
   ============================================================ */

import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageFrame, PageGrid } from "@/components/layout/PageFrame";
import { Badge } from "@/components/fincaree/badge";
import { Button } from "@/components/fincaree/button";
import { CheckCircle2, Clock, MapPin, Video } from "lucide-react";
import { COMMUNITY_EVENTS } from "@/components/community/events";
import { DateTile } from "@/components/home/RiaUpdateParts";
import { WhatsAppChat } from "@/components/community/GroupChat";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTrigger } from "@/components/fincaree/tabs";
import { RIA_NEWS } from "@/components/home/home-data";
import { toggleRegistered, useChat } from "@/components/community/chat-store";

export default function NewsPage() {
  const state = useChat();
  const [tab, setTab] = useState<"events" | "news">("events");

  return (
    <AppShell>
      <PageFrame width="full" title="News & Community" description="Chat with other advisors and see what is coming up">
        <PageGrid className="items-start">
          <div className="col-span-12 min-w-0 xl:col-span-9">
            <WhatsAppChat state={state} />
          </div>
            <aside aria-label="Upcoming events" className="col-span-12 flex flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] xl:col-span-3 xl:h-[max(760px,calc(100vh-11rem))]">
              <Tabs value={tab} onValueChange={(v) => setTab(v as "events" | "news")} variant="line" className="flex min-h-0 flex-1 flex-col !gap-0">
              <TabsList aria-label="Upcoming events and news" className="w-full shrink-0 gap-2 border-b border-[var(--border-tertiary)] px-5 pt-3">
                <TabsTrigger value="events" count={COMMUNITY_EVENTS.length}>Upcoming events</TabsTrigger>
                <TabsTrigger value="news" count={RIA_NEWS.length}>News</TabsTrigger>
                <TabsIndicator />
              </TabsList>
              <TabsPanel value="events" className="flex min-h-0 flex-1 flex-col">
              <ul className="grid min-h-0 flex-1 grid-cols-1 content-start gap-3 overflow-y-auto p-3 md:grid-cols-3 xl:grid-cols-1">
                {COMMUNITY_EVENTS.map((e) => {
                  const online = e.online;
                  const going = state.registered.includes(e.id);
                  return (
                    <li key={e.id} className="flex flex-col gap-2.5 rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-4">
                      <div className="flex items-start gap-3">
                        <DateTile date={e.date} kind="events" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--text-primary)]">{e.title}</p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-tertiary)]">
                            {online ? "Online" : `In person · ${e.place}`}
                            {e.startsInMin !== undefined && <Badge size="sm" color="warning" leadingIcon="dot">Starts in {e.startsInMin} min</Badge>}
                          </p>
                        </div>
                      </div>
                      <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                        <li className="flex items-start gap-2"><Clock size={14} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--icon-tertiary)]" />{e.time}</li>
                        <li className="flex items-start gap-2">
                          {online ? <Video size={14} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--icon-tertiary)]" /> : <MapPin size={14} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--icon-tertiary)]" />}
                          {online ? (going ? "Join from here when it starts" : "Joining link is sent after you register") : e.address}
                        </li>
                      </ul>
                      {going ? (
                        <div className="mt-auto space-y-2">
                        <div className="flex items-start gap-2.5 rounded-[var(--radius-lg)] bg-[var(--bg-status-success-subtle)] px-3 py-2.5">
                          <CheckCircle2 size={18} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--icon-status-success)]" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[var(--text-status-success)]">You are registered</p>
                            <p className="text-xs text-[var(--text-secondary)]">{online ? "Joining link sent to your email" : "Your seat is held. See you there."}</p>
                          </div>
                          <Button variant="link-brand" size="sm" className="shrink-0 text-xs" onClick={() => toggleRegistered(e.id)}>Cancel</Button>
                        </div>
                        {e.startsInMin !== undefined && <Button variant="primary" size="sm" className="w-full" leadingIcon={<Video size={14} strokeWidth={2} />}>Join now</Button>}
                        </div>
                      ) : (
                        <Button variant="secondary" size="sm" className="mt-auto w-full" onClick={() => toggleRegistered(e.id)}>{online ? "Register to join" : "Register to attend"}</Button>
                      )}
                    </li>
                  );
                })}
              </ul>
              </TabsPanel>
              <TabsPanel value="news" className="flex min-h-0 flex-1 flex-col">
                <ul className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
                  {RIA_NEWS.map((n) => (
                    <li key={n.id} className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <Badge size="sm" color="brand">{n.tag}</Badge>
                        <span className="text-xs text-[var(--text-tertiary)]">{n.date}</span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">{n.title}</p>
                      <p className="mt-1 text-sm text-[var(--text-secondary)]">{n.summary}</p>
                    </li>
                  ))}
                </ul>
              </TabsPanel>
              </Tabs>
        </aside>
        </PageGrid>

      </PageFrame>
    </AppShell>
  );
}
