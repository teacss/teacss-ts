import type { Meta, StoryObj } from "@storybook/react";
import { TypographyDemo } from "./TypographyDemo";

const meta = {
  title: "rules/typography/typography",
  component: TypographyDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TypographyDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
