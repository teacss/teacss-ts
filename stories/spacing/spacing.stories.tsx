import type { Meta, StoryObj } from "@storybook/react";
import { MarginDemo, PaddingDemo, SpaceDemo } from "./SpacingDemo";

const meta = {
  title: "standard rules/spacing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padding: Story = { name: "padding", render: () => <PaddingDemo /> };
export const Margin: Story = { name: "margin", render: () => <MarginDemo /> };
export const Space: Story = { name: "space", render: () => <SpaceDemo /> };
