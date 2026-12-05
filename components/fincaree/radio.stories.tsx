import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Radio } from "./radio";

const meta = {
  title: "Components/Radio",
  component: Radio,
  parameters: {
    docs: {
      description: {
        component:
          "Figma: Radio base (13621:3595, page checkbox & radio button) — Checked × Size (sm, md) × State (Default, Hover, Pressed, Disabled). Give each radio the same `name` to group them. Pass `children` to label it, or an `aria-label`.",
      },
    },
  },
  args: {
    name: "radio-demo",
    size: "md",
    checked: false,
    disabled: false,
    children: "Monthly",
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {};
export const Checked: Story = { args: { checked: true, defaultChecked: undefined, onChange: () => {} } };
export const Small: Story = { args: { size: "sm" } };
export const Disabled: Story = { args: { disabled: true } };
export const DisabledChecked: Story = { args: { disabled: true, checked: true, onChange: () => {} } };

/* ── Matrix: Size × state, the same layout as the Figma Radio base ── */

const ROWS: { label: string; size: "sm" | "md"; disabled: boolean }[] = [
  { label: "md · default", size: "md", disabled: false },
  { label: "md · disabled", size: "md", disabled: true },
  { label: "sm · default", size: "sm", disabled: false },
  { label: "sm · disabled", size: "sm", disabled: true },
];
const cell = { padding: "8px 24px 8px 0", fontSize: 12, color: "var(--text-tertiary)", textAlign: "left" } as const;

export const Matrix: Story = {
  render: () => (
    <table style={{ borderCollapse: "collapse" }}>
      <thead>
        <tr>
          <th style={cell}>Size · state</th>
          <th style={cell}>Unchecked</th>
          <th style={cell}>Checked</th>
        </tr>
      </thead>
      <tbody>
        {ROWS.map((r) => (
          <tr key={r.label}>
            <td style={cell}>{r.label}</td>
            <td style={{ padding: "8px 24px 8px 0" }}>
              <Radio name={`m-${r.label}-u`} size={r.size} disabled={r.disabled} aria-label="Unchecked" />
            </td>
            <td style={{ padding: "8px 24px 8px 0" }}>
              <Radio name={`m-${r.label}-c`} size={r.size} disabled={r.disabled} checked onChange={() => {}} aria-label="Checked" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
  parameters: { layout: "padded" },
};
