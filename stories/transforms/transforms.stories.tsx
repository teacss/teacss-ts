import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { TransformsDemo } from "./TransformsDemo";

const meta = {
  title: "rules/transforms",
  component: TransformsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TransformsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Transforms: Story = { name: "transforms", render: vocabRender("transforms", TransformsDemo) };
