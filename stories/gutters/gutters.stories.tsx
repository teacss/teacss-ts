import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/gutters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gap: Story = { name: "gap", render: propRender("gutters", "gap") };
export const ColumnRuleBreak: Story = { name: "column-rule-break", render: propRender("gutters", "column-rule-break") };
export const ColumnRuleColor: Story = { name: "column-rule-color", render: propRender("gutters", "column-rule-color") };
export const ColumnRuleStyle: Story = { name: "column-rule-style", render: propRender("gutters", "column-rule-style") };
export const ColumnRuleWidth: Story = { name: "column-rule-width", render: propRender("gutters", "column-rule-width") };
export const ColumnRuleInsetCapStart: Story = { name: "column-rule-inset-cap-start", render: propRender("gutters", "column-rule-inset-cap-start") };
export const ColumnRuleInsetCapEnd: Story = { name: "column-rule-inset-cap-end", render: propRender("gutters", "column-rule-inset-cap-end") };
export const ColumnRuleInsetJunctionStart: Story = { name: "column-rule-inset-junction-start", render: propRender("gutters", "column-rule-inset-junction-start") };
export const ColumnRuleInsetJunctionEnd: Story = { name: "column-rule-inset-junction-end", render: propRender("gutters", "column-rule-inset-junction-end") };
export const ColumnRuleVisibilityItems: Story = { name: "column-rule-visibility-items", render: propRender("gutters", "column-rule-visibility-items") };
export const RowRuleBreak: Story = { name: "row-rule-break", render: propRender("gutters", "row-rule-break") };
export const RowRuleColor: Story = { name: "row-rule-color", render: propRender("gutters", "row-rule-color") };
export const RowRuleStyle: Story = { name: "row-rule-style", render: propRender("gutters", "row-rule-style") };
export const RowRuleWidth: Story = { name: "row-rule-width", render: propRender("gutters", "row-rule-width") };
export const RowRuleInsetCapStart: Story = { name: "row-rule-inset-cap-start", render: propRender("gutters", "row-rule-inset-cap-start") };
export const RowRuleInsetCapEnd: Story = { name: "row-rule-inset-cap-end", render: propRender("gutters", "row-rule-inset-cap-end") };
export const RowRuleInsetJunctionStart: Story = { name: "row-rule-inset-junction-start", render: propRender("gutters", "row-rule-inset-junction-start") };
export const RowRuleInsetJunctionEnd: Story = { name: "row-rule-inset-junction-end", render: propRender("gutters", "row-rule-inset-junction-end") };
export const RowRuleVisibilityItems: Story = { name: "row-rule-visibility-items", render: propRender("gutters", "row-rule-visibility-items") };
export const RuleOverlap: Story = { name: "rule-overlap", render: propRender("gutters", "rule-overlap") };
