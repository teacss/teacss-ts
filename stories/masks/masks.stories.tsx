import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { MasksDemo } from "./MasksDemo";

const meta = {
  title: "rules/masks",
  component: MasksDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof MasksDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Masks: Story = { name: "masks", render: vocabRender("masks", MasksDemo) };
