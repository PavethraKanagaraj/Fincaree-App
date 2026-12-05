import type { CSSProperties, ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

/* Landing page of the design system. */

const TEXT: CSSProperties = { margin: "8px 0 0", fontSize: 14, lineHeight: "22px", color: "var(--text-secondary)", maxWidth: "70ch" };
const CELL: CSSProperties = {
  padding: "10px 16px 10px 0",
  borderTop: "1px solid var(--border-tertiary)",
  textAlign: "left",
  verticalAlign: "top",
  fontSize: 14,
  lineHeight: "20px",
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginTop: 40 }}>
      <h2 style={{ margin: 0, fontSize: 18, lineHeight: "28px", fontWeight: 600 }}>{title}</h2>
      {children}
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <table style={{ width: "100%", marginTop: 12, borderCollapse: "collapse" }}>
      <thead>
        <tr>
          {head.map((h, i) => (
            <th key={i} style={{ ...CELL, fontWeight: 600 }}>
              {h || <span className="sr-only">Topic</span>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]}>
            <th scope="row" style={{ ...CELL, fontWeight: 600 }}>
              {r[0]}
            </th>
            {r.slice(1).map((c) => (
              <td key={c} style={{ ...CELL, color: "var(--text-secondary)" }}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Points({ items, ordered }: { items: [string, string][]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List style={{ ...TEXT, margin: "12px 0 0", paddingLeft: 20, listStyle: ordered ? "decimal" : "disc" }}>
      {items.map(([lead, rest]) => (
        <li key={lead} style={{ marginTop: 8 }}>
          <strong style={{ color: "var(--text-primary)" }}>{lead}</strong> {rest}
        </li>
      ))}
    </List>
  );
}

/* Short points as equal boxes: three across on wide screens, fewer when narrow. */
function Boxes({ items, heading: Heading = "h4" }: { items: [string, string][]; heading?: "h3" | "h4" }) {
  return (
    <ul
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
        gap: 16,
        margin: "12px 0 16px",
        padding: 0,
        listStyle: "none",
      }}
    >
      {items.map(([title, text]) => (
        <li
          key={title}
          style={{ padding: 20, border: "1px solid var(--border-secondary)", borderRadius: 12, background: "var(--bg-primary)" }}
        >
          <Heading style={{ margin: 0, fontSize: 14, lineHeight: "20px", fontWeight: 600, color: "var(--text-primary)" }}>
            {title.replace(/\.$/, "")}
          </Heading>
          <p style={{ margin: "8px 0 0", fontSize: 14, lineHeight: "22px", color: "var(--text-secondary)" }}>{text}</p>
        </li>
      ))}
    </ul>
  );
}

/* The brand lockup, in the version that suits the current theme. The files
   live in public/brand; relative paths keep a hosted build working. */
function BrandLogo() {
  return (
    <div style={{ marginBottom: 32 }}>
      <style>{`
        .intro-logo { display: block; height: 48px; width: auto; margin: 0 auto; }
        .intro-logo-dark { display: none; }
        [data-theme="dark"] .intro-logo-light { display: none; }
        [data-theme="dark"] .intro-logo-dark { display: block; }
      `}</style>
      <img className="intro-logo intro-logo-light" src="brand/logo-lockup-on-light.png" alt="Fincaree" />
      <img className="intro-logo intro-logo-dark" src="brand/logo-lockup-on-dark.png" alt="Fincaree" />
    </div>
  );
}

function IntroductionPage() {
  return (
    <main style={{ maxWidth: 880, margin: "0 auto", padding: "24px 16px 64px", color: "var(--text-primary)" }}>
      <BrandLogo />
      <p
        style={{
          display: "block",
          width: "fit-content",
          margin: "0 auto 12px",
          padding: "4px 12px",
          border: "1px solid var(--border-brand-primary)",
          borderRadius: 999,
          fontSize: 12,
          lineHeight: "16px",
          fontWeight: 600,
          color: "var(--text-brand-primary)",
        }}
      >
        Version 2 (Optimized)
      </p>
      <h1 style={{ margin: 0, fontSize: 32, lineHeight: "40px", fontWeight: 700 }}>Welcome to the Fincaree Design System</h1>
      <p style={{ ...TEXT, fontSize: 16, lineHeight: "26px" }}>
        Fincaree is an AI-powered financial advisory platform. This design system is the shared foundation for its business (B2B) and
        customer (B2C) experiences: the colours, type, spacing, components and guidelines we use to build them.
      </p>
      <p style={{ ...TEXT, fontSize: 16, lineHeight: "26px" }}>
        An RIA advisor (Registered Investment Advisor) is simply a financial professional who helps people make decisions about their money.
      </p>

      <Section title="One system, two experiences">
        <Table
          head={["", "B2B platform", "B2C platform"]}
          rows={[
            ["For", "RIA Advisors and their teams", "Their customers"],
            ["Purpose", "Manage clients, leads, meetings, content and reports", "Understand and plan personal finances"],
            ["Key areas", "Home, clients, leads, opportunities, meetings, reports", "Financial summary, goals, assets, spending, risk"],
            [
              "Design focus",
              "Efficiency: scan, compare and act on large amounts of information",
              "Clarity: understand one’s own finances with confidence",
            ],
          ]}
        />
        <p style={TEXT}>
          Both share the same foundations and brand. What can differ is how much information a screen shows, how it’s laid out and how it
          speaks to the reader.
        </p>
      </Section>

      <Section title="Design principles">
        <Boxes
          heading="h3"
          items={[
            ["Clarity first.", "Numbers, status and next steps should be understood at a glance. If something needs explaining, simplify it."],
            ["Earn trust.", "Be accurate and predictable. Show where information comes from, and make important actions easy to review before they happen."],
            ["Consistent by default.", "The same thing should look and behave the same way everywhere."],
            ["Accessible to everyone.", "We aim for WCAG 2.1 AA: readable contrast, keyboard support and meaning that never relies on colour alone."],
            ["Purposeful AI.", "AI suggestions should be easy to recognise, check and change. Humans stay in control."],
          ]}
        />
      </Section>

      <Section title="What’s inside">
        <p style={TEXT}>
          <strong>Tokens</strong> are named design decisions, such as a colour, a spacing step or a corner radius. Fincaree uses a{" "}
          <strong>three-tier token architecture</strong>:
        </p>
        <Table
          head={["Tier", "What it holds", "Example"]}
          rows={[
            ["1. Primitives", "Raw values", "A specific shade of green or a number"],
            ["2. Semantic", "What a value is used for", "Brand background, primary text, page spacing"],
            ["3. Component", "Decisions for one component", "The background of a primary button"],
          ]}
        />
        <h3 style={{ margin: "24px 0 0", fontSize: 14, lineHeight: "20px", fontWeight: 600 }}>Why three tiers</h3>
        <Boxes
          items={[
            ["Change once, update everywhere.", "Update a shared value and every token that points to it follows."],
            ["Light and dark modes.", "Semantic tokens choose the value for each mode, so component names stay the same."],
            ["Consistency.", "Components draw from the same set of decisions instead of one-off values."],
            ["Clear intent.", "Names say what a value is for, which helps designers and developers choose the right one."],
            ["Safer changes.", "One component can be adjusted through its own tokens without changing the others."],
            ["Room to grow.", "New components, themes or products can build on the same foundation."],
          ]}
        />
        <p style={TEXT}>
          <strong>Components</strong> are reusable building blocks, including buttons, inputs, checkboxes, tabs, tags, avatars and data
          tables. Each comes with its variants and examples in Storybook.
        </p>
        <p style={TEXT}>
          <strong>Layout</strong> is built on a fixed navigation area and a flexible 12-column content grid.
        </p>
      </Section>

      <Section title="Sources of truth">
        <Table
          head={["Tool", "Use it to"]}
          rows={[
            ["Figma", "Design screens and look up the latest visual specifications"],
            ["Storybook", "Browse tokens, and try components in code"],
            ["Code", "Build products with React and TypeScript"],
          ]}
        />
        <p style={TEXT}>
          Figma is the visual source of truth. When Figma and code differ, raise it so the two can be brought back into line.
        </p>
      </Section>

      <Section title="Future updates">
        <p style={TEXT}>The design system is always evolving. These are planned next:</p>
        <Points
          items={[
            ["Component documentation:", "detailed guidelines for each component."],
            ["Code snippets:", "ready-to-copy code for each component, to paste and use."],
          ]}
        />
      </Section>
    </main>
  );
}

const meta = {
  title: "Introduction",
  parameters: { layout: "fullscreen", controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Introduction: Story = {
  render: () => <IntroductionPage />,
};
