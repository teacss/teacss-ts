import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { MasksDemo } from "./MasksDemo";

const meta = {
  title: "rules/masks",
  component: MasksDemo,
} satisfies Meta<typeof MasksDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(MasksDemo) };
export const MaskClip: Story = { name: "mask-clip", render: propRender("masks", "mask-clip") };
export const MaskOrigin: Story = { name: "mask-origin", render: propRender("masks", "mask-origin") };
export const MaskRepeat: Story = { name: "mask-repeat", render: propRender("masks", "mask-repeat") };
export const MaskType: Story = { name: "mask-type", render: propRender("masks", "mask-type") };
export const MaskMode: Story = { name: "mask-mode", render: propRender("masks", "mask-mode") };
export const MaskComposite: Story = { name: "mask-composite", render: propRender("masks", "mask-composite") };
export const MaskSize: Story = { name: "mask-size", render: propRender("masks", "mask-size") };
export const MaskPosition: Story = { name: "mask-position", render: propRender("masks", "mask-position") };
export const MaskImage: Story = { name: "mask-image", render: propRender("masks", "mask-image") };
export const ClipPath: Story = { name: "clip-path", render: propRender("masks", "clip-path") };
