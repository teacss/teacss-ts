import type { Meta, StoryObj } from "@storybook/react";
import { SvgDemo } from "./SvgDemo";

const meta = {
  title: "rules/svg/svg",
  component: SvgDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SvgDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
