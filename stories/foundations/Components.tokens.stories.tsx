import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import source from "../../design-system/figma_jsons/tokens/components.json";
import type { ReactNode } from "react";
import { TokenPage, type Token } from "./_tokens";
import { IconSizePreview } from "./_previews";

/* The Figma Components collection (optimized-DS-Master-File): Light and Dark
   values, and the variable each one points to. */

const TOKENS = source.tokens as Token[];

function Page({ prefix, heading, preview }: { prefix: string; heading: string; preview?: ReactNode }) {
  return <TokenPage tokens={TOKENS} preview={preview} prefix={prefix} heading={heading} description={`Component tokens under ${prefix}/.`} />;
}

const meta = {
  title: "Tokens/Components",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "The Figma **Components** collection (1,052 variables) with Light and Dark modes. Each value shows the variable it points to.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Avatar: Story = {
  name: "Avatar",
  render: () => <Page prefix="avatar" heading="Avatar" />,
};

export const Badge: Story = {
  name: "Badge",
  render: () => <Page prefix="badge" heading="Badge" />,
};

export const Button: Story = {
  name: "Button",
  render: () => <Page prefix="button" heading="Button" />,
};

export const ButtonGroup: Story = {
  name: "Button Group",
  render: () => <Page prefix="buttongroup" heading="Button Group" />,
};

export const Checkbox: Story = {
  name: "Checkbox",
  render: () => <Page prefix="checkbox" heading="Checkbox" />,
};

export const Dropdown: Story = {
  name: "Dropdown",
  render: () => <Page prefix="dropdown" heading="Dropdown" />,
};

export const IconTokens: Story = {
  name: "Icon",
  render: () => <Page prefix="icon" heading="Icon" preview={<IconSizePreview />} />,
};

export const Input: Story = {
  name: "Input",
  render: () => <Page prefix="input" heading="Input" />,
};

export const ListItem: Story = {
  name: "List Item",
  render: () => <Page prefix="list item" heading="List Item" />,
};

export const Radio: Story = {
  name: "Radio",
  render: () => <Page prefix="radio" heading="Radio" />,
};

export const SegmentControl: Story = {
  name: "Segment Control",
  render: () => <Page prefix="segmentcontrol" heading="Segment Control" />,
};

export const Switch: Story = {
  name: "Switch",
  render: () => <Page prefix="switch" heading="Switch" />,
};

export const Tabs: Story = {
  name: "Tabs",
  render: () => <Page prefix="tabs" heading="Tabs" />,
};

export const Tag: Story = {
  name: "Tag",
  render: () => <Page prefix="tag" heading="Tag" />,
};
