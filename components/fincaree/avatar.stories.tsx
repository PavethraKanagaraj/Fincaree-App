import * as React from "react";
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

const onAddClick = fn().mockName("onAddClick");
import {
  Avatar,
  AvatarAddButton,
  AvatarGroup,
  AvatarLabelGroup,
  type AvatarLabelGroupSize,
  type AvatarSize,
  type AvatarStatus,
} from "./avatar";

/* Portraits from the Figma Avatar page ("Avatar user square/<name>" image
   styles), served locally from public/avatars so Chromatic runs are stable. */
const PEOPLE = [
  "Olivia Rhye",
  "Phoenix Baker",
  "Lana Steiner",
  "Demi Wilkinson",
  "Candice Wu",
  "Natali Craig",
  "Drew Cano",
  "Orlando Diggs",
  "Andi Lane",
  "Kate Morrison",
].map((name) => ({
  name,
  src: `/avatars/${name.toLowerCase().replace(" ", "-")}.jpg`,
}));

/* Separate portraits for the Group and Label group stories, so they don't repeat
   the faces used elsewhere on the page. Placeholder photos from randomuser.me,
   saved locally in public/avatars; replace with real portraits when available. */
const portrait = (name: string) => ({ name, src: `/avatars/${name.toLowerCase().replace(" ", "-")}.jpg` });
const GROUP_PEOPLE = [
  "Hana Mori", "Tomas Reyes", "Priya Nair", "Marcus Bell", "Sofia Marin",
  "Daniel Ortiz", "Chloe Dubois", "Arjun Mehta", "Ines Alvarez", "Kofi Mensah",
].map(portrait);
const LABEL_PEOPLE = ["Zara Whitfield", "Leo Brandt", "Nadia Karim", "Owen Parker"].map(portrait);

const SIZES: AvatarSize[] = ["xs", "sm", "md", "lg", "xl", "2xl"];
const onClick = fn().mockName("onClick");

type Content = "Photo" | "Initials" | "Placeholder";
type Args = {
  size: AvatarSize;
  content: Content;
  alt: string;
  initials: string;
  indicator: "none" | AvatarStatus | "verified";
  interactive: boolean;
};

const meta = {
  title: "Components/Avatar",
  component: Avatar,
  parameters: {
    docs: {
      description: {
        component:
          "Figma: Avatar (9971:35607) — Size × Placeholder × Text × Status icon, plus Group, Label group, Add button and Interactive. Pass `alt` (the person's name): it becomes the photo's alt text, or the avatar's accessible name when there's no photo. Leave it out only when the name is printed beside the avatar. `interactive` renders a `<button>` with hover/active overlay and a focus ring. Colours come from the `--avatar-*` tokens.",
      },
    },
  },
  args: {
    size: "md",
    content: "Initials",
    alt: "Olivia Rhye",
    initials: "OR",
    indicator: "none",
    interactive: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: SIZES },
    content: {
      control: "inline-radio",
      options: ["Photo", "Initials", "Placeholder"],
      description: "Figma Placeholder / Text properties",
    },
    alt: { control: "text", description: "The person's name" },
    initials: { control: "text", if: { arg: "content", eq: "Initials" } },
    indicator: {
      control: "select",
      options: ["none", "online", "offline", "away", "busy", "verified"],
      name: "indicator (Figma Status icon)",
    },
    interactive: { control: "boolean" },
  },
  render: ({ content, indicator, interactive, ...args }: Args) => (
    <Avatar
      size={args.size}
      alt={args.alt || undefined}
      src={content === "Photo" ? PEOPLE[0].src : undefined}
      initials={content === "Initials" ? args.initials : undefined}
      status={
        indicator === "none" || indicator === "verified" ? undefined : indicator
      }
      verified={indicator === "verified"}
      interactive={interactive}
      onClick={interactive ? onClick : undefined}
    />
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Initials: Story = {};
export const Photo: Story = { args: { content: "Photo" } };
export const Placeholder: Story = { args: { content: "Placeholder" } };
export const Online: Story = {
  name: "Online indicator",
  args: { content: "Photo", indicator: "online" },
};
export const Verified: Story = {
  args: { content: "Photo", indicator: "verified" },
};
/** A profile-menu trigger — tab to it to see the focus ring. */
export const Interactive: Story = {
  args: { content: "Photo", interactive: true, alt: "Account menu" },
};

/* ── Group ── */

export const Group: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {(["xs", "sm", "md"] as const).map((size, row) => (
        <AvatarGroup
          key={size}
          size={size}
          overflow={5}
          aria-label={`Advisors on this account (${size})`}
          action={<AvatarAddButton size={size} tooltip="Add advisor" />}
        >
          {/* Each row starts on a different face, so the sizes don't all repeat the same portraits. */}
          {[...GROUP_PEOPLE.slice(row * 3), ...GROUP_PEOPLE.slice(0, row * 3)].map((p) => (
            <Avatar key={p.name} size={size} src={p.src} alt={p.name} />
          ))}
        </AvatarGroup>
      ))}
    </div>
  ),
};

/* ── Label group ── */

const LABEL_SIZES: { size: AvatarLabelGroupSize; avatar: AvatarSize }[] = [
  { size: "sm", avatar: "sm" },
  { size: "md", avatar: "md" },
  { size: "lg", avatar: "lg" },
  { size: "xl", avatar: "xl" },
];

export const LabelGroup: Story = {
  name: "Label group",
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {LABEL_SIZES.map(({ size, avatar }, i) => (
        <AvatarLabelGroup
          key={size}
          size={size}
          avatar={
            <Avatar
              size={avatar}
              src={LABEL_PEOPLE[i].src}
              alt=""
              status={i === 1 ? "online" : undefined}
              verified={i === 2}
            />
          }
          name={LABEL_PEOPLE[i].name}
          subtitle={`${LABEL_PEOPLE[i].name.split(" ")[0].toLowerCase()}@fincaree.com`}
        />
      ))}
    </div>
  ),
};

/* ── Add button ── */

export const AddButton: Story = {
  name: "Add button",
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      {(["xs", "sm", "md"] as const).map((size) => (
        <AvatarAddButton key={size} size={size} tooltip="Add advisor" />
      ))}
      {(["xs", "sm", "md"] as const).map((size) => (
        <AvatarAddButton
          key={`d-${size}`}
          size={size}
          aria-label="Add advisor (limit reached)"
          disabled
        />
      ))}
    </div>
  ),
};

/* ── Matrix (visual regression coverage for Chromatic) ──
   Hover, active and focus need a pointer or keyboard; every static state
   is here. */

const cell = {
  padding: "8px 20px 8px 0",
  fontSize: 12,
  color: "var(--text-tertiary)",
  textAlign: "left",
  verticalAlign: "middle",
} as const;

const ROWS: {
  label: string;
  props: (s: AvatarSize) => ComponentProps<typeof Avatar>;
}[] = [
  { label: "Photo", props: () => ({ src: PEOPLE[1].src, alt: "Phoenix Baker" }) },
  { label: "Initials", props: () => ({ initials: "OR", alt: "Olivia Rhye" }) },
  { label: "Placeholder", props: () => ({ alt: "Unknown client" }) },
  {
    label: "Photo · online",
    props: () => ({ src: PEOPLE[2].src, alt: "Lana Steiner", status: "online" }),
  },
  {
    label: "Initials · online",
    props: () => ({ initials: "OR", alt: "Olivia Rhye", status: "online" }),
  },
  {
    label: "Placeholder · online",
    props: () => ({ alt: "Unknown client", status: "online" }),
  },
  {
    label: "Photo · verified",
    props: () => ({ src: PEOPLE[3].src, alt: "Demi Wilkinson", verified: true }),
  },
];

export const Matrix: Story = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      <table style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th scope="col" style={{ ...cell, fontWeight: 600 }}>
              Content · indicator
            </th>
            {SIZES.map((s) => (
              <th key={s} scope="col" style={{ ...cell, fontWeight: 600 }}>
                {s}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.label}>
              <th scope="row" style={{ ...cell, fontWeight: 600 }}>
                {r.label}
              </th>
              {SIZES.map((s) => (
                <td key={s} style={cell}>
                  <Avatar size={s} {...r.props(s)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <span style={{ ...cell, fontWeight: 600 }}>Status</span>
        {(["online", "offline", "away", "busy"] as const).map((st) => (
          <Avatar
            key={st}
            size="lg"
            src={PEOPLE[4].src}
            alt={`Candice Wu, ${st}`}
            status={st}
          />
        ))}
      </div>
    </div>
  ),
};

/* ── Initials colours (Figma Color) ── */
const COLORS = ["neutral", "primary", "positive", "negative", "notice", "info"] as const;

export const InitialsColors: Story = {
  name: "Initials colours",
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {COLORS.map((c) => (
        <div key={c} style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ width: 80, fontSize: 12, color: "var(--text-tertiary)" }}>{c}</span>
          {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
            <Avatar key={size} size={size} initials="OR" color={c} alt="Olivia Rhye" />
          ))}
        </div>
      ))}
    </div>
  ),
};

/* ── Add button: Size × State (Figma Avatars/add button, 9971:37161) ── */
export const AddButtonStates: Story = {
  name: "Add button states",
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "96px repeat(3, 56px)", gap: "16px 24px", alignItems: "center" }}>
      <span />
      {(["xs", "sm", "md"] as const).map((s) => (
        <span key={s} style={{ fontSize: 12, color: "var(--text-tertiary)" }}>{s}</span>
      ))}
      {(
        [
          { label: "Default", props: {} },
          { label: "Hover", props: { "data-hover-preview": "", tooltip: "Add user", tooltipOpen: true } },
          { label: "Focus", props: { "data-focus-preview": "" } },
          { label: "Disabled", props: { disabled: true } },
        ] as const
      ).map((row) => (
        <React.Fragment key={row.label}>
          <span style={{ fontSize: 12, color: "var(--text-tertiary)" }}>{row.label}</span>
          {(["xs", "sm", "md"] as const).map((s) => (
            <AvatarAddButton key={s} size={s} aria-label={`Add ${row.label} ${s}`} {...(row.props as Record<string, unknown>)} />
          ))}
        </React.Fragment>
      ))}
    </div>
  ),
};

/* ── Add button: interactive (click adds a person to the group) ── */
const PEOPLE_INITIALS = ["OR", "LB", "NK", "OP", "ZW"];

export const AddButtonInteractive: Story = {
  name: "Add button (interactive)",
  parameters: { controls: { disable: true } },
  render: () => {
    const [count, setCount] = React.useState(3);
    const onAdd = () => {
      onAddClick(count);
      setCount((n) => Math.min(n + 1, PEOPLE_INITIALS.length));
    };
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
        <AvatarGroup
          size="md"
          action={<AvatarAddButton size="md" tooltip="Add user" onClick={onAdd} disabled={count >= PEOPLE_INITIALS.length} />}
        >
          {PEOPLE_INITIALS.slice(0, count).map((initials) => (
            <Avatar key={initials} size="md" initials={initials} alt={initials} />
          ))}
        </AvatarGroup>
        <span style={{ fontSize: 12, color: "var(--text-tertiary)" }}>
          {count} of {PEOPLE_INITIALS.length} added. Click + to add.
        </span>
      </div>
    );
  },
};
