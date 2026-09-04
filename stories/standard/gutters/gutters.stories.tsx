import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { GapDemo } from "../flexbox/FlexboxDemo";
import { RuleBreakDemo, RuleColorDemo, RuleDemo, RuleInsetCapDemo, RuleInsetDemo, RuleInsetEndDemo, RuleInsetJunctionDemo, RuleInsetStartDemo, RuleOverlapDemo, RuleStyleDemo, RuleVisibilityItemsDemo, RuleWidthDemo } from "./GapsDemo";

const meta = {
  title: "standard/gutters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("gutters");

export const Gap: Story = story("gap", GapDemo);
export const Rule: Story = story("rule", RuleDemo);
export const RuleBreak: Story = story("rule-break", RuleBreakDemo);
export const RuleColor: Story = story("rule-color", RuleColorDemo);
export const RuleInset: Story = story("rule-inset", RuleInsetDemo);
export const RuleInsetCap: Story = story("rule-inset-cap", RuleInsetCapDemo);
export const RuleInsetJunction: Story = story("rule-inset-junction", RuleInsetJunctionDemo);
export const RuleInsetStart: Story = story("rule-inset-start", RuleInsetStartDemo);
export const RuleInsetEnd: Story = story("rule-inset-end", RuleInsetEndDemo);
export const RuleOverlap: Story = story("rule-overlap", RuleOverlapDemo);
export const RuleStyle: Story = story("rule-style", RuleStyleDemo);
export const RuleVisibilityItems: Story = story("rule-visibility-items", RuleVisibilityItemsDemo);
export const RuleWidth: Story = story("rule-width", RuleWidthDemo);
