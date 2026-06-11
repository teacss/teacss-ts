import type { Meta, StoryObj } from "@storybook/react";
import { InteractivityDemo } from "./InteractivityDemo";

const meta = {
  title: "rules/interactivity/interactivity",
  component: InteractivityDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof InteractivityDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
