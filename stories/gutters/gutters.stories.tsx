import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { GapDemo } from "../flexbox/FlexboxDemo";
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
} from "../gaps/GapsDemo";

const meta = {
  title: "standard/gutters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gap: Story = { name: "gap", render: propRender("gutters", "gap", GapDemo) };
export const ColumnRuleBreak: Story = { name: "column-rule-break", render: propRender("gutters", "column-rule-break", ColumnRuleBreakDemo) };
export const ColumnRuleColor: Story = { name: "column-rule-color", render: propRender("gutters", "column-rule-color", ColumnRuleColorDemo) };
export const ColumnRuleStyle: Story = { name: "column-rule-style", render: propRender("gutters", "column-rule-style", ColumnRuleStyleDemo) };
export const ColumnRuleWidth: Story = { name: "column-rule-width", render: propRender("gutters", "column-rule-width", ColumnRuleWidthDemo) };
export const ColumnRuleInsetCapStart: Story = { name: "column-rule-inset-cap-start", render: propRender("gutters", "column-rule-inset-cap-start", ColumnRuleInsetCapStartDemo) };
export const ColumnRuleInsetCapEnd: Story = { name: "column-rule-inset-cap-end", render: propRender("gutters", "column-rule-inset-cap-end", ColumnRuleInsetCapEndDemo) };
export const ColumnRuleInsetJunctionStart: Story = { name: "column-rule-inset-junction-start", render: propRender("gutters", "column-rule-inset-junction-start", ColumnRuleInsetJunctionStartDemo) };
export const ColumnRuleInsetJunctionEnd: Story = { name: "column-rule-inset-junction-end", render: propRender("gutters", "column-rule-inset-junction-end", ColumnRuleInsetJunctionEndDemo) };
export const ColumnRuleVisibilityItems: Story = { name: "column-rule-visibility-items", render: propRender("gutters", "column-rule-visibility-items", ColumnRuleVisibilityItemsDemo) };
export const RowRuleBreak: Story = { name: "row-rule-break", render: propRender("gutters", "row-rule-break", RowRuleBreakDemo) };
export const RowRuleColor: Story = { name: "row-rule-color", render: propRender("gutters", "row-rule-color", RowRuleColorDemo) };
export const RowRuleStyle: Story = { name: "row-rule-style", render: propRender("gutters", "row-rule-style", RowRuleStyleDemo) };
export const RowRuleWidth: Story = { name: "row-rule-width", render: propRender("gutters", "row-rule-width", RowRuleWidthDemo) };
export const RowRuleInsetCapStart: Story = { name: "row-rule-inset-cap-start", render: propRender("gutters", "row-rule-inset-cap-start", RowRuleInsetCapStartDemo) };
export const RowRuleInsetCapEnd: Story = { name: "row-rule-inset-cap-end", render: propRender("gutters", "row-rule-inset-cap-end", RowRuleInsetCapEndDemo) };
export const RowRuleInsetJunctionStart: Story = { name: "row-rule-inset-junction-start", render: propRender("gutters", "row-rule-inset-junction-start", RowRuleInsetJunctionStartDemo) };
export const RowRuleInsetJunctionEnd: Story = { name: "row-rule-inset-junction-end", render: propRender("gutters", "row-rule-inset-junction-end", RowRuleInsetJunctionEndDemo) };
export const RowRuleVisibilityItems: Story = { name: "row-rule-visibility-items", render: propRender("gutters", "row-rule-visibility-items", RowRuleVisibilityItemsDemo) };
export const RuleOverlap: Story = { name: "rule-overlap", render: propRender("gutters", "rule-overlap", RuleOverlapDemo) };
