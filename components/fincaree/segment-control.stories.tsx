import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CalendarDays, Clock, LayoutGrid, List, TrendingUp } from "lucide-react";
import { SegmentControl, type SegmentControlOption, type SegmentControlSize } from "./segment-control";

const TEXT: SegmentControlOption[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const iconSvg = (C: typeof Clock) => <C strokeWidth={1.5} />;

const meta = {
  title: "Components/Segment Control",
  component: SegmentControl,
  parameters: {
    docs: {
      description: {
        component:
          "Figma: optimized-DS-Master-File, page segment Control (14014:3707). Segment Item (Size × State, Label, Icon) inside a track. Size: sm (Small), md (Medium), lg (Large). Selected segment = Active. Colours come from the segmentcontrol/* tokens.",
      },
    },
  },
  args: {
    options: TEXT,
    defaultValue: "weekly",
    size: "md",
    disabled: false,
    "aria-label": "Period",
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof SegmentControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { size: "sm" } };
export const Large: Story = { args: { size: "lg" } };

export const WithIcons: Story = {
  args: {
    options: [
      { value: "calendar", label: "Calendar", icon: iconSvg(CalendarDays) },
      { value: "clock", label: "Clock", icon: iconSvg(Clock) },
      { value: "trend", label: "Trend", icon: iconSvg(TrendingUp) },
    ],
    defaultValue: "clock",
  },
};

export const IconOnly: Story = {
  args: {
    options: [
      { value: "grid", icon: iconSvg(LayoutGrid), "aria-label": "Grid" },
      { value: "list", icon: iconSvg(List), "aria-label": "List" },
    ],
    defaultValue: "list",
    "aria-label": "View",
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const DisabledOption: Story = {
  args: {
    options: [
      { value: "daily", label: "Daily" },
      { value: "weekly", label: "Weekly", disabled: true },
      { value: "monthly", label: "Monthly" },
    ],
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [range, setRange] = useState("weekly");
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
        <SegmentControl
          {...args}
          value={range}
          onChange={(v) => {
            setRange(v);
            args.onChange?.(v);
          }}
        />
        <span style={{ fontSize: 12, color: "var(--text-tertiary)" }}>Showing: {range}</span>
      </div>
    );
  },
};

export const AllSizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
      {(["sm", "md", "lg"] as SegmentControlSize[]).map((s) => (
        <SegmentControl key={s} {...args} size={s} defaultValue="weekly" aria-label={`Size ${s}`} />
      ))}
    </div>
  ),
};
