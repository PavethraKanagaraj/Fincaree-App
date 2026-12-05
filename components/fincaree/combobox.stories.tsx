import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { User } from "lucide-react";
import { ComboboxSearch, ComboboxTags, type ComboboxOption } from "./combobox";

const AvatarDot = () => (
  <span className="fc-select-item-avatar" aria-hidden="true">
    <svg viewBox="0 0 16 16" width="16" height="16">
      <circle cx="8" cy="8" r="8" fill="var(--color-brand-100)" />
      <circle cx="8" cy="6.2" r="2.8" fill="var(--color-brand-500)" />
      <path d="M2.6 14.2a5.6 5.6 0 0 1 10.8 0A8 8 0 0 1 2.6 14.2Z" fill="var(--color-brand-500)" />
    </svg>
  </span>
);
const IconLead = () => (
  <span className="fc-select-item-leading" aria-hidden="true"><User strokeWidth={1.5} /></span>
);

const PEOPLE = [
  { value: "phoenix", label: "Phoenix Baker", secondary: "@phoenix" },
  { value: "olivia", label: "Olivia Rhye", secondary: "@olivia" },
  { value: "lana", label: "Lana Steiner", secondary: "@lana" },
  { value: "demi", label: "Demi Wilkinson", secondary: "@demi" },
  { value: "candice", label: "Candice Wu", secondary: "@candice", disabled: true },
];
const withLeading = (leading?: React.ReactNode): ComboboxOption[] =>
  PEOPLE.map((p) => ({ ...p, leading, chipLabel: p.label.split(" ")[0] }));

const meta = {
  title: "Components/Combobox",
  component: ComboboxSearch,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Figma: Dropdowns/select (9971:33409), menu rows from _Select menu item (9971:33106): Type (Default | Icon leading | Avatar leading | Checkbox) × Selected × State (Default | Hover | Disabled). Search is single-select; Tags is multiple with chips. Typing filters the list; ⌘K / Ctrl+K focuses the field.",
      },
    },
  },
  args: { options: withLeading(), label: "Team member", required: true, hint: "This is a hint text to help user.", placeholder: "Search", shortcut: "⌘K" },
} satisfies Meta<typeof ComboboxSearch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Search: Story = {
  render: (args) => <div style={{ width: 320, minHeight: 360 }}><ComboboxSearch {...args} /></div>,
};

export const Tags: Story = {
  render: (args) => {
    const [value, setValue] = React.useState<string[]>(["olivia"]);
    return (
      <div style={{ width: 400, minHeight: 360 }}>
        <ComboboxTags options={args.options} label={args.label} required={args.required} hint={args.hint} placeholder={args.placeholder} shortcut={args.shortcut} value={value} onValueChange={setValue} />
      </div>
    );
  },
};

/* Menu item Type × state, each menu held open: the rows show Default,
   Selected (Olivia), Hover (highlight on arrow keys / pointer) and Disabled (Candice). */
export const ItemTypes: Story = {
  name: "Item types",
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 320px)", gap: 40, minHeight: 420 }}>
      {(
        [
          { title: "Default", options: withLeading(), checkbox: false },
          { title: "Icon leading", options: withLeading(<IconLead />), checkbox: false },
          { title: "Avatar leading", options: withLeading(<AvatarDot />), checkbox: false },
          { title: "Checkbox", options: withLeading(), checkbox: true },
        ] as const
      ).map((t) => (
        <div key={t.title}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-tertiary)", marginBottom: 8 }}>{t.title}</div>
          <ComboboxSearch
            options={[...t.options]}
            checkbox={t.checkbox}
            defaultValue="olivia"
            shortcut="⌘K"
            open
            onOpenChange={() => {}}
          />
        </div>
      ))}
    </div>
  ),
};
