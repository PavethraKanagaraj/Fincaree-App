/* Preview for the Semantic grid/* tokens. */
import type { CSSProperties } from "react";
import source from "../../design-system/figma_jsons/tokens/semantics.json";
import primitives from "../../design-system/figma_jsons/tokens/primitives.json";

const ACCENT = primitives.tokens.find((t) => t.name === "colors/primary/brand/500")!.value;
const ACCENT_SOFT = primitives.tokens.find((t) => t.name === "colors/primary/brand/100")!.value;

const TOKENS = source.tokens.filter((t) => t.name.startsWith("grid/"));
const num = (name: string) => Number(TOKENS.find((t) => t.name === `grid/${name}`)!.light);

const MONO: CSSProperties = { fontSize: 12, fontFamily: "var(--font-geist-mono, monospace)" };
const SCALE = 0.6;

/* One screen drawn to scale: side nav, top bar, then the grid inside the
   content area. Labels sit outside the drawing so they stay readable. */
function Screen({ width, mode, nav }: { width: number; mode: "default" | "wide"; nav: "collapsed" | "expanded" }) {
  const side = num(`sidenav/width/${nav}`);
  const bar = num("topbar/height");
  const margin = num(`page/margin/${mode}`);
  const gutter = num("gutter");
  const columns = num("columns");
  const content = width - side;
  const column = (content - 2 * margin - (columns - 1) * gutter) / columns;
  const px = (v: number) => v * SCALE;
  return (
    <figure style={{ margin: "24px 0 0" }}>
      <figcaption style={{ marginBottom: 8, fontSize: 12, fontWeight: 600 }}>
        {width}px screen, side nav {nav}
        <span style={{ display: "block", fontWeight: 400, color: "var(--text-tertiary)" }}>
          nav {side} · margin {margin} · {columns} columns of {Math.round(column * 10) / 10} · gap {gutter} · top bar {bar}
        </span>
      </figcaption>
      <div style={{ overflowX: "auto" }}>
        <div
          role="img"
          aria-label={`${columns} column grid on a ${width} pixel screen`}
          style={{ display: "flex", width: px(width), height: 220, border: "1px solid var(--border-secondary)", borderRadius: 8, overflow: "hidden", background: "var(--bg-primary)" }}
        >
          <div style={{ width: px(side), flexShrink: 0, background: "var(--bg-tertiary)" }} />
          <div style={{ width: px(content), display: "flex", flexDirection: "column" }}>
            <div style={{ height: px(bar), borderBottom: "1px solid var(--border-secondary)", background: "var(--bg-secondary)" }} />
            <div style={{ flex: 1, display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, columnGap: px(gutter), padding: `0 ${px(margin)}px` }}>
              {Array.from({ length: columns }, (_, i) => (
                <div key={i} style={{ background: ACCENT_SOFT, borderLeft: `1px solid ${ACCENT}`, borderRight: `1px solid ${ACCENT}` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

function PageWidths() {
  const rows = [
    { label: "full — boards and tables", width: "100%", note: "no cap" },
    { label: "default — overview pages", width: "75%", note: `max ${num("page/max_width/default")}px` },
    { label: "narrow — forms and detail", width: "50%", note: `max ${num("page/max_width/narrow")}px` },
  ];
  return (
    <div style={{ marginTop: 24 }}>
      <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 600 }}>
        Page widths <span style={{ fontWeight: 400, color: "var(--text-tertiary)" }}>(relative, not to scale)</span>
      </p>
      {rows.map((r) => (
        <div key={r.label} style={{ marginTop: 8 }}>
          <span style={{ fontSize: 12 }}>
            {r.label} · {r.note}
          </span>
          <div aria-hidden="true" style={{ height: 16, width: r.width, margin: "4px auto 0", background: ACCENT, borderRadius: 4 }} />
        </div>
      ))}
    </div>
  );
}

function Breakpoints() {
  const rows = TOKENS.filter((t) => t.name.startsWith("grid/breakpoint/"));
  const max = Math.max(...rows.map((r) => Number(r.light)));
  return (
    <div style={{ marginTop: 24 }}>
      <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 600 }}>Breakpoints</p>
      <div style={{ display: "grid", gridTemplateColumns: "48px 56px 1fr", gap: "8px 12px", alignItems: "center" }}>
        {rows.map((r) => (
          <div key={r.name} style={{ display: "contents" }}>
            <span style={MONO}>{r.name.split("/").pop()}</span>
            <span style={{ ...MONO, color: "var(--text-tertiary)" }}>{r.light}</span>
            <span aria-hidden="true" style={{ height: 12, width: `${(Number(r.light) / max) * 100}%`, background: ACCENT, borderRadius: 2 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function GridPreview() {
  return (
    <section aria-label="Preview" style={{ marginBottom: 32, padding: 24, border: "1px solid var(--border-tertiary)", borderRadius: 12 }}>
      <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>Preview</h3>
      <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--text-tertiary)" }}>
        A fixed app shell with a fluid grid in the content area. Screens are drawn at 60% scale; heights are not to scale.
      </p>
      <Screen width={1280} mode="default" nav="collapsed" />
      <Screen width={1440} mode="wide" nav="expanded" />
      <PageWidths />
      <Breakpoints />
    </section>
  );
}
