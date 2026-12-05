import { type ClientContent, type ClientScreen, type PlanProposal } from "./decisions";

/* What the client sees: one plan or one piece of content. The advisor's
   preview and the shared window both draw this, so the preview can't differ
   from the real thing. It takes client-safe fields only — no decisions,
   notes, reasons or other clients. */

function PlanSlide({ plan, position, total }: { plan: PlanProposal; position: number; total: number }) {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-[var(--text-tertiary)]">Plan {position} of {total}</p>
      <h2 className="text-3xl font-semibold leading-tight text-[var(--text-primary)]">{plan.title}</h2>
      {plan.summary && <p className="text-base text-[var(--text-secondary)]">{plan.summary}</p>}
      <dl className="flex flex-wrap gap-x-12 gap-y-5 border-y border-[var(--border-tertiary)] py-6">
        {plan.terms.map((t) => (
          <div key={t.id}>
            <dt className="text-sm text-[var(--text-tertiary)]">{t.label}</dt>
            <dd className="mt-1.5 text-2xl font-semibold text-[var(--text-primary)]">{t.value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-[var(--text-tertiary)]">For discussion. Returns are not guaranteed.</p>
    </div>
  );
}

function ContentSlide({ content }: { content: ClientContent }) {
  const { media } = content;
  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-[var(--text-tertiary)]">
        {content.typeLabel}
        {content.meta ? ` · ${content.meta}` : ""}
      </p>
      <h2 className="text-3xl font-semibold leading-tight text-[var(--text-primary)]">{content.title}</h2>
      <p className="text-base text-[var(--text-secondary)]">{content.description}</p>
      {media?.url && media.kind === "video" ? (
        <video controls preload="metadata" poster={media.posterUrl} src={media.url} aria-label={`Video: ${content.title}`} className="aspect-video w-full rounded-[var(--radius-lg)] bg-black" />
      ) : media?.url || media?.posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={media.url ?? media.posterUrl} alt={content.title} className="max-h-[50vh] w-full rounded-[var(--radius-lg)] object-contain" />
      ) : (
        <p className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-secondary)] px-6 py-10 text-center text-sm text-[var(--text-tertiary)]">
          No file is attached to this item yet.
        </p>
      )}
    </div>
  );
}

export function ClientScreenView({ screen }: { screen: ClientScreen }) {
  return screen.kind === "plan" ? <PlanSlide plan={screen.plan} position={screen.position} total={screen.total} /> : <ContentSlide content={screen.content} />;
}
