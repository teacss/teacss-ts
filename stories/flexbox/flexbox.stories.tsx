import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { FlexBasisDemo, FlexDemo, FlexDirectionDemo, FlexGrowDemo, FlexShrinkDemo, FlexWrapDemo, GapDemo, OrderDemo } from "./FlexboxDemo";

const meta = {
  title: "standard rules/flexbox",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const FlexDirection: Story = { name: "flex-direction", render: propRender("flexbox", "flex-direction", FlexDirectionDemo) };
export const FlexWrap: Story = { name: "flex-wrap", render: propRender("flexbox", "flex-wrap", FlexWrapDemo) };
export const Flex: Story = { name: "flex", render: propRender("flexbox", "flex", FlexDemo) };
export const FlexBasis: Story = { name: "flex-basis", render: propRender("flexbox", "flex-basis", FlexBasisDemo) };
export const FlexGrow: Story = { name: "flex-grow", render: propRender("flexbox", "flex-grow", FlexGrowDemo) };
export const FlexShrink: Story = { name: "flex-shrink", render: propRender("flexbox", "flex-shrink", FlexShrinkDemo) };
export const Order: Story = { name: "order", render: propRender("flexbox", "order", OrderDemo) };
export const Gap: Story = { name: "gap", render: propRender("flexbox", "gap", GapDemo) };
