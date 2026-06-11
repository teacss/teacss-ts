import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { SvgDemo } from "./SvgDemo";

const meta = {
  title: "rules/svg",
  component: SvgDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SvgDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Svg: Story = { name: "svg", render: vocabRender("svg", SvgDemo) };
