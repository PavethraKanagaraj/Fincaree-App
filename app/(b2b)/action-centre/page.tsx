import { AppShell } from "@/components/layout/AppShell";
import { PageFrame } from "@/components/layout/PageFrame";
import { UnderResearch } from "@/components/layout/UnderResearch";

/* ============================================================
   Action Centre — /action-centre
   Not built yet: a placeholder while the section is researched and designed.
   The text below says what it will hold, so the intent is clear in the meantime.
   ============================================================ */

const WILL_SHOW: { title: string; body: string }[] = [
  { title: "Rebalancing", body: "Clients whose portfolios need rebalancing" },
  { title: "Reviews due", body: "Clients due for a financial or portfolio review" },
  { title: "New investments", body: "Clients with a new investment opportunity or requirement" },
  { title: "Exits", body: "Clients considering or requiring an investment exit" },
  { title: "Withdrawals", body: "Clients requesting a withdrawal" },
  { title: "Reinvestments", body: "Clients who need to reinvest withdrawn or available funds" },
  { title: "Approvals", body: "Pending actions that need your approval or the client's" },
  { title: "Follow-ups", body: "Clients or prospects who need a call or WhatsApp follow-up" },
];

export default function ActionCentrePage() {
  return (
    <AppShell>
      <PageFrame
        width="full"
        title="Action Centre"
        description="Your daily workspace. See which clients need attention, decide what to do first, and act on it in time."
      >
        <UnderResearch area="Action Centre">
          <section aria-label="What the Action Centre will show" className="mt-8 w-full max-w-[760px] text-left">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">What will appear here</h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Clients who need something from you, grouped by what it is, so you do not have to search the whole Clients list.
            </p>
            <dl className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {WILL_SHOW.map((x) => (
                <div key={x.title} className="border-t border-[var(--border-tertiary)] py-3">
                  <dt className="text-sm font-semibold text-[var(--text-primary)]">{x.title}</dt>
                  <dd className="mt-0.5 text-sm text-[var(--text-secondary)]">{x.body}</dd>
                </div>
              ))}
            </dl>
          </section>
        </UnderResearch>
      </PageFrame>
    </AppShell>
  );
}
