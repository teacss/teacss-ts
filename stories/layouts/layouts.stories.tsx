import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { LayoutsDemo } from "./LayoutsDemo";

const meta = {
  title: "rules/layouts",
  component: LayoutsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof LayoutsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Layouts: Story = { name: "layouts", render: vocabRender("layouts", LayoutsDemo) };
