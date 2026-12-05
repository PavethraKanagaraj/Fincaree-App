import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import source from "../../design-system/figma_jsons/tokens/semantics.json";
import type { ReactNode } from "react";
import { TokenPage, type Token } from "./_tokens";
import { GridPreview } from "./_layout";
import { CornerRadiusPreview, ShadowPreview, SemanticOverlayPreview, SizePreview, SpacingPreview, TypographyPreview, ZIndexPreview } from "./_previews";

/* The Figma Semantic collection (optimized-DS-Master-File): Light and Dark
   values, and the variable each one points to. These pages show Figma only;
   they do not compare with app CSS, which still uses the earlier token names. */

const TOKENS = source.tokens as Token[];

function Page(props: { prefix: string; heading: string; description: string; preview?: ReactNode }) {
  return <TokenPage tokens={TOKENS} {...props} />;
}

const meta = {
  title: "Tokens/Semantics",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "The Figma **Semantic** collection (502 token variables) with Light and Dark modes. Each value shows the variable it points to.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Text: Story = {
  name: "Text",
  render: () => <Page prefix="color/text" heading="Text" description="Text colors by role." />,
};

export const Background: Story = {
  name: "Background",
  render: () => <Page prefix="color/background" heading="Background" description="Surface and fill colors." />,
};

export const Border: Story = {
  name: "Border",
  render: () => <Page prefix="color/border" heading="Border" description="Border and divider colors." />,
};

export const FocusRing: Story = {
  name: "Focus Ring",
  render: () => <Page prefix="color/focus_ring" heading="Focus Ring" description="Focus ring border and halo colors." />,
};

export const Foreground: Story = {
  name: "Foreground",
  render: () => <Page prefix="color/foreground" heading="Foreground" description="Foreground colors." />,
};

export const Icon: Story = {
  name: "Icon",
  render: () => <Page prefix="color/icon" heading="Icon" description="Icon colors." />,
};

export const Overlay: Story = {
  name: "Overlay",
  render: () => <Page prefix="color/overlay" heading="Overlay" description="Translucent washes and scrims." preview={<SemanticOverlayPreview />} />,
};

export const Chart: Story = {
  name: "Chart",
  render: () => <Page prefix="color/chart" heading="Chart" description="Data visualisation colors." />,
};

export const Sidebar: Story = {
  name: "Sidebar",
  render: () => <Page prefix="color/sidebar" heading="Sidebar" description="Sidebar colors." />,
};

export const Typography: Story = {
  name: "Typography",
  render: () => <Page prefix="font" heading="Typography" description="Font family, size, weight, line height and letter spacing." preview={<TypographyPreview />} />,
};

export const Spacing: Story = {
  name: "Spacing",
  render: () => <Page prefix="spacing" heading="Spacing" description="Spacing scale." preview={<SpacingPreview />} />,
};

export const Size: Story = {
  name: "Size",
  render: () => <Page prefix="size" heading="Size" description="Size scale." preview={<SizePreview />} />,
};

export const CornerRadius: Story = {
  name: "Corner Radius",
  render: () => <Page prefix="corner_radius" heading="Corner Radius" description="Corner radius scale." preview={<CornerRadiusPreview />} />,
};

export const Shadow: Story = {
  name: "Shadow",
  render: () => <Page prefix="shadow" heading="Shadow" description="Shadow layers: elevation and focus ring." preview={<ShadowPreview />} />,
};

export const ZIndex: Story = {
  name: "Z Index",
  render: () => <Page prefix="z_index" heading="Z Index" description="Stacking order." preview={<ZIndexPreview />} />,
};

export const Grid: Story = {
  name: "Grid",
  render: () => (
    <Page prefix="grid" heading="Grid" description="Columns, gutter, page margins and widths, app shell sizes and breakpoints." preview={<GridPreview />} />
  ),
};
