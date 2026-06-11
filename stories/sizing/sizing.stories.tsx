import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { SizingDemo } from "./SizingDemo";

const meta = {
  title: "rules/sizing",
  component: SizingDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SizingDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Sizing: Story = { name: "sizing", render: vocabRender("sizing", SizingDemo) };
