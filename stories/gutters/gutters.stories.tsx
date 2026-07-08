import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { GapDemo } from "../flexbox/FlexboxDemo";
import { RuleBreakDemo, RuleColorDemo, RuleDemo, RuleInsetDemo, RuleOverlapDemo, RuleStyleDemo, RuleVisibilityItemsDemo, RuleWidthDemo } from "./GapsDemo";

const meta = {
  title: "standard/gutters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gap: Story = standardStory("gutters", "gap", GapDemo);
export const ColumnGap: Story = standardStory("gutters", "column-gap");
export const RowGap: Story = standardStory("gutters", "row-gap");
export const Rule: Story = standardStory("gutters", "rule", RuleDemo);
export const ColumnRule: Story = standardStory("gutters", "column-rule");
export const RowRule: Story = standardStory("gutters", "row-rule");
export const RuleBreak: Story = standardStory("gutters", "rule-break", RuleBreakDemo);
export const ColumnRuleBreak: Story = standardStory("gutters", "column-rule-break");
export const RowRuleBreak: Story = standardStory("gutters", "row-rule-break");
export const RuleColor: Story = standardStory("gutters", "rule-color", RuleColorDemo);
export const ColumnRuleColor: Story = standardStory("gutters", "column-rule-color");
export const RowRuleColor: Story = standardStory("gutters", "row-rule-color");
export const RuleInset: Story = standardStory("gutters", "rule-inset", RuleInsetDemo);
export const ColumnRuleInset: Story = standardStory("gutters", "column-rule-inset");
export const RowRuleInset: Story = standardStory("gutters", "row-rule-inset");
export const RuleOverlap: Story = standardStory("gutters", "rule-overlap", RuleOverlapDemo);
export const RuleStyle: Story = standardStory("gutters", "rule-style", RuleStyleDemo);
export const ColumnRuleStyle: Story = standardStory("gutters", "column-rule-style");
export const RowRuleStyle: Story = standardStory("gutters", "row-rule-style");
export const RuleVisibilityItems: Story = standardStory("gutters", "rule-visibility-items", RuleVisibilityItemsDemo);
export const ColumnRuleVisibilityItems: Story = standardStory("gutters", "column-rule-visibility-items");
export const RowRuleVisibilityItems: Story = standardStory("gutters", "row-rule-visibility-items");
export const RuleWidth: Story = standardStory("gutters", "rule-width", RuleWidthDemo);
export const ColumnRuleWidth: Story = standardStory("gutters", "column-rule-width");
export const RowRuleWidth: Story = standardStory("gutters", "row-rule-width");
