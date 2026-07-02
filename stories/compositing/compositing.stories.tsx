import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/compositing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Opacity: Story = { name: "opacity", render: propRender("compositing", "opacity") };
export const MixBlendMode: Story = { name: "mix-blend-mode", render: propRender("compositing", "mix-blend-mode") };
export const BackgroundBlendMode: Story = { name: "background-blend-mode", render: propRender("compositing", "background-blend-mode") };
export const Isolation: Story = { name: "isolation", render: propRender("compositing", "isolation") };
