import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { TypographyDemo } from "./TypographyDemo";

const meta = {
  title: "rules/typography",
  component: TypographyDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TypographyDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Typography: Story = { name: "typography", render: vocabRender("typography", TypographyDemo) };
