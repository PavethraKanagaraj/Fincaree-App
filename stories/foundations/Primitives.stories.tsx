import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";
import { FontPreview, NumbersPreview, PrimitiveOverlayPreview } from "./_previews";
import source from "../../design-system/figma_jsons/tokens/primitives.json";

/* The Figma x_Primitives collection (optimized-DS-Master-File) is the source.
   Each swatch is checked against the CSS variable the app resolves, so a
   primitive that is missing from code, or differs from Figma, is visible here. */

interface Token {
  name: string;
  value: string;
}

interface Swatch {
  label: string;
  hex: string;
  cssVar: string | null;
}

interface Family {
  name: string;
  swatches: Swatch[];
}

const TOKENS = source.tokens as Token[];

const byStep = (a: Swatch, b: Swatch) =>
  (parseFloat(a.label.replace(/[^0-9.]+/g, "")) || 0) - (parseFloat(b.label.replace(/[^0-9.]+/g, "")) || 0);

const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function cssVarFor(path: string[]): string | null {
  const [, section, family, step] = path;
  if (section === "primary" || section === "secondary") return `--color-${family}-${step}`;
  if (section === "overlay") {
    const pct = step.replace(/\D+/g, "");
    return family === "white" ? `--color-overlay-white-${pct}` : `--color-overlay-${pct}`;
  }
  if (section === "base") return `--color-${family}`;
  return null;
}

/* colors/<section>/<family>/<step> (base has no family level) */
function familiesOf(section: string): Family[] {
  const map = new Map<string, Swatch[]>();
  for (const t of TOKENS) {
    const path = t.name.split("/");
    if (path[0] !== "colors" || path[1] !== section) continue;
    const group = path.length === 4 ? title(path[2]) : title(section);
    const list = map.get(group) ?? [];
    list.push({ label: path[path.length - 1], hex: t.value, cssVar: cssVarFor(path) });
    map.set(group, list);
  }
  return [...map].map(([name, swatches]) => ({ name, swatches: swatches.sort(byStep) }));
}

const PRIMARY = familiesOf("primary");
const SECONDARY = familiesOf("secondary");
const OVERLAY = familiesOf("overlay");
const BASE = familiesOf("base");

const NUMBERS = TOKENS.filter((t) => t.name.startsWith("numbers/")).sort((a, b) => Number(a.value) - Number(b.value));
const FONT = TOKENS.filter((t) => t.name.startsWith("font/"));

/* ---- helpers ---- */

function normalize(v: string): string {
  const s = v.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(s)) return "#" + [...s.slice(1)].map((c) => c + c).join("");
  return s;
}

type Status = "match" | "differs" | "missing" | "figma-only";

function useResolved(cssVar: string | null): string | null {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => {
    if (!cssVar) return;
    setValue(getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim() || "");
  }, [cssVar]);
  return value;
}

/* ---- rendering ---- */

const STATUS_TEXT: Record<Status, string> = {
  match: "",
  differs: "Differs in code",
  missing: "Not in code yet",
  "figma-only": "Figma only",
};

function SwatchTile({ s }: { s: Swatch }) {
  const resolved = useResolved(s.cssVar);
  const status: Status = !s.cssVar
    ? "figma-only"
    : resolved === null
      ? "match"
      : resolved === ""
        ? "missing"
        : normalize(resolved) === normalize(s.hex)
          ? "match"
          : "differs";
  
  return (
    <div style={{ width: 144 }}>
      <div
        style={{
          height: 56,
          borderRadius: 8,
          border: "1px solid var(--border-tertiary)",
          /* translucent white only reads over a dark ground */
          background: /^#ffffff[0-9a-f]{2}$/i.test(s.hex) && !/ff$/i.test(s.hex)
            ? `repeating-conic-gradient(#30333a 0% 25%, #1b1d21 0% 50%) 50% / 12px 12px`
            : `repeating-conic-gradient(#e9eaec 0% 25%, #ffffff 0% 50%) 50% / 12px 12px`,
          overflow: "hidden",
        }}
      >
        {/* Pure colour. The label sits below on the page ground: text drawn
            on mid-tone swatches can't reach 4.5:1 in either black or white. */}
        <div style={{ height: "100%", background: s.hex }} />
      </div>
      <p style={{ margin: "6px 0 0", fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{s.label}</p>
      <p style={{ margin: "2px 0 0", fontSize: 12, fontFamily: "var(--font-geist-mono, monospace)", color: "var(--text-primary)" }}>
        {s.hex.toLowerCase()}
      </p>
      <p
        style={{
          margin: "2px 0 0",
          fontSize: 12,
          fontFamily: "var(--font-geist-mono, monospace)",
          color: "var(--text-tertiary)",
          whiteSpace: "nowrap",
        }}
      >
        {s.cssVar ?? "—"}
      </p>
      {status !== "match" && (
        <p
          style={{
            margin: "2px 0 0",
            fontSize: 12,
            color: status === "differs" ? "var(--text-status-warning)" : "var(--text-tertiary)",
            fontWeight: status === "differs" ? 600 : 400,
          }}
          title={status === "differs" ? `Code resolves to ${resolved}` : undefined}
        >
          {STATUS_TEXT[status]}
          {status === "differs" && ` (${resolved})`}
        </p>
      )}
    </div>
  );
}

function FamilyRow({ family }: { family: Family }) {
  return (
    <section style={{ padding: "16px 0", borderTop: "1px solid var(--border-tertiary)" }}>
      <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>
        {family.name}
        <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 400, color: "var(--text-tertiary)" }}>
          {family.swatches.length} steps
        </span>
      </h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {family.swatches.map((s) => (
          <SwatchTile key={s.label} s={s} />
        ))}
      </div>
    </section>
  );
}

function Palette({ title, description, families, preview }: { title: string; description: string; families: Family[]; preview?: ReactNode }) {
  const total = families.reduce((n, f) => n + f.swatches.length, 0);
  const [inCode, setInCode] = useState<number | null>(null);
  useEffect(() => {
    const root = getComputedStyle(document.documentElement);
    setInCode(
      families.reduce(
        (n, f) => n + f.swatches.filter((s) => s.cssVar && root.getPropertyValue(s.cssVar).trim()).length,
        0
      )
    );
  }, [families]);
  return (
    <div style={{ maxWidth: 1200, color: "var(--text-primary)" }}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{title}</h2>
      <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)", maxWidth: "70ch" }}>{description}</p>
      <p style={{ margin: "8px 0 16px", fontSize: 12, color: "var(--text-tertiary)" }}>
        {total} tokens in Figma · {inCode ?? "…"} available as CSS variables
      </p>
      {preview}
      {families.map((f) => (
        <FamilyRow key={f.name} family={f} />
      ))}
    </div>
  );
}

const CELL = {
  padding: "8px 24px 8px 0",
  borderTop: "1px solid var(--border-tertiary)",
  fontSize: 12,
  textAlign: "left",
  fontFamily: "var(--font-geist-mono, monospace)",
  color: "var(--text-primary)",
} as const;

function TokenTable({ heading, description, rows, preview }: { heading: string; description: string; rows: Token[]; preview?: ReactNode }) {
  return (
    <div style={{ maxWidth: 720, color: "var(--text-primary)" }}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{heading}</h2>
      <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)", maxWidth: "70ch" }}>{description}</p>
      <p style={{ margin: "8px 0 16px", fontSize: 12, color: "var(--text-tertiary)" }}>{rows.length} tokens in Figma</p>
      {preview}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ ...CELL, fontWeight: 600 }}>Figma variable</th>
            <th style={{ ...CELL, fontWeight: 600 }}>Value</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.name}>
              <td style={CELL}>{t.name}</td>
              <td style={CELL}>{t.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const meta = {
  title: "Tokens/Primitives",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "The Figma **x_Primitives** collection (232 variables): colors, numbers and font. Components never use these directly — they use the semantic tokens that alias them. The collection has one mode, so primitives do not change between light and dark.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  render: () => (
    <Palette
      title="Primary"
      description="Brand, neutral and status ramps — the base of the semantic text, surface, border and status tokens."
      families={PRIMARY}
    />
  ),
};

export const Secondary: Story = {
  render: () => (
    <Palette
      title="Secondary"
      description="Accent ramps for charts, illustration and content-type tints. The Chart semantic tokens alias these."
      families={SECONDARY}
    />
  ),
};

export const Overlay: Story = {
  render: () => (
    <Palette
      title="Overlay"
      description="Translucent black and white for scrims, hover washes and shadows. Shown over a checkerboard so the alpha is visible."
      families={OVERLAY}
      preview={<PrimitiveOverlayPreview />}
    />
  ),
};

export const Base: Story = {
  render: () => <Palette title="Base" description="Pure white, black and transparent." families={BASE} />,
};

export const Numbers: Story = {
  render: () => (
    <TokenTable
      heading="Numbers"
      description="Unitless number scale — the source for spacing, radius, size, line-height and letter-spacing tokens."
      rows={NUMBERS}
      preview={<NumbersPreview />}
    />
  ),
};

export const Font: Story = {
  render: () => <TokenTable heading="Font" description="Font family and weight primitives, exactly as named in Figma." rows={FONT} preview={<FontPreview />} />,
};
