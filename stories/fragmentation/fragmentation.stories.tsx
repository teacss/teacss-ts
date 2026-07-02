import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BreakAfterDemo, BreakBeforeDemo, BreakInsideDemo, ColumnSpanDemo, ColumnsDemo } from "../layout/LayoutDemo";
import { BoxDecorationBreakDemo } from "../positioning/PositioningDemo";

const meta = {
  title: "standard/fragmentation",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Columns: Story = { name: "columns", render: propRender("fragmentation", "columns", ColumnsDemo) };
export const ColumnCount: Story = { name: "column-count", render: propRender("fragmentation", "column-count") };
export const ColumnWidth: Story = { name: "column-width", render: propRender("fragmentation", "column-width") };
export const ColumnFill: Story = { name: "column-fill", render: propRender("fragmentation", "column-fill") };
export const ColumnSpan: Story = { name: "column-span", render: propRender("fragmentation", "column-span", ColumnSpanDemo) };
export const BreakBefore: Story = { name: "break-before", render: propRender("fragmentation", "break-before", BreakBeforeDemo) };
export const BreakAfter: Story = { name: "break-after", render: propRender("fragmentation", "break-after", BreakAfterDemo) };
export const BreakInside: Story = { name: "break-inside", render: propRender("fragmentation", "break-inside", BreakInsideDemo) };
export const BoxDecorationBreak: Story = { name: "box-decoration-break", render: propRender("fragmentation", "box-decoration-break", BoxDecorationBreakDemo) };
export const MarginTrim: Story = { name: "margin-trim", render: propRender("fragmentation", "margin-trim") };
