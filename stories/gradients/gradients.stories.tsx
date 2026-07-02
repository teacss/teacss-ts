import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/gradients",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BgLinear: Story = { name: "bg-linear", render: propRender("gradients", "bg-linear") };
export const BgRadial: Story = { name: "bg-radial", render: propRender("gradients", "bg-radial") };
export const BgConic: Story = { name: "bg-conic", render: propRender("gradients", "bg-conic") };
export const BgFrom: Story = { name: "bg-from", render: propRender("gradients", "bg-from") };
export const BgVia: Story = { name: "bg-via", render: propRender("gradients", "bg-via") };
export const BgTo: Story = { name: "bg-to", render: propRender("gradients", "bg-to") };
export const BorderLinear: Story = { name: "border-linear", render: propRender("gradients", "border-linear") };
export const BorderRadial: Story = { name: "border-radial", render: propRender("gradients", "border-radial") };
export const BorderConic: Story = { name: "border-conic", render: propRender("gradients", "border-conic") };
export const BorderFrom: Story = { name: "border-from", render: propRender("gradients", "border-from") };
export const BorderVia: Story = { name: "border-via", render: propRender("gradients", "border-via") };
export const BorderTo: Story = { name: "border-to", render: propRender("gradients", "border-to") };
