import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { ColumnGapDemo, GapDemo, RowGapDemo } from "../flexbox/FlexboxDemo";
import {
  ColumnRuleBreakDemo,
  ColumnRuleColorDemo,
  ColumnRuleInsetCapEndDemo,
  ColumnRuleInsetCapStartDemo,
  ColumnRuleInsetJunctionEndDemo,
  ColumnRuleInsetJunctionStartDemo,
  ColumnRuleStyleDemo,
  ColumnRuleVisibilityItemsDemo,
  ColumnRuleWidthDemo,
  RowRuleBreakDemo,
  RowRuleColorDemo,
  RowRuleInsetCapEndDemo,
  RowRuleInsetCapStartDemo,
  RowRuleInsetJunctionEndDemo,
  RowRuleInsetJunctionStartDemo,
  RowRuleStyleDemo,
  RowRuleVisibilityItemsDemo,
  RowRuleWidthDemo,
  RuleOverlapDemo,
} from "./GapsDemo";

const meta = {
  title: "standard/gutters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gap: Story = standardStory("gutters", "gap", GapDemo);
export const ColumnGap: Story = standardStory("gutters", "column-gap", ColumnGapDemo);
export const RowGap: Story = standardStory("gutters", "row-gap", RowGapDemo);
export const ColumnRuleBreak: Story = standardStory("gutters", "column-rule-break", ColumnRuleBreakDemo);
export const ColumnRuleColor: Story = standardStory("gutters", "column-rule-color", ColumnRuleColorDemo);
export const ColumnRuleStyle: Story = standardStory("gutters", "column-rule-style", ColumnRuleStyleDemo);
export const ColumnRuleWidth: Story = standardStory("gutters", "column-rule-width", ColumnRuleWidthDemo);
export const ColumnRuleInsetCapStart: Story = standardStory("gutters", "column-rule-inset-cap-start", ColumnRuleInsetCapStartDemo);
export const ColumnRuleInsetCapEnd: Story = standardStory("gutters", "column-rule-inset-cap-end", ColumnRuleInsetCapEndDemo);
export const ColumnRuleInsetJunctionStart: Story = standardStory("gutters", "column-rule-inset-junction-start", ColumnRuleInsetJunctionStartDemo);
export const ColumnRuleInsetJunctionEnd: Story = standardStory("gutters", "column-rule-inset-junction-end", ColumnRuleInsetJunctionEndDemo);
export const ColumnRuleVisibilityItems: Story = standardStory("gutters", "column-rule-visibility-items", ColumnRuleVisibilityItemsDemo);
export const RowRuleBreak: Story = standardStory("gutters", "row-rule-break", RowRuleBreakDemo);
export const RowRuleColor: Story = standardStory("gutters", "row-rule-color", RowRuleColorDemo);
export const RowRuleStyle: Story = standardStory("gutters", "row-rule-style", RowRuleStyleDemo);
export const RowRuleWidth: Story = standardStory("gutters", "row-rule-width", RowRuleWidthDemo);
export const RowRuleInsetCapStart: Story = standardStory("gutters", "row-rule-inset-cap-start", RowRuleInsetCapStartDemo);
export const RowRuleInsetCapEnd: Story = standardStory("gutters", "row-rule-inset-cap-end", RowRuleInsetCapEndDemo);
export const RowRuleInsetJunctionStart: Story = standardStory("gutters", "row-rule-inset-junction-start", RowRuleInsetJunctionStartDemo);
export const RowRuleInsetJunctionEnd: Story = standardStory("gutters", "row-rule-inset-junction-end", RowRuleInsetJunctionEndDemo);
export const RowRuleVisibilityItems: Story = standardStory("gutters", "row-rule-visibility-items", RowRuleVisibilityItemsDemo);
export const RuleOverlap: Story = standardStory("gutters", "rule-overlap", RuleOverlapDemo);
