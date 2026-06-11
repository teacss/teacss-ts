import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { ScreenReadersDemo } from "./ScreenReadersDemo";

const meta = {
  title: "rules/accessibility",
  component: ScreenReadersDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ScreenReadersDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Accessibility: Story = { name: "accessibility", render: vocabRender("accessibility", ScreenReadersDemo) };
