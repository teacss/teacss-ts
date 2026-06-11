import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { FlexboxDemo } from "./FlexboxDemo";

const meta = {
  title: "rules/flexbox",
  component: FlexboxDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof FlexboxDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Flexbox: Story = { name: "flexbox", render: vocabRender("flexbox", FlexboxDemo) };
