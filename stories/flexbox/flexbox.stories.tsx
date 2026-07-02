import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/flexbox",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Flex: Story = { name: "flex", render: propRender("flexbox", "flex") };
export const FlexDirection: Story = { name: "flex-direction", render: propRender("flexbox", "flex-direction") };
export const FlexWrap: Story = { name: "flex-wrap", render: propRender("flexbox", "flex-wrap") };
export const FlexBasis: Story = { name: "flex-basis", render: propRender("flexbox", "flex-basis") };
export const FlexGrow: Story = { name: "flex-grow", render: propRender("flexbox", "flex-grow") };
export const FlexShrink: Story = { name: "flex-shrink", render: propRender("flexbox", "flex-shrink") };
export const Order: Story = { name: "order", render: propRender("flexbox", "order") };
