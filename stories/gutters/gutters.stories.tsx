import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { GapDemo } from "../flexbox/FlexboxDemo";
import {
  RuleBreakDemo,
  RuleColorDemo,
  RuleDemo,
  RuleInsetCapDemo,
  RuleInsetCapEndDemo,
  RuleInsetCapStartDemo,
  RuleInsetDemo,
  RuleInsetEndDemo,
  RuleInsetJunctionDemo,
  RuleInsetJunctionEndDemo,
  RuleInsetJunctionStartDemo,
  RuleInsetStartDemo,
  RuleOverlapDemo,
  RuleStyleDemo,
  RuleVisibilityItemsDemo,
  RuleWidthDemo,
} from "./GapsDemo";

const meta = {
  title: "standard/gutters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gap: Story = standardStory("gutters", "gap", GapDemo);
export const Rule: Story = standardStory("gutters", "rule", RuleDemo);
export const RuleBreak: Story = standardStory("gutters", "rule-break", RuleBreakDemo);
export const RuleColor: Story = standardStory("gutters", "rule-color", RuleColorDemo);
export const RuleInset: Story = standardStory("gutters", "rule-inset", RuleInsetDemo);
export const RuleInsetCap: Story = standardStory("gutters", "rule-inset-cap", RuleInsetCapDemo);
export const RuleInsetCapStart: Story = standardStory("gutters", "rule-inset-cap-start", RuleInsetCapStartDemo);
export const RuleInsetCapEnd: Story = standardStory("gutters", "rule-inset-cap-end", RuleInsetCapEndDemo);
export const RuleInsetJunction: Story = standardStory("gutters", "rule-inset-junction", RuleInsetJunctionDemo);
export const RuleInsetJunctionStart: Story = standardStory("gutters", "rule-inset-junction-start", RuleInsetJunctionStartDemo);
export const RuleInsetJunctionEnd: Story = standardStory("gutters", "rule-inset-junction-end", RuleInsetJunctionEndDemo);
export const RuleInsetStart: Story = standardStory("gutters", "rule-inset-start", RuleInsetStartDemo);
export const RuleInsetEnd: Story = standardStory("gutters", "rule-inset-end", RuleInsetEndDemo);
export const RuleOverlap: Story = standardStory("gutters", "rule-overlap", RuleOverlapDemo);
export const RuleStyle: Story = standardStory("gutters", "rule-style", RuleStyleDemo);
export const RuleVisibilityItems: Story = standardStory("gutters", "rule-visibility-items", RuleVisibilityItemsDemo);
export const RuleWidth: Story = standardStory("gutters", "rule-width", RuleWidthDemo);
