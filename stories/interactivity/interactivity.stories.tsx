import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/interactivity",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Cursor: Story = { name: "cursor", render: propRender("interactivity", "cursor") };
export const PointerEvents: Story = { name: "pointer-events", render: propRender("interactivity", "pointer-events") };
export const UserSelect: Story = { name: "user-select", render: propRender("interactivity", "user-select") };
export const UserDrag: Story = { name: "user-drag", render: propRender("interactivity", "user-drag") };
export const TouchAction: Story = { name: "touch-action", render: propRender("interactivity", "touch-action") };
export const Resize: Story = { name: "resize", render: propRender("interactivity", "resize") };
export const Interactivity: Story = { name: "interactivity", render: propRender("interactivity", "interactivity") };
export const InterestDelay: Story = { name: "interest-delay", render: propRender("interactivity", "interest-delay") };
export const InterestDelayStart: Story = { name: "interest-delay-start", render: propRender("interactivity", "interest-delay-start") };
export const InterestDelayEnd: Story = { name: "interest-delay-end", render: propRender("interactivity", "interest-delay-end") };
export const WindowDrag: Story = { name: "window-drag", render: propRender("interactivity", "window-drag") };
