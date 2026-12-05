"use client";

/* One workshop — /workshops/[id]. Seats, revenue, attached content and
   registrations for a workshop from the Content Management library. */

import { useParams } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { PageFrame } from "@/components/layout/PageFrame";
import { buttonVariants } from "@/components/fincaree/button";
import { type WorkshopContent } from "@/components/client-suggestions/content-data";
import { useContentItems } from "@/components/client-suggestions/content-store";
import { WorkshopDetail, WorkshopFacts } from "@/components/workshops/WorkshopDetail";

export default function WorkshopPage() {
  const { id } = useParams<{ id: string }>();
  const [library] = useContentItems();
  const w = library.find((i): i is WorkshopContent => i.category === "workshop" && i.id === id);

  return (
    <AppShell>
      {w ? (
        <PageFrame width="full" title={w.title} description={<WorkshopFacts workshop={w} />}>
          <WorkshopDetail workshop={w} library={library} />
        </PageFrame>
      ) : (
        <PageFrame width="full" title="Workshop not found">
          <div className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] px-5 py-12 text-center">
            <p className="text-sm text-[var(--text-secondary)]">This workshop is no longer in Content Management.</p>
            <Link href="/workshops" className={`${buttonVariants({ variant: "secondary", size: "sm" })} mt-4`}>
              <span className="fc-btn-content inline-flex items-center justify-center gap-[inherit]"><span className="fc-btn-label">Back to workshops</span></span>
            </Link>
          </div>
        </PageFrame>
      )}
    </AppShell>
  );
}
