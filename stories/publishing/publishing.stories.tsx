import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BookmarkLabelDemo, BookmarkLevelDemo, BookmarkStateDemo, FootnoteDisplayDemo, FootnotePolicyDemo, RunningDemo } from "../counters/CountersDemo";
import { PageDemo } from "../layout/LayoutDemo";

const meta = {
  title: "standard/publishing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Page: Story = { name: "page", render: propRender("publishing", "page", PageDemo) };
export const Orphans: Story = { name: "orphans", render: propRender("publishing", "orphans") };
export const Widows: Story = { name: "widows", render: propRender("publishing", "widows") };
export const Running: Story = { name: "running", render: propRender("publishing", "running", RunningDemo) };
export const BookmarkLevel: Story = { name: "bookmark-level", render: propRender("publishing", "bookmark-level", BookmarkLevelDemo) };
export const BookmarkLabel: Story = { name: "bookmark-label", render: propRender("publishing", "bookmark-label", BookmarkLabelDemo) };
export const BookmarkState: Story = { name: "bookmark-state", render: propRender("publishing", "bookmark-state", BookmarkStateDemo) };
export const FootnoteDisplay: Story = { name: "footnote-display", render: propRender("publishing", "footnote-display", FootnoteDisplayDemo) };
export const FootnotePolicy: Story = { name: "footnote-policy", render: propRender("publishing", "footnote-policy", FootnotePolicyDemo) };
