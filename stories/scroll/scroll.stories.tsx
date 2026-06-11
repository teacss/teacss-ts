import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { ScrollDemo } from "./ScrollDemo";

const meta = {
  title: "rules/scroll",
  component: ScrollDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ScrollDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Scroll: Story = { name: "scroll", render: vocabRender("scroll", ScrollDemo) };
