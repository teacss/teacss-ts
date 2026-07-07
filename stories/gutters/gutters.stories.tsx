import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { ColumnGapDemo, GapDemo, RowGapDemo } from "../flexbox/FlexboxDemo";
import {
  ColumnRuleBreakDemo,
  ColumnRuleColorDemo,
  ColumnRuleDemo,
  ColumnRuleInsetDemo,
  ColumnRuleStyleDemo,
  ColumnRuleVisibilityItemsDemo,
  ColumnRuleWidthDemo,
  RowRuleBreakDemo,
  RowRuleColorDemo,
  RowRuleDemo,
  RowRuleInsetDemo,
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
export const ColumnRule: Story = standardStory("gutters", "column-rule", ColumnRuleDemo);
export const ColumnRuleBreak: Story = standardStory("gutters", "column-rule-break", ColumnRuleBreakDemo);
export const ColumnRuleColor: Story = standardStory("gutters", "column-rule-color", ColumnRuleColorDemo);
export const ColumnRuleInset: Story = standardStory("gutters", "column-rule-inset", ColumnRuleInsetDemo);
export const ColumnRuleStyle: Story = standardStory("gutters", "column-rule-style", ColumnRuleStyleDemo);
export const ColumnRuleVisibilityItems: Story = standardStory("gutters", "column-rule-visibility-items", ColumnRuleVisibilityItemsDemo);
export const ColumnRuleWidth: Story = standardStory("gutters", "column-rule-width", ColumnRuleWidthDemo);
export const RowRule: Story = standardStory("gutters", "row-rule", RowRuleDemo);
export const RowRuleBreak: Story = standardStory("gutters", "row-rule-break", RowRuleBreakDemo);
export const RowRuleColor: Story = standardStory("gutters", "row-rule-color", RowRuleColorDemo);
export const RowRuleInset: Story = standardStory("gutters", "row-rule-inset", RowRuleInsetDemo);
export const RowRuleStyle: Story = standardStory("gutters", "row-rule-style", RowRuleStyleDemo);
export const RowRuleVisibilityItems: Story = standardStory("gutters", "row-rule-visibility-items", RowRuleVisibilityItemsDemo);
export const RowRuleWidth: Story = standardStory("gutters", "row-rule-width", RowRuleWidthDemo);
export const RuleOverlap: Story = standardStory("gutters", "rule-overlap", RuleOverlapDemo);
