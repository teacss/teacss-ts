import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { SpacingsDemo } from "./SpacingsDemo";

const meta = {
  title: "rules/spacings",
  component: SpacingsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SpacingsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Spacings: Story = { name: "spacings", render: vocabRender("spacings", SpacingsDemo) };
