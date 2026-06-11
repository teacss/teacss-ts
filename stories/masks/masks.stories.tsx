import type { Meta, StoryObj } from "@storybook/react";
import { MasksDemo } from "./MasksDemo";

const meta = {
  title: "rules/masks/masks",
  component: MasksDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof MasksDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
