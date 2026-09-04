import type { Meta, StoryObj } from "@storybook/react";
import { BreakAfterDemo, BreakBeforeDemo, BreakInsideDemo, ColumnsDemo } from "@teacss/storybooks/standard/LayoutContextDemos";
import { standardStory } from "../_vocab/standardStory";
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

export const Columns: Story = standardStory("publishing", "columns", ColumnsDemo);
export const ColumnCount: Story = standardStory("publishing", "column-count", ColumnCountDemo);
export const ColumnHeight: Story = standardStory("publishing", "column-height", ColumnHeightDemo);
export const ColumnWidth: Story = standardStory("publishing", "column-width", ColumnWidthDemo);
export const ColumnFill: Story = standardStory("publishing", "column-fill", ColumnFillDemo);
export const ColumnWrap: Story = standardStory("publishing", "column-wrap", ColumnWrapDemo);
export const ColumnSpan: Story = standardStory("publishing", "column-span", ColumnSpanPublishingDemo);
export const BreakBefore: Story = standardStory("publishing", "break-before", BreakBeforeDemo);
export const BreakAfter: Story = standardStory("publishing", "break-after", BreakAfterDemo);
export const BreakInside: Story = standardStory("publishing", "break-inside", BreakInsideDemo);
export const BoxDecorationBreak: Story = standardStory("publishing", "box-decoration-break", BoxDecorationBreakPublishingDemo);
export const Page: Story = standardStory("publishing", "page", PagePublishingDemo);
export const Orphans: Story = standardStory("publishing", "orphans", OrphansDemo);
export const Widows: Story = standardStory("publishing", "widows", WidowsDemo);
export const Running: Story = standardStory("publishing", "running", RunningPublishingDemo);
export const BookmarkLevel: Story = standardStory("publishing", "bookmark-level", BookmarkLevelPublishingDemo);
export const BookmarkLabel: Story = standardStory("publishing", "bookmark-label", BookmarkLabelPublishingDemo);
export const BookmarkState: Story = standardStory("publishing", "bookmark-state", BookmarkStatePublishingDemo);
export const FootnoteDisplay: Story = standardStory("publishing", "footnote-display", FootnoteDisplayPublishingDemo);
export const FootnotePolicy: Story = standardStory("publishing", "footnote-policy", FootnotePolicyPublishingDemo);
