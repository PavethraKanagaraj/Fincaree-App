/* Visual previews shown at the top of the number-based token pages. Every
   size, offset and colour drawn here comes from the Figma token values. */
import type { CSSProperties, ReactNode } from "react";
import { Bell } from "lucide-react";
import components from "../../design-system/figma_jsons/tokens/components.json";
import primitives from "../../design-system/figma_jsons/tokens/primitives.json";
import semantics from "../../design-system/figma_jsons/tokens/semantics.json";

const hex = (name: string) => primitives.tokens.find((t) => t.name === name)!.value;
const ACCENT = hex("colors/primary/brand/500");
const LIGHT_CANVAS = hex("colors/primary/grey/25");
const DARK_CANVAS = hex("colors/primary/grey/950");
const FAMILY = "var(--font-geist-sans, Geist), sans-serif";
const WEIGHT: Record<string, number> = { regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800 };

const under = (prefix: string) =>
  semantics.tokens
    .filter((t) => t.name.startsWith(`${prefix}/`))
    .map((t) => ({ key: t.name.slice(prefix.length + 1), value: t.light }));
const byValue = (a: { value: string }, b: { value: string }) => Number(a.value) - Number(b.value);

const MONO: CSSProperties = { fontSize: 12, fontFamily: "var(--font-geist-mono, monospace)" };
const NOTE: CSSProperties = { margin: "0 0 12px", fontSize: 12, color: "var(--text-tertiary)", maxWidth: "70ch" };

function Panel({ note, children }: { note: string; children: ReactNode }) {
  return (
    <section aria-label="Preview" style={{ margin: "0 0 32px", padding: 24, border: "1px solid var(--border-tertiary)", borderRadius: 12 }}>
      <h3 style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 600 }}>Preview</h3>
      <p style={NOTE}>{note}</p>
      {children}
    </section>
  );
}

function Caption({ name, value }: { name: string; value: string }) {
  return (
    <span style={{ ...MONO, color: "var(--text-primary)", display: "block", marginTop: 8 }}>
      {name}
      <span style={{ display: "block", color: "var(--text-tertiary)" }}>{value}</span>
    </span>
  );
}

/* ── Z index: a staircase; each layer is drawn above the ones below it ── */
export function ZIndexPreview() {
  const layers = under("z_index").sort(byValue);
  const STEP_X = 96;
  const STEP_Y = 40;
  return (
    <Panel note="Each layer sits above the one before it. A higher z-index covers a lower one.">
      <div style={{ overflowX: "auto", paddingBottom: 8 }}>
      <div style={{ position: "relative", isolation: "isolate", height: 128 + STEP_Y * (layers.length - 1), minWidth: 280 + STEP_X * (layers.length - 1) }}>
        {layers.map((l, i) => (
          <div
            key={l.key}
            style={{
              position: "absolute",
              left: i * STEP_X,
              top: (layers.length - 1 - i) * STEP_Y,
              width: 280,
              height: 120,
              zIndex: i + 1,
              boxSizing: "border-box",
              padding: "10px 12px",
              borderRadius: 12,
              background: "var(--bg-primary)",
              border: `2px solid ${ACCENT}`,
              boxShadow: "0 6px 16px rgb(10 13 18 / 0.14)",
              fontSize: 14,
              fontWeight: 600,
              color: "var(--text-primary)",
            }}
          >
            <span style={{ display: "block", textTransform: "capitalize" }}>{l.key}</span>
            <span style={{ ...MONO, display: "block", marginTop: 4, color: "var(--text-tertiary)" }}>{l.value}</span>
          </div>
        ))}
      </div>
      </div>
    </Panel>
  );
}

function Bars({ rows }: { rows: { key: string; value: string }[] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "88px 56px 1fr", gap: "8px 12px", alignItems: "center" }}>
      {rows.map((r) => (
        <div key={r.key} style={{ display: "contents" }}>
          <span style={{ ...MONO, color: "var(--text-primary)" }}>{r.key}</span>
          <span style={{ ...MONO, color: "var(--text-tertiary)" }}>{r.value}px</span>
          <span aria-hidden="true" style={{ width: Number(r.value), height: 16, background: ACCENT, borderRadius: 2 }} />
        </div>
      ))}
    </div>
  );
}

export function SpacingPreview() {
  return (
    <Panel note="Bar length equals the spacing value, at actual size.">
      <Bars rows={under("spacing").sort(byValue)} />
    </Panel>
  );
}

export function SizePreview() {
  return (
    <Panel note="Each square is drawn at its actual size.">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-end" }}>
        {under("size").sort(byValue).map((s) => (
          <div key={s.key}>
            <div aria-hidden="true" style={{ width: Number(s.value), height: Number(s.value), background: ACCENT, borderRadius: 2 }} />
            <Caption name={s.key} value={`${s.value}px`} />
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function CornerRadiusPreview() {
  return (
    <Panel note="The same box with each corner radius applied.">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
        {under("corner_radius").sort(byValue).map((r) => (
          <div key={r.key}>
            <div
              aria-hidden="true"
              style={{ width: 96, height: 72, borderRadius: Number(r.value), border: `2px solid ${ACCENT}`, background: "var(--bg-secondary)" }}
            />
            <Caption name={r.key} value={`${r.value}px`} />
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ── Shadows. Figma holds each shadow's real values in the Light Mode column
      (the Dark Mode column is 0 / white), so previews read Light Mode. ── */
function cssShadow(group: string): string {
  const v = Object.fromEntries(under(group).map((t) => [t.key, t.value]));
  const layer = (p: string) => `${v[`${p}x`]}px ${v[`${p}y`]}px ${v[`${p}blur`]}px ${v[`${p}spread`]}px ${v[`${p}color`]}`;
  return "color" in v ? layer("") : [layer("layer-2/"), layer("layer-1/")].join(", ");
}

const SHADOW_SETS = [
  { title: "Elevation — light", prefix: "shadow/light", keys: ["xs", "sm", "md", "lg", "xl", "2xl"], dark: false },
  { title: "Elevation — dark", prefix: "shadow/dark", keys: ["xs", "sm", "md", "lg", "xl", "2xl"], dark: true },
  { title: "Focus ring", prefix: "shadow/focus ring", keys: ["brand", "success", "warning", "error", "error high"], dark: false },
];

export function ShadowPreview() {
  return (
    <Panel note="Drawn from the Light Mode values. In Figma, the Dark Mode column of every shadow variable is 0 or white. Dark elevation is its own group.">
      {SHADOW_SETS.map((set) => (
        <div key={set.title} style={{ marginTop: 16 }}>
          <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 600 }}>{set.title}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 32, padding: 24, borderRadius: 8, background: set.dark ? DARK_CANVAS : LIGHT_CANVAS }}>
            {set.keys.map((k) => (
              <div key={k}>
                <div
                  aria-hidden="true"
                  style={{ width: 112, height: 72, borderRadius: 8, background: set.dark ? hex("colors/primary/grey/900") : "#ffffff", boxShadow: cssShadow(`${set.prefix}/${k}`) }}
                />
                <span style={{ ...MONO, display: "block", marginTop: 12, color: set.dark ? LIGHT_CANVAS : DARK_CANVAS }}>{k}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </Panel>
  );
}

/* ── Typography: one sample per text style ── */
export function TypographyPreview() {
  const styles = new Map<string, Record<string, string>>();
  for (const t of under("font")) {
    const cut = t.key.lastIndexOf("/");
    const id = t.key.slice(0, cut);
    if (!id) continue;
    const prop = t.key.slice(cut + 1);
    if (!["size", "weight", "line_height", "letter_spacing"].includes(prop)) continue;
    styles.set(id, { ...styles.get(id), [prop]: t.value });
  }
  const categories = ["display", "heading", "body", "label", "caption"];
  return (
    <Panel note="Each line is set in Geist with the style's size, weight, line height and letter spacing. “—” means Figma has no weight variable for that style, so regular is shown.">
      {categories.map((c) => (
        <div key={c} style={{ marginTop: 16 }}>
          <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 600, textTransform: "capitalize" }}>{c}</p>
          {[...styles]
            .filter(([id]) => id.startsWith(`${c}/`))
            .sort((a, b) => Number(b[1].size) - Number(a[1].size))
            .map(([id, s]) => (
              <div key={id} style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16, alignItems: "center", padding: "8px 0", borderTop: "1px solid var(--border-tertiary)" }}>
                <span style={{ ...MONO, color: "var(--text-primary)" }}>
                  {id}
                  <span style={{ display: "block", color: "var(--text-tertiary)" }}>
                    {s.size}/{s.line_height} · {s.weight ?? "—"} · {s.letter_spacing}px
                  </span>
                </span>
                <span
                  style={{
                    fontFamily: FAMILY,
                    fontSize: Number(s.size),
                    lineHeight: `${s.line_height}px`,
                    letterSpacing: `${s.letter_spacing}px`,
                    fontWeight: WEIGHT[s.weight ?? "regular"],
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  Portfolio review
                </span>
              </div>
            ))}
        </div>
      ))}
    </Panel>
  );
}

/* ── Primitives ── */
export function NumbersPreview() {
  const rows = primitives.tokens
    .filter((t) => t.name.startsWith("numbers/"))
    .map((t) => ({ key: t.name.slice(8), value: t.value }))
    .filter((r) => Number(r.value) >= 1 && Number(r.value) <= 128)
    .sort(byValue);
  return (
    <Panel note="Steps from 1 to 128, drawn as pixel lengths. Negative values and values below 1 or above 128 are in the table only.">
      <Bars rows={rows} />
    </Panel>
  );
}

export function FontPreview() {
  return (
    <Panel note="The five font weights, set in Geist.">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 40 }}>
        {Object.entries(WEIGHT).map(([name, w]) => (
          <div key={name}>
            <span aria-hidden="true" style={{ fontFamily: FAMILY, fontSize: 48, lineHeight: "56px", fontWeight: w }}>Aa</span>
            <Caption name={name} value={String(w)} />
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ── Overlays: each one covers the right half of the same sample, so the
      covered and uncovered sides can be compared directly. ── */
function OverlayTile({ name, value, dark }: { name: string; value: string; dark: boolean }) {
  const ink = dark ? LIGHT_CANVAS : DARK_CANVAS;
  return (
    <div style={{ width: 160 }}>
      <div
        aria-hidden="true"
        style={{
          position: "relative",
          height: 96,
          borderRadius: 8,
          overflow: "hidden",
          background: dark ? hex("colors/primary/grey/900") : "#ffffff",
          boxShadow: "inset 0 0 0 1px rgb(127 127 127 / 0.3)",
        }}
      >
        {/* sample content: a brand block and two lines */}
        <div style={{ position: "absolute", left: 12, right: 12, top: 12, height: 32, borderRadius: 6, background: ACCENT }} />
        <div style={{ position: "absolute", left: 12, right: 12, top: 56, height: 8, borderRadius: 4, background: ink, opacity: 0.8 }} />
        <div style={{ position: "absolute", left: 12, right: 40, top: 72, height: 8, borderRadius: 4, background: ink, opacity: 0.4 }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", right: 0, background: value }} />
      </div>
      <span style={{ ...MONO, display: "block", marginTop: 8, color: ink }}>
        {name}
        <span style={{ display: "block" }}>{value}</span>
      </span>
    </div>
  );
}

function OverlayRow({ title, dark, items }: { title: string; dark: boolean; items: { key: string; value: string }[] }) {
  return (
    <div style={{ marginTop: 16 }}>
      <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 600 }}>{title}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, padding: 16, borderRadius: 8, background: dark ? DARK_CANVAS : LIGHT_CANVAS }}>
        {items.map((i) => (
          <OverlayTile key={i.key} name={i.key} value={i.value} dark={dark} />
        ))}
      </div>
    </div>
  );
}

const OVERLAY_NOTE = "The right half of each tile has the overlay on top. The left half is the same content without it.";

export function SemanticOverlayPreview() {
  const rows = semantics.tokens
    .filter((t) => t.name.startsWith("color/overlay/"))
    .map((t) => ({ key: t.name.slice("color/overlay/".length), light: t.light, dark: t.dark }));
  const roles = rows.filter((r) => !r.key.includes("/"));
  const white = rows.filter((r) => r.key.startsWith("white/"));
  return (
    <Panel note={OVERLAY_NOTE}>
      <OverlayRow title="Light mode" dark={false} items={roles.map((r) => ({ key: r.key, value: r.light }))} />
      <OverlayRow title="Dark mode" dark items={roles.map((r) => ({ key: r.key, value: r.dark }))} />
      {/* same value in both modes; shown on dark, where white washes are visible */}
      <OverlayRow title="White steps (same in both modes), on dark" dark items={white.map((r) => ({ key: r.key, value: r.light }))} />
    </Panel>
  );
}

export function PrimitiveOverlayPreview() {
  const family = (name: string) =>
    primitives.tokens
      .filter((t) => t.name.startsWith(`colors/overlay/${name}/`))
      .map((t) => ({ key: t.name.split("/").pop()!, value: t.value }))
      .sort((a, b) => parseFloat(a.key.replace(/\D+/g, "")) - parseFloat(b.key.replace(/\D+/g, "")));
  return (
    <Panel note={OVERLAY_NOTE}>
      <OverlayRow title="Black, on light" dark={false} items={family("black")} />
      <OverlayRow title="White, on dark" dark items={family("white")} />
    </Panel>
  );
}

/* ── Icon component tokens: sizes and stroke weights ── */
export function IconSizePreview() {
  const under = (prefix: string) =>
    components.tokens
      .filter((t) => t.name.startsWith(prefix))
      .map((t) => ({ key: t.name.slice(prefix.length), value: t.light }))
      .sort(byValue);
  const sizes = under("icon/size/");
  const weights = under("icon/weight/");
  const head: CSSProperties = { ...MONO, color: "var(--text-primary)" };
  return (
    <Panel note="Lucide icons drawn at each size token and stroke weight token. Rows are weights, columns are sizes, all at actual size.">
      <div style={{ display: "grid", gridTemplateColumns: `112px repeat(${sizes.length}, 72px)`, gap: "16px 8px", alignItems: "center", overflowX: "auto" }}>
        <span />
        {sizes.map((z) => (
          <span key={z.key} style={{ ...head, textAlign: "center" }}>
            {z.key}
            <span style={{ display: "block", color: "var(--text-tertiary)" }}>{z.value}px</span>
          </span>
        ))}
        {weights.map((w) => (
          <div key={w.key} style={{ display: "contents" }}>
            <span style={head}>
              {w.key}
              <span style={{ display: "block", color: "var(--text-tertiary)" }}>{w.value}</span>
            </span>
            {sizes.map((z) => (
              <span key={z.key} style={{ display: "flex", justifyContent: "center", color: "var(--text-primary)" }}>
                <Bell aria-hidden="true" size={Number(z.value)} strokeWidth={Number(w.value)} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </Panel>
  );
}
