import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { FontsDemo } from "./FontsDemo";

const meta = {
  title: "rules/fonts",
  component: FontsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof FontsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Fonts: Story = { name: "fonts", render: vocabRender("fonts", FontsDemo) };
