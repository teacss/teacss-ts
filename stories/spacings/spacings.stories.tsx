import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { SpacingsDemo } from "./SpacingsDemo";

const meta = {
  title: "rules/spacings",
  component: SpacingsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SpacingsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(SpacingsDemo) };
export const Padding: Story = { name: "padding", render: propRender("spacings", "padding") };
export const Margin: Story = { name: "margin", render: propRender("spacings", "margin") };
export const Space: Story = { name: "space", render: propRender("spacings", "space") };
