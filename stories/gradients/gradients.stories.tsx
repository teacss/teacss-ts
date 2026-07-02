import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BgConicDemo, BgFromDemo, BgLinearDemo, BgRadialDemo, BgToDemo, BgViaDemo } from "../backgrounds/BackgroundGradientsDemo";
import { BorderConicDemo, BorderFromDemo, BorderLinearDemo, BorderRadialDemo, BorderToDemo, BorderViaDemo } from "../borders/BorderGradientsDemo";

const meta = {
  title: "standard/gradients",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BgLinear: Story = { name: "bg-linear", render: propRender("gradients", "bg-linear", BgLinearDemo) };
export const BgRadial: Story = { name: "bg-radial", render: propRender("gradients", "bg-radial", BgRadialDemo) };
export const BgConic: Story = { name: "bg-conic", render: propRender("gradients", "bg-conic", BgConicDemo) };
export const BgFrom: Story = { name: "bg-from", render: propRender("gradients", "bg-from", BgFromDemo) };
export const BgVia: Story = { name: "bg-via", render: propRender("gradients", "bg-via", BgViaDemo) };
export const BgTo: Story = { name: "bg-to", render: propRender("gradients", "bg-to", BgToDemo) };
export const BorderLinear: Story = { name: "border-linear", render: propRender("gradients", "border-linear", BorderLinearDemo) };
export const BorderRadial: Story = { name: "border-radial", render: propRender("gradients", "border-radial", BorderRadialDemo) };
export const BorderConic: Story = { name: "border-conic", render: propRender("gradients", "border-conic", BorderConicDemo) };
export const BorderFrom: Story = { name: "border-from", render: propRender("gradients", "border-from", BorderFromDemo) };
export const BorderVia: Story = { name: "border-via", render: propRender("gradients", "border-via", BorderViaDemo) };
export const BorderTo: Story = { name: "border-to", render: propRender("gradients", "border-to", BorderToDemo) };
