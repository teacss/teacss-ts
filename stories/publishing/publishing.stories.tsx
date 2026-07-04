import type { Meta, StoryObj } from "@storybook/react";
import { BreakAfterDemo, BreakBeforeDemo, BreakInsideDemo, ColumnsDemo } from "../_shared/LayoutContextDemos";
import { propRender } from "../_vocab/vocabRender";
import {
  BookmarkLabelPublishingDemo,
  BookmarkLevelPublishingDemo,
  BookmarkStatePublishingDemo,
  BoxDecorationBreakPublishingDemo,
  ColumnCountDemo,
  ColumnFillDemo,
  ColumnSpanPublishingDemo,
  ColumnWidthDemo,
  FootnoteDisplayPublishingDemo,
  FootnotePolicyPublishingDemo,
  MarginTrimDemo,
  OrphansDemo,
  PagePublishingDemo,
  RunningPublishingDemo,
  WidowsDemo,
} from "./PublishingDemo";

const meta = {
  title: "standard/publishing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Columns: Story = { name: "columns", render: propRender("publishing", "columns", ColumnsDemo) };
export const ColumnCount: Story = { name: "column-count", render: propRender("publishing", "column-count", ColumnCountDemo) };
export const ColumnWidth: Story = { name: "column-width", render: propRender("publishing", "column-width", ColumnWidthDemo) };
export const ColumnFill: Story = { name: "column-fill", render: propRender("publishing", "column-fill", ColumnFillDemo) };
export const ColumnSpan: Story = { name: "column-span", render: propRender("publishing", "column-span", ColumnSpanPublishingDemo) };
export const BreakBefore: Story = { name: "break-before", render: propRender("publishing", "break-before", BreakBeforeDemo) };
export const BreakAfter: Story = { name: "break-after", render: propRender("publishing", "break-after", BreakAfterDemo) };
export const BreakInside: Story = { name: "break-inside", render: propRender("publishing", "break-inside", BreakInsideDemo) };
export const BoxDecorationBreak: Story = { name: "box-decoration-break", render: propRender("publishing", "box-decoration-break", BoxDecorationBreakPublishingDemo) };
export const MarginTrim: Story = { name: "margin-trim", render: propRender("publishing", "margin-trim", MarginTrimDemo) };
export const Page: Story = { name: "page", render: propRender("publishing", "page", PagePublishingDemo) };
export const Orphans: Story = { name: "orphans", render: propRender("publishing", "orphans", OrphansDemo) };
export const Widows: Story = { name: "widows", render: propRender("publishing", "widows", WidowsDemo) };
export const Running: Story = { name: "running", render: propRender("publishing", "running", RunningPublishingDemo) };
export const BookmarkLevel: Story = { name: "bookmark-level", render: propRender("publishing", "bookmark-level", BookmarkLevelPublishingDemo) };
export const BookmarkLabel: Story = { name: "bookmark-label", render: propRender("publishing", "bookmark-label", BookmarkLabelPublishingDemo) };
export const BookmarkState: Story = { name: "bookmark-state", render: propRender("publishing", "bookmark-state", BookmarkStatePublishingDemo) };
export const FootnoteDisplay: Story = { name: "footnote-display", render: propRender("publishing", "footnote-display", FootnoteDisplayPublishingDemo) };
export const FootnotePolicy: Story = { name: "footnote-policy", render: propRender("publishing", "footnote-policy", FootnotePolicyPublishingDemo) };
