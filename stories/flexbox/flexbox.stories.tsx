import type { Meta, StoryObj } from "@storybook/react";
import { FlexboxDemo } from "./FlexboxDemo";

const meta = {
  title: "rules/flexbox/flexbox",
  component: FlexboxDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof FlexboxDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
