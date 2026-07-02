import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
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
  title: "standard/gaps",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ColumnRuleBreak: Story = { name: "column-rule-break", render: propRender("gaps", "column-rule-break", ColumnRuleBreakDemo) };
export const RowRuleBreak: Story = { name: "row-rule-break", render: propRender("gaps", "row-rule-break", RowRuleBreakDemo) };
export const ColumnRuleInsetCapStart: Story = { name: "column-rule-inset-cap-start", render: propRender("gaps", "column-rule-inset-cap-start", ColumnRuleInsetCapStartDemo) };
export const ColumnRuleInsetCapEnd: Story = { name: "column-rule-inset-cap-end", render: propRender("gaps", "column-rule-inset-cap-end", ColumnRuleInsetCapEndDemo) };
export const ColumnRuleInsetJunctionStart: Story = { name: "column-rule-inset-junction-start", render: propRender("gaps", "column-rule-inset-junction-start", ColumnRuleInsetJunctionStartDemo) };
export const ColumnRuleInsetJunctionEnd: Story = { name: "column-rule-inset-junction-end", render: propRender("gaps", "column-rule-inset-junction-end", ColumnRuleInsetJunctionEndDemo) };
export const RowRuleInsetCapStart: Story = { name: "row-rule-inset-cap-start", render: propRender("gaps", "row-rule-inset-cap-start", RowRuleInsetCapStartDemo) };
export const RowRuleInsetCapEnd: Story = { name: "row-rule-inset-cap-end", render: propRender("gaps", "row-rule-inset-cap-end", RowRuleInsetCapEndDemo) };
export const RowRuleInsetJunctionStart: Story = { name: "row-rule-inset-junction-start", render: propRender("gaps", "row-rule-inset-junction-start", RowRuleInsetJunctionStartDemo) };
export const RowRuleInsetJunctionEnd: Story = { name: "row-rule-inset-junction-end", render: propRender("gaps", "row-rule-inset-junction-end", RowRuleInsetJunctionEndDemo) };
export const ColumnRuleVisibilityItems: Story = { name: "column-rule-visibility-items", render: propRender("gaps", "column-rule-visibility-items", ColumnRuleVisibilityItemsDemo) };
export const RowRuleVisibilityItems: Story = { name: "row-rule-visibility-items", render: propRender("gaps", "row-rule-visibility-items", RowRuleVisibilityItemsDemo) };
export const RuleOverlap: Story = { name: "rule-overlap", render: propRender("gaps", "rule-overlap", RuleOverlapDemo) };
export const ColumnRuleColor: Story = { name: "column-rule-color", render: propRender("gaps", "column-rule-color", ColumnRuleColorDemo) };
export const RowRuleColor: Story = { name: "row-rule-color", render: propRender("gaps", "row-rule-color", RowRuleColorDemo) };
export const ColumnRuleStyle: Story = { name: "column-rule-style", render: propRender("gaps", "column-rule-style", ColumnRuleStyleDemo) };
export const RowRuleStyle: Story = { name: "row-rule-style", render: propRender("gaps", "row-rule-style", RowRuleStyleDemo) };
export const ColumnRuleWidth: Story = { name: "column-rule-width", render: propRender("gaps", "column-rule-width", ColumnRuleWidthDemo) };
export const RowRuleWidth: Story = { name: "row-rule-width", render: propRender("gaps", "row-rule-width", RowRuleWidthDemo) };
