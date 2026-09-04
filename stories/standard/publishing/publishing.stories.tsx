import type { Meta, StoryObj } from "@storybook/react";
import { BreakAfterDemo, BreakBeforeDemo, BreakInsideDemo, ColumnsDemo } from "@teacss/storybooks/standard/LayoutContextDemos";
import { standardStories } from "../_vocab/standardStory";
import {
  BookmarkLabelPublishingDemo,
  BookmarkLevelPublishingDemo,
  BookmarkStatePublishingDemo,
  BoxDecorationBreakPublishingDemo,
  ColumnCountDemo,
  ColumnFillDemo,
  ColumnHeightDemo,
  ColumnSpanPublishingDemo,
  ColumnWidthDemo,
  ColumnWrapDemo,
  FootnoteDisplayPublishingDemo,
  FootnotePolicyPublishingDemo,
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
const story = standardStories("publishing");

export const Columns: Story = story("columns", ColumnsDemo);
export const ColumnCount: Story = story("column-count", ColumnCountDemo);
export const ColumnHeight: Story = story("column-height", ColumnHeightDemo);
export const ColumnWidth: Story = story("column-width", ColumnWidthDemo);
export const ColumnFill: Story = story("column-fill", ColumnFillDemo);
export const ColumnWrap: Story = story("column-wrap", ColumnWrapDemo);
export const ColumnSpan: Story = story("column-span", ColumnSpanPublishingDemo);
export const BreakBefore: Story = story("break-before", BreakBeforeDemo);
export const BreakAfter: Story = story("break-after", BreakAfterDemo);
export const BreakInside: Story = story("break-inside", BreakInsideDemo);
export const BoxDecorationBreak: Story = story("box-decoration-break", BoxDecorationBreakPublishingDemo);
export const Page: Story = story("page", PagePublishingDemo);
export const Orphans: Story = story("orphans", OrphansDemo);
export const Widows: Story = story("widows", WidowsDemo);
export const Running: Story = story("running", RunningPublishingDemo);
export const BookmarkLevel: Story = story("bookmark-level", BookmarkLevelPublishingDemo);
export const BookmarkLabel: Story = story("bookmark-label", BookmarkLabelPublishingDemo);
export const BookmarkState: Story = story("bookmark-state", BookmarkStatePublishingDemo);
export const FootnoteDisplay: Story = story("footnote-display", FootnoteDisplayPublishingDemo);
export const FootnotePolicy: Story = story("footnote-policy", FootnotePolicyPublishingDemo);
