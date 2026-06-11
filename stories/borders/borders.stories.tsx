import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { BordersDemo } from "./BordersDemo";

const meta = {
  title: "rules/borders",
  component: BordersDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof BordersDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Borders: Story = { name: "borders", render: vocabRender("borders", BordersDemo) };
