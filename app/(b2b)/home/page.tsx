import { Reveal } from "@/components/ui/reveal";
import { AppShell } from "@/components/layout/AppShell";
import { PageFrame, PageGrid } from "@/components/layout/PageFrame";
import { PipelineSummaryCards } from "@/components/home/PipelineSummaryCards";
import { TodaysMeetingsList } from "@/components/home/TodaysMeetingsList";
import { TodaysWorkPlanPreview } from "@/components/home/TodaysWorkPlanPreview";
import { ClientEngagementHealth } from "@/components/home/ClientEngagementHealth";
import { ClientQueriesPanel } from "@/components/home/ClientQueriesPanel";
import { UpcomingWorkshops } from "@/components/home/UpcomingWorkshops";
import { PracticePerformance } from "@/components/home/PracticePerformance";
import { HOME_TODAY_LABEL } from "@/components/home/home-data";

/* ============================================================
   Home — /home
   The advisor's "where do I start today" cockpit, not a 4th
   pipeline: a summary card per pipeline to jump in — plus a 4th
   Finny card carrying the top cross-pipeline signal — today's
   schedule and work plan, practice performance, engagement/funnel analytics, client
   queries, upcoming workshops, and quick links to the rest of the
   workspace. Each pipeline keeps its own full board/queue — Home
   only ever launches into them.

   Lives at its own route (like every other page) rather than at
   the bare "/" — the root just redirects here, same pattern it
   used to redirect to /reports before this page existed.
   ============================================================ */

export default function HomePage() {
  return (
    <AppShell>
      <PageFrame width="full" title="Good morning, Aditya" description={HOME_TODAY_LABEL}>
        {/* ── Pipeline summary cards + Finny ── */}
        <PipelineSummaryCards />

        {/* ── Today: schedule + work plan ── */}
        <PageGrid>
          <Reveal className="col-span-12 lg:col-span-6 *:h-full"><TodaysMeetingsList /></Reveal>
          <Reveal index={1} className="col-span-12 lg:col-span-6 *:h-full"><TodaysWorkPlanPreview /></Reveal>
        </PageGrid>

        {/* ── Client queries + upcoming workshops ── */}
        <PageGrid>
          <Reveal className="col-span-12 lg:col-span-6 *:h-full"><ClientQueriesPanel /></Reveal>
          <Reveal index={1} className="col-span-12 lg:col-span-6 *:h-full"><UpcomingWorkshops /></Reveal>
        </PageGrid>

        {/* ── Practice performance ── */}
        <Reveal><PracticePerformance /></Reveal>

        {/* ── Client engagement health, full row ── */}
        <Reveal><ClientEngagementHealth /></Reveal>
      </PageFrame>
    </AppShell>
  );
}
