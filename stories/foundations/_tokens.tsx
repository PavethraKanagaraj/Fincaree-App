/* Shared layout for the Figma token pages: each variable with its Light and
   Dark value and the variable it points to. */
import type { ReactNode } from "react";
import primitives from "../../design-system/figma_jsons/tokens/primitives.json";

export interface Token {
  name: string;
  light: string;
  dark: string;
  lightRef: string;
  darkRef: string;
}

const hexOf = (name: string) => primitives.tokens.find((t) => t.name === name)!.value;
const LIGHT_CANVAS = hexOf("colors/primary/grey/25");
const DARK_CANVAS = hexOf("colors/primary/grey/950");

const isColor = (v: string) => /^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(v);
const shortRef = (ref: string) => ref.replace(/^colors\//, "");

const MONO = { fontSize: 12, fontFamily: "var(--font-geist-mono, monospace)" } as const;
const CELL = {
  padding: "8px 16px 8px 0",
  borderTop: "1px solid var(--border-tertiary)",
  textAlign: "left",
  verticalAlign: "top",
} as const;

/* A value on its mode's canvas, so dark values are judged on a dark ground.
   The text sits on that canvas; the token colour is only the swatch. */
function Value({ value, refName, canvas }: { value: string; refName: string; canvas: string }) {
  const ink = canvas === DARK_CANVAS ? LIGHT_CANVAS : DARK_CANVAS;
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", background: canvas, borderRadius: 6, padding: "6px 8px" }}>
      {isColor(value) && (
        <span
          aria-hidden="true"
          style={{ width: 32, height: 24, borderRadius: 4, flexShrink: 0, background: value, boxShadow: "inset 0 0 0 1px rgb(127 127 127 / 0.4)" }}
        />
      )}
      <span style={{ ...MONO, color: ink }}>
        <span style={{ display: "block" }}>{value}</span>
        <span style={{ display: "block" }}>{refName ? `→ ${shortRef(refName)}` : "raw value"}</span>
      </span>
    </div>
  );
}

const groupOf = (t: Token, depth: number) => {
  const parts = t.name.split("/");
  return parts.slice(depth, Math.min(depth + 1, parts.length - 1)).join("/") || "general";
};

export function TokenPage({ tokens, prefix, heading, description, preview }: { tokens: Token[]; prefix: string; heading: string; description: string; preview?: ReactNode }) {
  const rows = tokens.filter((t) => t.name.startsWith(`${prefix}/`));
  const depth = prefix.split("/").length;
  const groups = [...new Set(rows.map((t) => groupOf(t, depth)))];
  return (
    <div style={{ maxWidth: 1100, color: "var(--text-primary)" }}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{heading}</h2>
      <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)", maxWidth: "70ch" }}>{description}</p>
      <p style={{ margin: "8px 0 16px", fontSize: 12, color: "var(--text-tertiary)" }}>{rows.length} tokens in Figma</p>
      {preview}
      {groups.map((g) => (
        <section key={g} style={{ marginBottom: 24 }}>
          <h3 style={{ margin: "0 0 8px", fontSize: 14, fontWeight: 600, textTransform: "capitalize" }}>{g.replace(/_/g, " ")}</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
            <thead>
              <tr>
                <th style={{ ...CELL, fontSize: 12, fontWeight: 600, width: "40%" }}>Figma variable</th>
                <th style={{ ...CELL, fontSize: 12, fontWeight: 600 }}>Light</th>
                <th style={{ ...CELL, fontSize: 12, fontWeight: 600 }}>Dark</th>
              </tr>
            </thead>
            <tbody>
              {rows
                .filter((t) => groupOf(t, depth) === g)
                .map((t) => (
                  <tr key={t.name}>
                    <td style={{ ...CELL, ...MONO, overflowWrap: "anywhere" }}>{t.name}</td>
                    <td style={CELL}>
                      <Value value={t.light} refName={t.lightRef} canvas={LIGHT_CANVAS} />
                    </td>
                    <td style={CELL}>
                      <Value value={t.dark} refName={t.darkRef} canvas={DARK_CANVAS} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
