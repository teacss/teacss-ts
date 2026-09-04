import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { FlexBasisDemo, FlexDemo, FlexDirectionDemo, FlexGrowDemo, FlexShrinkDemo, FlexWrapDemo, OrderDemo } from "./FlexboxDemo";

const meta = {
  title: "standard/flexbox",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("flexbox");

export const Flex: Story = story("flex", FlexDemo);
export const FlexDirection: Story = story("flex-direction", FlexDirectionDemo);
export const FlexWrap: Story = story("flex-wrap", FlexWrapDemo);
export const FlexBasis: Story = story("flex-basis", FlexBasisDemo);
export const FlexGrow: Story = story("flex-grow", FlexGrowDemo);
export const FlexShrink: Story = story("flex-shrink", FlexShrinkDemo);
export const Order: Story = story("order", OrderDemo);
