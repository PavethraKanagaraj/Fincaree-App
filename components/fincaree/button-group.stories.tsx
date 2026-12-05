import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowLeft, ArrowRight, Columns3, LayoutGrid, List, Plus } from "lucide-react";
import { ButtonGroup, type ButtonGroupColor, type ButtonGroupHierarchy, type ButtonGroupOption } from "./button-group";

/* Icons follow the icon system: MD (20px) at Regular (1.5), as in Figma. */
const ICON = (C: typeof Plus) => <C size={20} strokeWidth={1.5} />;

const TEXT: ButtonGroupOption[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

const meta = {
  title: "Components/Button Group",
  component: ButtonGroup,
  parameters: {
    docs: {
      description: {
        component:
          "Figma: optimized-DS-Master-File, page button Group (9971:2269). Variant (hierarchy × colour), State (disabled, loading) and Category (label, leading icon, icon only) per the ButtonGroup set; segment Position (left, middle, right, single) comes from the order. Selected segments use the colour's Primary style. Colours come from the buttongroup/* tokens.",
      },
    },
  },
  args: {
    options: TEXT,
    defaultValue: "week",
    hierarchy: "secondary",
    color: "brand",
    disabled: false,
    loading: false,
    "aria-label": "Period",
  },
  argTypes: {
    hierarchy: { control: "inline-radio", options: ["primary", "secondary", "tertiary"] },
    color: { control: "inline-radio", options: ["brand", "destructive", "positive", "white"] },
  },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Text: Story = {};

export const LeadingIcon: Story = {
  args: {
    options: [
      { value: "list", label: "List", icon: ICON(List) },
      { value: "grid", label: "Grid", icon: ICON(LayoutGrid) },
      { value: "columns", label: "Columns", icon: ICON(Columns3) },
    ],
    defaultValue: "grid",
  },
};

export const IconOnly: Story = {
  args: {
    options: [
      { value: "prev", icon: ICON(ArrowLeft), "aria-label": "Previous" },
      { value: "add", icon: ICON(Plus), "aria-label": "Add" },
      { value: "next", icon: ICON(ArrowRight), "aria-label": "Next" },
    ],
    defaultValue: "add",
    "aria-label": "Actions",
  },
};

export const Primary: Story = { args: { hierarchy: "primary" } };
export const Tertiary: Story = { args: { hierarchy: "tertiary" } };
export const Destructive: Story = { args: { color: "destructive", hierarchy: "primary" } };
export const Positive: Story = { args: { color: "positive", hierarchy: "secondary" } };
export const White: Story = {
  args: { color: "white", hierarchy: "secondary" },
  parameters: { backgrounds: { default: "dark" } },
};

export const Disabled: Story = { args: { disabled: true } };
export const Loading: Story = { args: { loading: true } };

export const DisabledOption: Story = {
  args: {
    options: [
      { value: "day", label: "Day" },
      { value: "week", label: "Week", disabled: true },
      { value: "month", label: "Month" },
    ],
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [page, setPage] = useState("2");
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
        <ButtonGroup
          {...args}
          aria-label="Select page"
          options={["1", "2", "3", "4", "5"].map((p) => ({ value: p, label: p }))}
          value={page}
          onChange={(v) => {
            setPage(v);
            args.onChange?.(v);
          }}
        />
        <span style={{ fontSize: 12, color: "var(--text-tertiary)" }}>Page {page} of 5</span>
      </div>
    );
  },
};

/* ── Matrix: hierarchy × colour, with the static states ── */

const HIERARCHIES: ButtonGroupHierarchy[] = ["primary", "secondary", "tertiary"];
const COLORS: ButtonGroupColor[] = ["brand", "destructive", "positive", "white"];
const cell = { padding: "8px 24px 8px 0", fontSize: 12, color: "var(--text-tertiary)", textAlign: "left" } as const;

export const Matrix: Story = {
  render: () => (
    <table style={{ borderCollapse: "collapse" }}>
      <thead>
        <tr>
          <th style={cell}>Hierarchy · colour</th>
          {COLORS.map((c) => (
            <th key={c} style={cell}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {HIERARCHIES.map((h) => (
          <tr key={h}>
            <td style={cell}>{h}</td>
            {COLORS.map((c) => (
              <td key={c} style={{ padding: "8px 24px 8px 0" }}>
                <ButtonGroup
                  hierarchy={h}
                  color={c}
                  defaultValue="week"
                  aria-label={`${h} ${c}`}
                  options={TEXT}
                />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
  parameters: { layout: "padded" },
};

export const AllStates: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
      <ButtonGroup aria-label="Default" defaultValue="week" options={TEXT} />
      <ButtonGroup aria-label="Disabled" disabled defaultValue="week" options={TEXT} />
      <ButtonGroup aria-label="Loading" loading defaultValue="week" options={TEXT} />
    </div>
  ),
};
