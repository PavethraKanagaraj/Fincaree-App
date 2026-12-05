"use client";

/* ============================================================
   Onboarding for one client: /clients/onboarding/[id]

   Built like the Sequence Builder in Content Management.

   Left    Add to onboarding: one pill tab per kind (details,
           documents, accounts). Drag a row across, use its + button,
           or add your own.
   Centre  The canvas: the steps this client completes, as a flow.
           Steps of the same kind sit together in a list. A branch
           splits the flow by the client's answer, each answer with its
           own steps. Zoom in and out (buttons, or Ctrl/Cmd + scroll).
           Drag to reorder, or use the up/down and "Move to" buttons,
           which are the keyboard path. Build / Preview shows the same
           flow as the client will see it.
   Right   Finny's suggestions, from what the client wants advice on.

   Sending puts the steps on the client's dashboard; nothing is
   messaged. WhatsApp is only used later, to remind.

   Prototype: the client's real dashboard is not built here.
   ============================================================ */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, Check, CheckCircle2, ClipboardList, FileUp, GitBranch, GripVertical, Link2, MoveRight, Plus, Route, Search, Sparkles, Lock, ShieldCheck, TextCursorInput, Trash2, X, ZoomIn, ZoomOut } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageFrame } from "@/components/layout/PageFrame";
import { Badge } from "@/components/fincaree/badge";
import { Button, buttonVariants } from "@/components/fincaree/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/fincaree/dropdown-menu";
import { Input } from "@/components/fincaree/input";
import { SegmentControl } from "@/components/fincaree/segment-control";
import { Switch } from "@/components/fincaree/switch";
import { Tabs, TabsList, TabsPanel, TabsTrigger } from "@/components/fincaree/tabs";
import { TOPIC_LABEL } from "@/components/client-suggestions/content-data";
import { suggestFor, type Suggestion } from "@/components/onboarding/finny-suggestions";
import { CATALOG, KIND_LABEL, onboardingClients, sendOnboarding, statusOf, useOnboarding, type Step, type StepKind } from "@/components/onboarding/onboarding-store";
import { cn } from "@/lib/utils";

/* ---------- Model ---------- */

interface Option { id: string; label: string; steps: Step[] }
type FlowNode =
  | { t: "step"; step: Step }
  | { t: "branch"; id: string; question: string; options: Option[] };
type Loc = "main" | { b: string; o: string };
const keyOf = (l: Loc) => (l === "main" ? "main" : `${l.b}:${l.o}`);

const MAX_OPTIONS = 4;
const ZOOM = { min: 0.5, max: 1.5, step: 0.1 };

function removeStep(nodes: FlowNode[], id: string): { nodes: FlowNode[]; step?: Step; from?: { loc: Loc; index: number } } {
  const i = nodes.findIndex((n) => n.t === "step" && n.step.id === id);
  if (i >= 0) return { nodes: nodes.filter((_, k) => k !== i), step: (nodes[i] as Extract<FlowNode, { t: "step" }>).step, from: { loc: "main", index: i } };
  for (const n of nodes) {
    if (n.t !== "branch") continue;
    for (const o of n.options) {
      const j = o.steps.findIndex((s) => s.id === id);
      if (j < 0) continue;
      return {
        nodes: nodes.map((x) => (x.t === "branch" && x.id === n.id ? { ...x, options: x.options.map((y) => (y.id === o.id ? { ...y, steps: y.steps.filter((_, k) => k !== j) } : y)) } : x)),
        step: o.steps[j],
        from: { loc: { b: n.id, o: o.id }, index: j },
      };
    }
  }
  return { nodes };
}

function insertStep(nodes: FlowNode[], step: Step, loc: Loc, index: number, locked: number): FlowNode[] {
  if (loc === "main") {
    const i = Math.max(locked, Math.min(index, nodes.length));
    return [...nodes.slice(0, i), { t: "step", step }, ...nodes.slice(i)];
  }
  return nodes.map((n) =>
    n.t === "branch" && n.id === loc.b
      ? { ...n, options: n.options.map((o) => (o.id === loc.o ? { ...o, steps: [...o.steps.slice(0, Math.min(index, o.steps.length)), step, ...o.steps.slice(Math.min(index, o.steps.length))] } : o)) }
      : n,
  );
}

const flatten = (nodes: FlowNode[]): Step[] =>
  nodes.flatMap((n) => (n.t === "step" ? [n.step] : n.options.flatMap((o) => o.steps.map((s) => ({ ...s, branch: { question: n.question, option: o.label } })))));

/* ---------- Look ---------- */

type PickerTab = "field" | "documents" | "account";
const PICKER_TABS: { id: PickerTab; label: string; own: string }[] = [
  { id: "field", label: "Details", own: "e.g. Spouse's name" },
  { id: "documents", label: "Documents", own: "e.g. Last 6 months salary slips" },
  { id: "account", label: "Accounts", own: "e.g. Insurance account" },
];

const KIND_ICON: Record<StepKind, React.ReactNode> = {
  kyc: <ShieldCheck size={14} strokeWidth={1.75} />,
  questionnaire: <ClipboardList size={14} strokeWidth={1.75} />,
  field: <TextCursorInput size={14} strokeWidth={1.75} />,
  documents: <FileUp size={14} strokeWidth={1.75} />,
  account: <Link2 size={14} strokeWidth={1.75} />,
  custom: <Plus size={14} strokeWidth={1.75} />,
};
const TILE = "bg-[var(--bg-brand-subtle)] text-[var(--icon-brand-primary)]";

/** The name of the list a run of steps sits in. */
const LIST_TITLE: Record<StepKind, string> = {
  kyc: "Verification",
  questionnaire: "Verification",
  field: "Details to fill",
  documents: "Documents to upload",
  account: "Accounts to connect",
  custom: "Other",
};

type Payload = { kind: "step"; id: string } | { kind: "new"; step: Step };

const Connector = () => <div aria-hidden="true" className="mx-auto h-5 w-px bg-[var(--border-secondary)]" />;
const FlowPill = ({ children }: { children: string }) => (
  <span className="mx-auto rounded-full border border-[var(--border-secondary)] bg-[var(--bg-primary)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">{children}</span>
);

export default function ClientOnboardingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { template, records } = useOnboarding();
  const client = onboardingClients.find((c) => c.id === id);
  const [nodes, setNodes] = useState<FlowNode[]>(() => template.map((step) => ({ t: "step", step })));
  const [view, setView] = useState("build");
  const [tab, setTab] = useState<PickerTab>("field");
  const [query, setQuery] = useState("");
  const [own, setOwn] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [zoom, setZoom] = useState(1);
  const drag = useRef<Payload | null>(null);
  const [drop, setDrop] = useState<{ key: string; index: number } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  const zoomBy = (d: number) => setZoom((z) => Math.round(Math.max(ZOOM.min, Math.min(ZOOM.max, z + d)) * 10) / 10);

  /* Ctrl/Cmd + scroll zooms the canvas, like a design tool. */
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setZoom((z) => Math.round(Math.max(ZOOM.min, Math.min(ZOOM.max, z + (e.deltaY < 0 ? ZOOM.step : -ZOOM.step))) * 10) / 10);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [client]);

  if (!client) {
    return (
      <AppShell>
        <PageFrame title="Client not found" description="This client is not in your onboarding list.">
          <Link href="/clients?tab=onboarding" className={buttonVariants({ variant: "secondary", size: "sm" })}>Back to clients</Link>
        </PageFrame>
      </AppShell>
    );
  }

  const all = flatten(nodes);
  const alreadySent = statusOf(records[client.id]) !== "not-sent";
  const first = client.name.split(" ")[0];
  const required = all.filter((s) => s.required && !s.branch).length;
  const inBranches = all.filter((s) => s.branch).length;
  /* Verification stays at the top: the leading run of fixed steps. */
  let locked = 0;
  while (locked < nodes.length && nodes[locked].t === "step" && (nodes[locked] as Extract<FlowNode, { t: "step" }>).step.fixed) locked++;
  const has = (stepId: string) => all.some((s) => s.id === stepId);
  const branches = nodes.filter((n): n is Extract<FlowNode, { t: "branch" }> => n.t === "branch");
  const suggestions = suggestFor(client, all);
  const signals = [
    `Wants advice on ${client.goals.map((g) => TOPIC_LABEL[g]).join(", ")}`,
    `${client.plan} plan`,
    `Life stage: ${client.lifeStage.replace("-", " ")}`,
    `${all.length} ${all.length === 1 ? "step" : "steps"} already in their onboarding`,
  ];
  const q = query.trim().toLowerCase();
  const library = (k: PickerTab) => CATALOG.filter((c) => c.kind === k && (!q || c.label.toLowerCase().includes(q))).sort((a, b) => Number(has(a.id)) - Number(has(b.id)));
  const listLen = (loc: Loc) => (loc === "main" ? nodes.length : branches.find((b) => b.id === loc.b)?.options.find((o) => o.id === loc.o)?.steps.length ?? 0);

  /* ── Changing the flow ── */
  function insert(step: Step, loc: Loc = "main", index?: number) {
    if (has(step.id)) return;
    setNodes((n) => insertStep(n, step, loc, index ?? listLen(loc), locked));
    setAnnouncement(`Added ${step.label}.`);
  }
  function moveStep(stepId: string, loc: Loc, index: number) {
    setNodes((n) => {
      const r = removeStep(n, stepId);
      if (!r.step || !r.from) return n;
      const same = keyOf(r.from.loc) === keyOf(loc);
      return insertStep(r.nodes, r.step, loc, same && r.from.index < index ? index - 1 : index, locked);
    });
  }
  function remove(step: Step) {
    setNodes((n) => removeStep(n, step.id).nodes);
    setAnnouncement(`Removed ${step.label}.`);
  }
  const change = (stepId: string, patch: Partial<Step>) =>
    setNodes((ns) => ns.map((n) => n.t === "step" ? (n.step.id === stepId ? { ...n, step: { ...n.step, ...patch } } : n) : { ...n, options: n.options.map((o) => ({ ...o, steps: o.steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s)) })) }));
  const editBranch = (bId: string, fn: (b: Extract<FlowNode, { t: "branch" }>) => Extract<FlowNode, { t: "branch" }>) =>
    setNodes((ns) => ns.map((n) => (n.t === "branch" && n.id === bId ? fn(n) : n)));
  function addBranch() {
    const n = nextId.current++;
    setNodes((ns) => [...ns, { t: "branch", id: `b${n}`, question: "Employment type?", options: [{ id: `b${n}-1`, label: "Salaried", steps: [] }, { id: `b${n}-2`, label: "Self-employed", steps: [] }] }]);
    setAnnouncement("Added a branch.");
  }
  function removeBranch(b: Extract<FlowNode, { t: "branch" }>) {
    setNodes((ns) => ns.filter((n) => n.t !== "branch" || n.id !== b.id));
    setAnnouncement("Removed the branch and its steps.");
  }
  function addOwn(e: React.FormEvent) {
    e.preventDefault();
    const label = own.trim();
    if (!label) return;
    insert({ id: `own-${all.length}-${label.toLowerCase().replace(/\W+/g, "-")}`, label, kind: tab, hint: "Added for this client", required: true });
    setOwn("");
  }
  const accept = (list: Suggestion[]) => list.forEach((x) => insert({ id: x.id, label: x.label, kind: x.kind, hint: "Suggested by Finny", required: false }));
  function send() {
    sendOnboarding(client!.id, all);
    router.push("/clients?tab=onboarding");
  }

  /* ── Drag and drop. A ref, because dragover cannot read dataTransfer. ── */
  function startDrag(e: React.DragEvent, p: Payload) {
    e.stopPropagation();
    drag.current = p;
    e.dataTransfer.effectAllowed = p.kind === "step" ? "move" : "copy";
    e.dataTransfer.setData("text/plain", p.kind);
  }
  const endDrag = () => { drag.current = null; setDrop(null); };
  function overRow(e: React.DragEvent, loc: Loc, index: number) {
    if (!drag.current) return;
    e.preventDefault();
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    setDrop({ key: keyOf(loc), index: e.clientY < r.top + r.height / 2 ? index : index + 1 });
  }
  function overList(e: React.DragEvent, loc: Loc) {
    if (!drag.current) return;
    e.preventDefault();
    e.stopPropagation();
    if (drop?.key !== keyOf(loc)) setDrop({ key: keyOf(loc), index: listLen(loc) });
  }
  function dropOn(e: React.DragEvent, loc: Loc) {
    e.preventDefault();
    e.stopPropagation();
    const p = drag.current;
    const at = drop && drop.key === keyOf(loc) ? drop.index : listLen(loc);
    if (p?.kind === "step") moveStep(p.id, loc, at);
    else if (p) insert(p.step, loc, at);
    endDrag();
  }

  /* One step as a row. A function, not a component: a component defined here would remount on every
     change and cancel a drag in progress. */
  function row(s: Step, loc: Loc, index: number, count: number, compact: boolean) {
    const k = keyOf(loc);
    const first = loc === "main" ? locked : 0;
    const targets: { loc: Loc; label: string }[] = [
      ...(loc === "main" ? [] : [{ loc: "main" as Loc, label: "Main steps" }]),
      ...branches.flatMap((b) => b.options.filter((o) => keyOf({ b: b.id, o: o.id }) !== k).map((o) => ({ loc: { b: b.id, o: o.id } as Loc, label: `${b.question} → ${o.label}` }))),
    ];
    return (
      <li
        key={s.id}
        draggable={!s.fixed}
        onDragStart={(e) => startDrag(e, { kind: "step", id: s.id })}
        onDragEnd={endDrag}
        onDragOver={(e) => overRow(e, loc, index)}
        className={cn(
          "group relative flex rounded-[var(--radius-lg)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] px-3 py-2.5 transition-colors hover:border-[var(--border-secondary)]",
          compact ? "flex-col gap-1.5" : "items-center gap-2.5",
          !s.fixed && "cursor-grab",
          drop?.key === k && drop.index === index && "before:absolute before:-top-1.5 before:left-0 before:right-0 before:h-0.5 before:rounded-full before:bg-[var(--border-brand-primary)]",
          drop?.key === k && drop.index === count && index === count - 1 && "after:absolute after:-bottom-1.5 after:left-0 after:right-0 after:h-0.5 after:rounded-full after:bg-[var(--border-brand-primary)]",
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <GripVertical size={14} strokeWidth={1.75} aria-hidden="true" className={cn("shrink-0", s.fixed ? "invisible" : "text-[var(--icon-quaternary)]")} />
          <span aria-hidden="true" className={cn("flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-md)]", TILE)}>{KIND_ICON[s.kind]}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-[var(--text-primary)]">{s.label}</span>
            <span className="block truncate text-xs text-[var(--text-tertiary)]">{KIND_LABEL[s.kind]}</span>
          </span>
        </div>
        <div className={cn("flex shrink-0 items-center gap-1", compact && "justify-between pl-9")}>
          {s.fixed ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-tertiary)]"><Lock size={14} strokeWidth={1.75} aria-hidden="true" />Always required</span>
          ) : (
            <Switch size="sm" checked={s.required} onCheckedChange={(v: boolean) => change(s.id, { required: v })}>{loc === "main" ? "Required" : "Ask"}</Switch>
          )}
          {!s.fixed && (
            <span className="flex items-center transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 group-focus-within:!opacity-100">
              <Button variant="tertiary" size="sm" iconOnly aria-label={`Move ${s.label} up`} leadingIcon={<ArrowUp size={14} strokeWidth={1.75} />} disabled={index <= first} onClick={() => moveStep(s.id, loc, index - 1)} />
              <Button variant="tertiary" size="sm" iconOnly aria-label={`Move ${s.label} down`} leadingIcon={<ArrowDown size={14} strokeWidth={1.75} />} disabled={index === count - 1} onClick={() => moveStep(s.id, loc, index + 2)} />
              {targets.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger showChevron={false} render={<Button variant="tertiary" size="sm" iconOnly aria-label={`Move ${s.label} to…`} leadingIcon={<MoveRight size={14} strokeWidth={1.75} />} />} />
                  <DropdownMenuContent alignment="end">
                    {targets.map((t) => <DropdownMenuItem key={keyOf(t.loc)} onClick={() => moveStep(s.id, t.loc, listLen(t.loc))}>{t.label}</DropdownMenuItem>)}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <Button variant="tertiary" size="sm" iconOnly aria-label={`Remove ${s.label}`} leadingIcon={<Trash2 size={14} strokeWidth={1.75} />} onClick={() => remove(s)} />
            </span>
          )}
        </div>
      </li>
    );
  }

  /* The main flow: runs of the same kind become one list; a branch is its own block. */
  const blocks: ({ t: "list"; title: string; items: { step: Step; index: number }[] } | { t: "branch"; node: Extract<FlowNode, { t: "branch" }> })[] = [];
  nodes.forEach((n, index) => {
    if (n.t === "branch") { blocks.push({ t: "branch", node: n }); return; }
    const last = blocks[blocks.length - 1];
    const title = LIST_TITLE[n.step.kind];
    if (last && last.t === "list" && last.title === title) last.items.push({ step: n.step, index });
    else blocks.push({ t: "list", title, items: [{ step: n.step, index }] });
  });

  return (
    <AppShell>
      <PageFrame
        width="full"
        title={`Onboarding for ${client.name}`}
        description={<span>{client.id} · {client.plan} · Advice wanted on {client.goals.map((g) => TOPIC_LABEL[g]).join(", ")}</span>}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/clients?tab=onboarding" className={buttonVariants({ variant: "secondary", size: "sm" })}><ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" className="mr-1.5" />Back to clients</Link>
            <Button variant="primary" size="sm" onClick={send} disabled={all.length === 0}>Send to {first}&apos;s dashboard</Button>
          </div>
        }
      >
        <div className="flex flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] xl:grid xl:h-[calc(100vh-11rem)] xl:min-h-[600px] xl:grid-cols-[380px_minmax(0,1fr)_340px]">
          <p aria-live="polite" className="sr-only">{announcement}</p>

          {/* ══ Left: add to onboarding ══ */}
          <aside aria-label="Add to onboarding" className="flex min-h-0 flex-col border-b border-[var(--border-tertiary)] xl:border-b-0 xl:border-r">
            <div className="flex shrink-0 flex-col gap-3 px-4 pt-4">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Add to onboarding</h2>
              <Input size="sm" aria-label="Search the library" placeholder="Search by name…" value={query} onChange={(e) => setQuery(e.target.value)} leadingIcon={<Search size={14} strokeWidth={1.75} />} />
            </div>
            <Tabs value={tab} onValueChange={(v) => { setTab(v as PickerTab); setOwn(""); }} variant="pill" className="min-h-0 flex-1 !gap-3 pt-3">
              <div className="shrink-0 px-4">
                <TabsList aria-label="What to add" className="grid w-full grid-cols-3">
                  {PICKER_TABS.map((t) => (
                    <TabsTrigger key={t.id} value={t.id} className="w-full min-w-0 justify-start overflow-hidden !px-2.5">
                      <span className="min-w-0 truncate">{t.label}</span>
                      <span className="ml-auto shrink-0 pl-2 text-xs font-semibold tabular-nums text-[var(--text-tertiary)]">{library(t.id).filter((c) => !has(c.id)).length}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
              {PICKER_TABS.map((t) => (
                <TabsPanel key={t.id} value={t.id} className="relative max-h-[420px] min-h-0 flex-1 overflow-y-auto px-4 pb-4 xl:max-h-none">
                  <ul className="flex flex-col gap-1.5">
                    {library(t.id).map((c) => {
                      const added = has(c.id);
                      return (
                        <li
                          key={c.id}
                          draggable={!added}
                          onDragStart={(e) => startDrag(e, { kind: "new", step: c })}
                          onDragEnd={endDrag}
                          className={cn("flex items-center gap-2.5 rounded-[var(--radius-lg)] border border-[var(--border-tertiary)] px-2.5 py-2", added ? "bg-[var(--bg-secondary)]" : "cursor-grab bg-[var(--bg-primary)] hover:border-[var(--border-secondary)]")}
                        >
                          <GripVertical size={14} strokeWidth={1.75} aria-hidden="true" className={cn("shrink-0", added ? "invisible" : "text-[var(--icon-quaternary)]")} />
                          <span aria-hidden="true" className={cn("flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-md)]", TILE, added && "!bg-[var(--bg-primary)] border border-[var(--border-tertiary)]")}>{KIND_ICON[c.kind]}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm text-[var(--text-primary)]">{c.label}</span>
                            <span className="block truncate text-xs text-[var(--text-tertiary)]">{KIND_LABEL[c.kind]}</span>
                          </span>
                          {added ? (
                            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--text-tertiary)]"><CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" /> Added</span>
                          ) : (
                            <Button variant="secondary" size="sm" iconOnly aria-label={`Add ${c.label} to the onboarding`} leadingIcon={<Plus size={14} strokeWidth={2} />} onClick={() => insert(c)} />
                          )}
                        </li>
                      );
                    })}
                    {library(t.id).length === 0 && <li className="py-3 text-xs text-[var(--text-tertiary)]">Nothing matches.</li>}
                  </ul>
                  <form onSubmit={addOwn} className="mt-3 space-y-2 border-t border-[var(--border-tertiary)] pt-3">
                    <p className="text-xs font-semibold text-[var(--text-tertiary)]">Add your own</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1"><Input size="sm" aria-label={`Add your own ${t.label.toLowerCase()}`} placeholder={t.own} value={tab === t.id ? own : ""} onChange={(e) => setOwn(e.target.value)} /></div>
                      <Button variant="secondary" size="sm" type="submit" disabled={!own.trim()}>Add</Button>
                    </div>
                  </form>
                </TabsPanel>
              ))}
            </Tabs>
            <p className="shrink-0 border-t border-[var(--border-tertiary)] px-4 py-3 text-xs text-[var(--text-tertiary)]">Drag into the steps, or click + to add</p>
          </aside>

          {/* ══ Centre: the flow ══ */}
          <div className="flex min-h-0 flex-col border-b border-[var(--border-tertiary)] xl:border-b-0 xl:border-r">
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[var(--border-tertiary)] px-5 py-3">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">{view === "build" ? `${first}'s onboarding flow` : `What ${first} will see`}</h2>
              <div className="flex items-center gap-2">
                {view === "build" && (
                  <Button variant="secondary" size="sm" leadingIcon={<GitBranch size={14} strokeWidth={1.75} />} onClick={addBranch}>Add branch</Button>
                )}
                <SegmentControl size="sm" aria-label="Build or preview" value={view} onChange={setView} options={[{ value: "build", label: "Build" }, { value: "preview", label: "Preview" }]} />
              </div>
            </div>

            <div className="relative flex min-h-[360px] flex-1 flex-col xl:min-h-0">
            <div ref={scroller} className="relative flex-1 overflow-auto bg-[var(--bg-secondary)] px-5 pb-16 pt-6">
              <div style={{ zoom }}>
                {view === "build" ? (
                  <div
                    role="group"
                    aria-label="Onboarding flow"
                    onDragOver={(e) => overList(e, "main")}
                    onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrop(null); }}
                    onDrop={(e) => dropOn(e, "main")}
                    className={cn("mx-auto flex flex-col", branches.length > 0 ? "max-w-[920px]" : "max-w-[600px]")}
                  >
                    <FlowPill>Start</FlowPill>
                    {blocks.map((b, bi) => (
                      <div key={b.t === "list" ? `l${b.items[0].step.id}` : b.node.id} className="flex flex-col">
                        <Connector />
                        {b.t === "list" ? (
                          <section aria-label={b.title} className="rounded-[var(--radius-xl)] border border-[var(--border-secondary)] bg-[var(--bg-tertiary)] p-2">
                            <p className="px-1.5 pb-2 pt-0.5 text-xs font-semibold text-[var(--text-secondary)]">{b.title} <span className="font-normal tabular-nums text-[var(--text-tertiary)]">· {b.items.length}</span></p>
                            <ul className="flex flex-col gap-2">{b.items.map((it) => row(it.step, "main", it.index, nodes.length, false))}</ul>
                          </section>
                        ) : (
                          <section aria-label={`Branch: ${b.node.question}`} className="rounded-[var(--radius-xl)] border border-[var(--border-brand-secondary)] bg-[var(--bg-primary)]">
                            <header className="flex items-center gap-2.5 border-b border-[var(--border-tertiary)] px-3 py-2.5">
                              <span aria-hidden="true" className={cn("flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-md)]", TILE)}><GitBranch size={14} strokeWidth={1.75} /></span>
                              <div className="min-w-0 flex-1"><Input size="sm" aria-label="Question that splits the flow" value={b.node.question} onChange={(e) => editBranch(b.node.id, (x) => ({ ...x, question: e.target.value }))} /></div>
                              <Button variant="tertiary" size="sm" iconOnly aria-label="Remove branch" leadingIcon={<Trash2 size={14} strokeWidth={1.75} />} onClick={() => removeBranch(b.node)} />
                            </header>
                            <p className="px-3 pt-2 text-xs text-[var(--text-tertiary)]">The client sees only the steps under the answer they pick.</p>
                            <div className="grid gap-3 p-3" style={{ gridTemplateColumns: `repeat(${b.node.options.length}, minmax(240px, 1fr))` }}>
                              {b.node.options.map((o) => {
                                const loc: Loc = { b: b.node.id, o: o.id };
                                const active = drop?.key === keyOf(loc);
                                return (
                                  <div
                                    key={o.id}
                                    role="group"
                                    aria-label={`If ${o.label}`}
                                    onDragOver={(e) => overList(e, loc)}
                                    onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrop(null); }}
                                    onDrop={(e) => dropOn(e, loc)}
                                    className={cn("flex flex-col gap-2 rounded-[var(--radius-lg)] border-2 p-2 transition-colors", active ? "border-dashed border-[var(--border-brand-primary)] bg-[var(--bg-brand-subtle)]" : "border-transparent bg-[var(--bg-secondary)]")}
                                  >
                                    <div className="flex items-center gap-1">
                                      <Input size="sm" aria-label="Answer" value={o.label} onChange={(e) => editBranch(b.node.id, (x) => ({ ...x, options: x.options.map((y) => (y.id === o.id ? { ...y, label: e.target.value } : y)) }))} />
                                      {b.node.options.length > 2 && (
                                        <Button variant="tertiary" size="sm" iconOnly aria-label={`Remove answer ${o.label}`} leadingIcon={<X size={14} strokeWidth={1.75} />} onClick={() => editBranch(b.node.id, (x) => ({ ...x, options: x.options.filter((y) => y.id !== o.id) }))} />
                                      )}
                                    </div>
                                    <ul className="flex flex-col gap-2">{o.steps.map((s, i) => row(s, loc, i, o.steps.length, true))}</ul>
                                    {o.steps.length === 0 && <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-secondary)] px-3 py-5 text-center text-xs text-[var(--text-tertiary)]">Drag steps here, or use a step&apos;s &ldquo;Move to&rdquo; menu</p>}
                                  </div>
                                );
                              })}
                            </div>
                            {b.node.options.length < MAX_OPTIONS && (
                              <div className="border-t border-[var(--border-tertiary)] px-3 py-2">
                                <Button variant="tertiary" size="sm" leadingIcon={<Plus size={14} strokeWidth={1.75} />} onClick={() => editBranch(b.node.id, (x) => ({ ...x, options: [...x.options, { id: `${x.id}-${nextId.current++}`, label: `Answer ${x.options.length + 1}`, steps: [] }] }))}>Add answer</Button>
                              </div>
                            )}
                          </section>
                        )}
                        {bi === blocks.length - 1 && <><Connector /><FlowPill>End</FlowPill></>}
                      </div>
                    ))}
                    {blocks.length === 0 && <><Connector /><FlowPill>End</FlowPill></>}
                  </div>
                ) : (
                  <section aria-label={`Preview of what ${first} will see`} className="mx-auto max-w-[600px] rounded-[var(--radius-lg)] bg-[var(--bg-primary)] p-5" inert>
                    <p className="text-base font-semibold text-[var(--text-primary)]">Complete your profile</p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">Your advisor needs these to prepare your plan. It takes about 10 minutes.</p>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--bg-tertiary)]" aria-hidden="true" />
                    <p className="mt-1.5 text-xs tabular-nums text-[var(--text-tertiary)]">0 of {required} required steps done</p>
                    {blocks.map((b) =>
                      b.t === "list" ? (
                        <div key={`l${b.items[0].step.id}`} className="mt-5">
                          <p className="mb-2 text-xs font-semibold text-[var(--text-tertiary)]">{b.title}</p>
                          <div className="space-y-3">{b.items.map((it) => <PreviewStep key={it.step.id} step={it.step} />)}</div>
                        </div>
                      ) : (
                        <div key={b.node.id} className="mt-5 rounded-[var(--radius-lg)] border border-[var(--border-tertiary)] p-3">
                          <p className="text-sm font-semibold text-[var(--text-primary)]">{b.node.question}</p>
                          <div className="mt-2 flex flex-wrap gap-2" aria-hidden="true">{b.node.options.map((o) => <span key={o.id} className="rounded-full border border-[var(--border-secondary)] px-3 py-1 text-xs text-[var(--text-secondary)]">{o.label}</span>)}</div>
                          {b.node.options.map((o) => (
                            <div key={o.id} className="mt-3">
                              <p className="mb-2 text-xs font-semibold text-[var(--text-tertiary)]">If you pick &ldquo;{o.label}&rdquo;</p>
                              <div className="space-y-3">{o.steps.length === 0 ? <p className="text-xs text-[var(--text-tertiary)]">No steps yet.</p> : o.steps.map((s) => <PreviewStep key={s.id} step={s} />)}</div>
                            </div>
                          ))}
                        </div>
                      ),
                    )}
                  </section>
                )}
              </div>
            </div>
                <div role="group" aria-label="Zoom" className="absolute bottom-4 right-4 flex items-center rounded-[var(--radius-lg)] border border-[var(--border-secondary)] bg-[var(--bg-primary)] p-0.5 shadow-sm">
                  <Button variant="tertiary" size="sm" iconOnly aria-label="Zoom out" leadingIcon={<ZoomOut size={14} strokeWidth={1.75} />} disabled={zoom <= ZOOM.min} onClick={() => zoomBy(-ZOOM.step)} />
                  <Button variant="tertiary" size="sm" aria-label="Reset zoom to 100%" onClick={() => setZoom(1)} className="min-w-12 tabular-nums">{Math.round(zoom * 100)}%</Button>
                  <Button variant="tertiary" size="sm" iconOnly aria-label="Zoom in" leadingIcon={<ZoomIn size={14} strokeWidth={1.75} />} disabled={zoom >= ZOOM.max} onClick={() => zoomBy(ZOOM.step)} />
                </div>
            </div>

            <p className="shrink-0 border-t border-[var(--border-tertiary)] px-5 py-3 text-xs text-[var(--text-tertiary)]">
              <span className="font-semibold text-[var(--text-primary)]">{all.length} {all.length === 1 ? "step" : "steps"}</span> · {required} required{inBranches > 0 ? ` · ${inBranches} in branches` : ""}
              {alreadySent && <Badge size="sm" color="warning" className="ml-2">Already sent. Sending again replaces their steps.</Badge>}
            </p>
          </div>

          {/* ══ Right: Finny, in the same style as the Sequence Builder ══ */}
          <aside aria-label="Finny suggestions" className="flex min-h-0 flex-col">
            <div className="relative flex-1 overflow-y-auto p-4">
              <section aria-label={`Finny's suggestions for ${first}`} className="flex flex-col gap-2.5 rounded-[var(--radius-lg)] border border-[var(--border-brand-primary)] bg-[var(--bg-brand-subtle)] p-3">
                <div className="flex items-center gap-1.5">
                  <Sparkles size={14} strokeWidth={1.75} className="text-[var(--icon-brand-primary)]" aria-hidden="true" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-brand-primary)]">Finny suggests</h3>
                </div>
                <p className="text-sm text-[var(--text-primary)]">
                  {suggestions.length > 0
                    ? `${first} wants advice on ${client.goals.map((g) => TOPIC_LABEL[g].toLowerCase()).join(" and ")}. These would help you plan for it.`
                    : `Nothing more to suggest for ${first}.`}
                </p>

                <details className="group text-xs text-[var(--text-secondary)]">
                  <summary className="cursor-pointer font-semibold text-[var(--text-brand-primary)] hover:underline">Based on {signals.length} signals</summary>
                  <ul className="mt-1.5 flex list-disc flex-col gap-0.5 pl-4">{signals.map((sg) => <li key={sg}>{sg}</li>)}</ul>
                </details>

                {suggestions.length > 0 && (
                  <ol className="flex flex-col gap-1.5">
                    {suggestions.map((x, i) => (
                      <li
                        key={x.id}
                        draggable
                        onDragStart={(e) => startDrag(e, { kind: "new", step: { id: x.id, label: x.label, kind: x.kind, hint: "Suggested by Finny", required: false } })}
                        onDragEnd={endDrag}
                        className="flex cursor-grab items-start gap-2 rounded-[var(--radius-md)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-2"
                      >
                        <span className="mt-0.5 w-4 shrink-0 text-xs font-semibold tabular-nums text-[var(--text-tertiary)]" aria-hidden="true">{i + 1}</span>
                        <span aria-hidden="true" className={cn("flex size-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)]", TILE)}>{KIND_ICON[x.kind]}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm text-[var(--text-primary)]">{x.label}</span>
                          <span className="block text-xs text-[var(--text-tertiary)]">{KIND_LABEL[x.kind]} · {x.why}</span>
                          <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">Used for: {x.use}</span>
                        </span>
                        <Button variant="secondary" size="sm" iconOnly aria-label={`Add ${x.label}`} leadingIcon={<Plus size={14} strokeWidth={2} />} onClick={() => accept([x])} />
                      </li>
                    ))}
                  </ol>
                )}

                {suggestions.length > 1 && (
                  <Button variant="secondary" size="sm" className="w-full" leadingIcon={<Route size={14} strokeWidth={1.75} />} onClick={() => accept(suggestions)}>
                    Add all {suggestions.length} suggestions
                  </Button>
                )}
                <p className="text-xs text-[var(--text-tertiary)]">Suggestions only. Added as optional; switch on Required for any that should hold the plan report.</p>
              </section>
            </div>
          </aside>
        </div>
      </PageFrame>
    </AppShell>
  );
}

/* One step as the client sees it. Inert: it is a preview, not a form. */
function PreviewStep({ step }: { step: Step }) {
  const tag = <span className="text-xs text-[var(--text-tertiary)]">{step.required ? "Required" : "Optional"}</span>;
  if (step.kind === "field") {
    return (
      <div>
        <div className="mb-1 flex items-center justify-between"><span className="text-sm font-medium text-[var(--text-primary)]">{step.label}</span>{tag}</div>
        <Input size="sm" aria-label={step.label} placeholder="Client types here" readOnly />
      </div>
    );
  }
  const cta = step.kind === "documents" ? "Upload" : step.kind === "account" ? "Connect" : "Start";
  return (
    <div className="flex items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-tertiary)] px-3 py-2.5">
      <span className="text-[var(--icon-tertiary)]">{KIND_ICON[step.kind]}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-[var(--text-primary)]">{step.label}</p>
        <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{step.required ? "Required" : "Optional"}{step.fixed ? ` · ${step.hint}` : ""}</p>
      </div>
      <Button variant="secondary" size="sm" tabIndex={-1}>{cta}</Button>
    </div>
  );
}
