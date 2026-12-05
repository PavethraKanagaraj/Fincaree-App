"use client";

/* ============================================================
   Growth — /growth
   Where an RIA builds a public presence:
     Channels   registration details and social accounts
     Publish    schedule public content approved in Content Management
     Insights   how posts did, and which brought discovery calls
     Ideas      what to post next
   Finny sits in the corner to answer questions about them.
   Content is made and approved in Content Management; this page
   only distributes it. See growth-data.ts for what is simulated.
   ============================================================ */

import { useState } from "react";
import { cn } from "@/lib/utils";
import { AppShell } from "@/components/layout/AppShell";
import { PageFrame } from "@/components/layout/PageFrame";
import { Button } from "@/components/fincaree/button";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTrigger } from "@/components/fincaree/tabs";
import { Check } from "lucide-react";
import { useContentItems } from "@/components/client-suggestions/content-store";
import { audienceOf } from "@/components/client-suggestions/delivery-data";
import { ChannelsPanel } from "@/components/growth/ChannelsPanel";
import { CampaignsPanel } from "@/components/growth/CampaignsPanel";
import { PublishPanel } from "@/components/growth/PublishPanel";
import { InsightsPanel } from "@/components/growth/InsightsPanel";
import { IdeasPanel } from "@/components/growth/IdeasPanel";
import { FinnyChat } from "@/components/growth/FinnyChat";
import { type GrowthTab } from "@/components/growth/finny-replies";
import { pauseReason, profileComplete, publicBlock } from "@/components/growth/growth-data";
import { useGrowth } from "@/components/growth/growth-store";

export default function GrowthPage() {
  const [items] = useContentItems();
  const { profile, channels, posts } = useGrowth();
  /* A returning advisor lands on results; someone still setting up lands on their accounts. */
  const setupDone = profileComplete(profile) && Object.keys(channels).length > 0;
  const [tab, setTab] = useState<GrowthTab>(setupDone ? "insights" : "channels");
  /* The item whose scheduling form is open, so Ideas can jump straight to it. */
  const [openId, setOpenId] = useState<string | null>(null);

  const steps: { label: string; done: boolean; tab: GrowthTab }[] = [
    { label: "Add registration details", done: profileComplete(profile), tab: "channels" },
    { label: "Add a social account", done: Object.keys(channels).length > 0, tab: "channels" },
    { label: "Have approved public content", done: items.some((i) => audienceOf(i) === "public" && !publicBlock(i)), tab: "publish" },
    { label: "Schedule your first post", done: posts.some((p) => !pauseReason(p, items, channels, profile)), tab: "publish" },
  ];
  const done = steps.filter((s) => s.done).length;
  const publish = (id: string) => {
    setOpenId(id);
    setTab("publish");
  };

  return (
    <AppShell>
      <PageFrame width="full" title="Growth" description="Build your public presence, share approved content and see what brings in discovery calls">
        {!setupDone && (
          <section aria-label="Setup checklist" className="rounded-[var(--radius-xl)] border border-[var(--border-brand-secondary)] bg-[var(--bg-brand-subtle)] px-5 py-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Set up your digital presence · {done} of {steps.length} done</h2>
            <ol className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {steps.map((s, i) => (
                <li key={s.label} className="flex items-center gap-2">
                  <span aria-hidden="true" className={cn("flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold", s.done ? "bg-[var(--bg-brand-primary)] text-white" : "border border-[var(--border-brand-secondary)] bg-[var(--bg-primary)] text-[var(--text-brand-primary)]")}>
                    {s.done ? <Check size={12} strokeWidth={3} /> : i + 1}
                  </span>
                  <Button variant="link-grey" size="sm" className={cn("text-sm", s.done && "line-through")} onClick={() => setTab(s.tab)} aria-label={`${s.label}${s.done ? ", done" : ""}`}>
                    {s.label}
                  </Button>
                </li>
              ))}
            </ol>
          </section>
        )}

        <Tabs value={tab} onValueChange={(v) => setTab(v as GrowthTab)} variant="line">
          <TabsList aria-label="Growth sections" className="w-full border-b border-[var(--border-tertiary)]">
            <TabsTrigger value="insights">Performance Analytics</TabsTrigger>
            <TabsTrigger value="ideas">Finny Suggestions</TabsTrigger>
            <TabsTrigger value="publish" count={posts.length || undefined}>Publishing Calendar</TabsTrigger>
            <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
            <TabsTrigger value="channels">Social Channels</TabsTrigger>
            <TabsIndicator />
          </TabsList>
          <TabsPanel value="campaigns"><CampaignsPanel items={items} onSchedule={publish} /></TabsPanel>
          <TabsPanel value="channels"><ChannelsPanel /></TabsPanel>
          <TabsPanel value="publish"><PublishPanel items={items} openId={openId} onOpen={setOpenId} onNeedSetup={() => setTab("channels")} /></TabsPanel>
          <TabsPanel value="insights"><InsightsPanel items={items} onSuggest={() => setTab("ideas")} /></TabsPanel>
          <TabsPanel value="ideas">
            <IdeasPanel items={items} onPublish={publish} />
          </TabsPanel>
        </Tabs>

        {/* Room below the content, so the Finny button never covers it. */}
        <div className="h-12" aria-hidden="true" />
        <FinnyChat items={items} onTab={setTab} onPublish={publish} />
      </PageFrame>
    </AppShell>
  );
}
