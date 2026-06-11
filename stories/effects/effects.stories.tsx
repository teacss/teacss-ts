import type { Meta, StoryObj } from "@storybook/react";
import { EffectsDemo } from "./EffectsDemo";

const meta = {
  title: "rules/effects",
  component: EffectsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof EffectsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Effects: Story = { name: "effects" };
