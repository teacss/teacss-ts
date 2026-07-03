import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BookmarkLabelDemo, BookmarkLevelDemo, BookmarkStateDemo, FootnoteDisplayDemo, FootnotePolicyDemo, RunningDemo } from "../counters/CountersDemo";
import { BreakAfterDemo, BreakBeforeDemo, BreakInsideDemo, ColumnSpanDemo, ColumnsDemo, PageDemo } from "../layout/LayoutDemo";
import { BoxDecorationBreakDemo } from "../positioning/PositioningDemo";

const meta = {
  title: "standard/publishing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Columns: Story = { name: "columns", render: propRender("publishing", "columns", ColumnsDemo) };
export const ColumnCount: Story = { name: "column-count", render: propRender("publishing", "column-count") };
export const ColumnWidth: Story = { name: "column-width", render: propRender("publishing", "column-width") };
export const ColumnFill: Story = { name: "column-fill", render: propRender("publishing", "column-fill") };
export const ColumnSpan: Story = { name: "column-span", render: propRender("publishing", "column-span", ColumnSpanDemo) };
export const BreakBefore: Story = { name: "break-before", render: propRender("publishing", "break-before", BreakBeforeDemo) };
export const BreakAfter: Story = { name: "break-after", render: propRender("publishing", "break-after", BreakAfterDemo) };
export const BreakInside: Story = { name: "break-inside", render: propRender("publishing", "break-inside", BreakInsideDemo) };
export const BoxDecorationBreak: Story = { name: "box-decoration-break", render: propRender("publishing", "box-decoration-break", BoxDecorationBreakDemo) };
export const MarginTrim: Story = { name: "margin-trim", render: propRender("publishing", "margin-trim") };
export const Page: Story = { name: "page", render: propRender("publishing", "page", PageDemo) };
export const Orphans: Story = { name: "orphans", render: propRender("publishing", "orphans") };
export const Widows: Story = { name: "widows", render: propRender("publishing", "widows") };
export const Running: Story = { name: "running", render: propRender("publishing", "running", RunningDemo) };
export const BookmarkLevel: Story = { name: "bookmark-level", render: propRender("publishing", "bookmark-level", BookmarkLevelDemo) };
export const BookmarkLabel: Story = { name: "bookmark-label", render: propRender("publishing", "bookmark-label", BookmarkLabelDemo) };
export const BookmarkState: Story = { name: "bookmark-state", render: propRender("publishing", "bookmark-state", BookmarkStateDemo) };
export const FootnoteDisplay: Story = { name: "footnote-display", render: propRender("publishing", "footnote-display", FootnoteDisplayDemo) };
export const FootnotePolicy: Story = { name: "footnote-policy", render: propRender("publishing", "footnote-policy", FootnotePolicyDemo) };
