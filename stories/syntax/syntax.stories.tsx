import type { Meta, StoryObj } from "@storybook/react";
import { SyntaxReference } from "./SyntaxReference";

// Standalone reference (under bases/): the editor token-highlighting design,
// every token kind colored by the real language-service tokenizer.
const meta = {
  title: "bases/Syntax",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Syntax: Story = { name: "syntax", render: () => <SyntaxReference /> };
