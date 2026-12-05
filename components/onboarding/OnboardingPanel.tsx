"use client";

/* ============================================================
   OnboardingPanel: the Onboarding tab on the Clients page

   New clients who have paid. For each one the advisor picks the steps
   (KYC, questions, documents, account connections), sends them over
   WhatsApp, watches progress, and reminds them. The plan report opens
   once every required step is done.

   Prototype: WhatsApp messages are not sent, and clients do not
   complete steps. Nothing leaves the browser.
   ============================================================ */

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Circle } from "lucide-react";
import { Avatar } from "@/components/fincaree/avatar";
import { Badge } from "@/components/fincaree/badge";
import { Button } from "@/components/fincaree/button";
import { Tag } from "@/components/fincaree/tag";
import { Textarea } from "@/components/fincaree/textarea";
import { DataTable, type DataTableColumn } from "@/components/fincaree/data-table";
import { ChannelLogo } from "@/components/growth/ChannelLogo";
import { Modal, ModalContent, ModalDescription, ModalTitle } from "@/components/ui/modal";
import type { Client, ClientPlan } from "@/components/client-suggestions/content-data";
import {
  KIND_LABEL, STATUS_LABEL, onboardingClients, progressOf, remind, statusOf,
  useOnboarding, type Onboarding, type Status, 
} from "./onboarding-store";

const STATUS_TAG: Record<Status, "grey" | "info" | "warning" | "success"> = {
  "not-sent": "grey", waiting: "info", "in-progress": "warning", ready: "success",
};
const PLAN_BADGE: Record<ClientPlan, "brand" | "warning" | "gray"> = { Platinum: "brand", Gold: "warning", Silver: "gray" };
const STATUS_RANK: Record<Status, number> = { "not-sent": 0, waiting: 1, "in-progress": 2, ready: 3 };

type Row = { client: Client; rec: Onboarding; status: Status };

const firstName = (c: Client) => c.name.split(" ")[0];

function progressRatio(o: Onboarding) {
  const p = progressOf(o);
  return p.of === 0 ? -1 : p.done / p.of;
}

export function OnboardingPanel({ query, onQueryChange }: { query: string; onQueryChange: (q: string) => void }) {
  const router = useRouter();
  const { records } = useOnboarding();
  const startSend = (c: Client) => router.push(`/clients/onboarding/${c.id}`);
  const [sending, setSending] = useState<Client | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);

  const rows: Row[] = useMemo(
    () => onboardingClients.map((client) => ({ client, rec: records[client.id], status: statusOf(records[client.id]) })),
    [records],
  );

  const columns: DataTableColumn<Row>[] = [
    {
      id: "client",
      header: "Client",
      sort: { compare: (a, b) => a.client.name.localeCompare(b.client.name), labels: ["A to Z", "Z to A"] },
      search: { placeholder: "Name or ID", getText: (r) => [r.client.name, r.client.id] },
      cell: (r) => (
        <div className="flex items-center gap-3 min-w-0">
          <Avatar size="md" initials={r.client.initials} className="shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{r.client.name}</p>
            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{r.client.id}</p>
          </div>
        </div>
      ),
    },
    {
      id: "plan",
      header: "Plan",
      width: "w-32",
      filter: { label: "Plan", allLabel: "All plans", options: (["Silver", "Gold", "Platinum"] as ClientPlan[]).map((p) => ({ value: p, label: p })), match: (r, v) => r.client.plan === v },
      cell: (r) => <Badge size="sm" color={PLAN_BADGE[r.client.plan]} leadingIcon="dot">{r.client.plan}</Badge>,
    },
    {
      id: "progress",
      header: "Required steps",
      width: "w-52",
      sort: { compare: (a, b) => progressRatio(a.rec) - progressRatio(b.rec), labels: ["Least done first", "Most done first"] },
      cell: (r) => {
        if (r.rec.steps.length === 0) return <span className="text-sm text-[var(--text-tertiary)]">Not asked yet</span>;
        const p = progressOf(r.rec);
        return (
          <div>
            <p className="text-sm tabular-nums text-[var(--text-secondary)]">{p.done} of {p.of} done</p>
            <div className="mt-1.5 h-1.5 w-32 overflow-hidden rounded-full bg-[var(--bg-tertiary)]" aria-hidden="true">
              <div className="h-full rounded-full bg-[var(--icon-brand-primary)]" style={{ width: `${(p.done / p.of) * 100}%` }} />
            </div>
          </div>
        );
      },
    },
    {
      id: "status",
      header: "Status",
      width: "w-52",
      sort: { compare: (a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status], labels: ["Not sent first", "Ready first"] },
      filter: { label: "Status", allLabel: "All statuses", options: (Object.keys(STATUS_LABEL) as Status[]).map((s) => ({ value: s, label: STATUS_LABEL[s] })), match: (r, v) => r.status === v },
      cell: (r) => (
        <div>
          <Tag color={STATUS_TAG[r.status]} size="sm">{STATUS_LABEL[r.status]}</Tag>
          <p className="mt-1 text-xs text-[var(--text-tertiary)]">{r.rec.activity}</p>
        </div>
      ),
    },
    {
      id: "action",
      header: <span className="sr-only">Action</span>,
      width: "w-56",
      cell: (r) => (
        <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
          {r.status === "not-sent" && (
            <Button variant="primary" size="sm" onClick={() => startSend(r.client)}>Send onboarding</Button>
          )}
          {(r.status === "waiting" || r.status === "in-progress") && (
            <Button variant="secondary" size="sm" leadingIcon={<ChannelLogo id="whatsapp" size={14} />} onClick={() => setSending(r.client)}>Remind on WhatsApp</Button>
          )}
          {r.status === "ready" && (
            <Link href="/reports" className="inline-flex h-8 items-center rounded-[var(--radius-md)] bg-[var(--icon-brand-primary)] px-3 text-sm font-semibold text-white hover:opacity-90">Create plan report</Link>
          )}
        </div>
      ),
    },
  ];

  const viewingRow = rows.find((r) => r.client.id === viewing);

  return (
    <>
      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(r) => r.client.id}
        noun="clients"
        pageSize={12}
        query={query}
        onQueryChange={onQueryChange}
        search={{ placeholder: "Search clients", getText: (r) => [r.client.name, r.client.id] }}
        onRowClick={(r) => setViewing(r.client.id)}
        aria-label="Client onboarding"
      />

      <ReminderDialog client={sending} rec={sending ? records[sending.id] : undefined} onClose={() => setSending(null)} />
      <ProgressDialog row={viewingRow} onClose={() => setViewing(null)} onSend={(c, mode) => { setViewing(null); if (mode === "send") startSend(c); else setSending(c); }} />
    </>
  );
}

/* ---------- Remind over WhatsApp ----------
   Sending onboarding puts the steps on the client's dashboard. WhatsApp is only the nudge. */

function ReminderDialog({ client, rec, onClose }: { client: Client | null; rec?: Onboarding; onClose: () => void }) {
  return (
    <Modal open={client !== null} onOpenChange={(o) => { if (!o) onClose(); }}>
      <ModalContent className="max-w-[560px]">
        {client && rec && <ReminderForm key={client.id} client={client} rec={rec} onClose={onClose} />}
      </ModalContent>
    </Modal>
  );
}

function ReminderForm({ client, rec, onClose }: { client: Client; rec: Onboarding; onClose: () => void }) {
  const pending = rec.steps.filter((s) => !rec.done.includes(s.id));
  const draft = `Hi ${firstName(client)}, a quick reminder: ${pending.length} ${pending.length === 1 ? "step is" : "steps are"} still open in your Fincaree dashboard.\n${pending.map((s) => `• ${s.label}`).join("\n")}\nOnce they are done I can start on your plan.`;
  const [text, setText] = useState("");
  const [edited, setEdited] = useState(false);
  return (
    <>
      <div className="px-5 pb-3 pr-12 pt-5">
        <ModalTitle>Remind {client.name}</ModalTitle>
        <ModalDescription className="mt-0.5">They finish the steps on their Fincaree dashboard. This only nudges them on WhatsApp.</ModalDescription>
      </div>
      <div className="space-y-2 border-t border-[var(--border-tertiary)] px-5 py-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-tertiary)]"><ChannelLogo id="whatsapp" size={16} /> WhatsApp message</div>
        <Textarea aria-label="WhatsApp message" rows={6} value={edited ? text : draft} onChange={(e) => { setText(e.target.value); setEdited(true); }} />
      </div>
      <div className="flex justify-end gap-2 border-t border-[var(--border-tertiary)] px-5 py-3">
        <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
        <Button variant="primary" size="sm" leadingIcon={<ChannelLogo id="whatsapp" size={14} />} onClick={() => { remind(client.id); onClose(); }} disabled={pending.length === 0}>Send reminder</Button>
      </div>
    </>
  );
}

/* ---------- One client's progress ---------- */

function ProgressDialog({ row, onClose, onSend }: { row?: Row; onClose: () => void; onSend: (c: Client, mode: "send" | "remind") => void }) {
  return (
    <Modal open={row !== undefined} onOpenChange={(o) => { if (!o) onClose(); }}>
      <ModalContent className="max-w-[560px]">
        {row && (
          <>
            <div className="px-5 pb-3 pr-12 pt-5">
              <ModalTitle>{row.client.name}</ModalTitle>
              <ModalDescription className="mt-0.5">{STATUS_LABEL[row.status]} · {row.rec.activity}</ModalDescription>
            </div>
            {row.rec.steps.length === 0 ? (
              <p className="border-t border-[var(--border-tertiary)] px-5 py-8 text-center text-sm text-[var(--text-secondary)]">You have not sent this client any steps yet.</p>
            ) : (
              <ul className="divide-y divide-[var(--border-tertiary)] border-y border-[var(--border-tertiary)]">
                {row.rec.steps.map((s) => {
                  const done = row.rec.done.includes(s.id);
                  return (
                    <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                      {done ? <Check size={16} strokeWidth={2} aria-hidden="true" className="text-[var(--icon-status-success)]" /> : <Circle size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--icon-tertiary)]" />}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[var(--text-primary)]">{s.label}</p>
                        <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{KIND_LABEL[s.kind]} · {s.branch ? `If ${s.branch.option}` : s.required ? "Required" : "Optional"}</p>
                      </div>
                      <span className={done ? "text-xs font-semibold text-[var(--text-status-success)]" : "text-xs text-[var(--text-tertiary)]"}>{done ? "Done" : "Open"}</span>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="flex justify-end gap-2 px-5 py-3">
              <Button variant="secondary" size="sm" onClick={onClose}>Close</Button>
              {row.status === "not-sent" && <Button variant="primary" size="sm" onClick={() => onSend(row.client, "send")}>Send onboarding</Button>}
              {(row.status === "waiting" || row.status === "in-progress") && <Button variant="primary" size="sm" leadingIcon={<ChannelLogo id="whatsapp" size={14} />} onClick={() => onSend(row.client, "remind")}>Remind on WhatsApp</Button>}
            </div>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
