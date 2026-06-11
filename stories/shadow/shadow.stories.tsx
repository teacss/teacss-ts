import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { ShadowDemo } from "./ShadowDemo";

const meta = {
  title: "rules/shadow",
  component: ShadowDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ShadowDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Shadow: Story = { name: "shadow", render: vocabRender("shadow", ShadowDemo) };
