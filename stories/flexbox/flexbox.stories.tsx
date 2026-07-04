import type { StoryObj } from "@storybook/react";
import { standardMeta, standardStory } from "../_vocab/standardStory";
import { FlexBasisDemo, FlexDemo, FlexDirectionDemo, FlexGrowDemo, FlexShrinkDemo, FlexWrapDemo, OrderDemo } from "./FlexboxDemo";

const meta = standardMeta("flexbox");

export default meta;
type Story = StoryObj<typeof meta>;

export const Flex: Story = standardStory("flexbox", "flex", FlexDemo);
export const FlexDirection: Story = standardStory("flexbox", "flex-direction", FlexDirectionDemo);
export const FlexWrap: Story = standardStory("flexbox", "flex-wrap", FlexWrapDemo);
export const FlexBasis: Story = standardStory("flexbox", "flex-basis", FlexBasisDemo);
export const FlexGrow: Story = standardStory("flexbox", "flex-grow", FlexGrowDemo);
export const FlexShrink: Story = standardStory("flexbox", "flex-shrink", FlexShrinkDemo);
export const Order: Story = standardStory("flexbox", "order", OrderDemo);
