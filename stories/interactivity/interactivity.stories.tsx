import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { InteractivityDemo } from "./InteractivityDemo";

const meta = {
  title: "rules/interactivity",
  component: InteractivityDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof InteractivityDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Interactivity: Story = { name: "interactivity", render: vocabRender("interactivity", InteractivityDemo) };
