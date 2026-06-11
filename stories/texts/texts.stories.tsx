import type { Meta, StoryObj } from "@storybook/react";
import { TextsDemo } from "./TextsDemo";

const meta = {
  title: "rules/texts",
  component: TextsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TextsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Texts: Story = { name: "texts" };
