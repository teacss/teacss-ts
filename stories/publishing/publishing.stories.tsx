import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/publishing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Page: Story = { name: "page", render: propRender("publishing", "page") };
export const Orphans: Story = { name: "orphans", render: propRender("publishing", "orphans") };
export const Widows: Story = { name: "widows", render: propRender("publishing", "widows") };
export const Running: Story = { name: "running", render: propRender("publishing", "running") };
export const BookmarkLevel: Story = { name: "bookmark-level", render: propRender("publishing", "bookmark-level") };
export const BookmarkLabel: Story = { name: "bookmark-label", render: propRender("publishing", "bookmark-label") };
export const BookmarkState: Story = { name: "bookmark-state", render: propRender("publishing", "bookmark-state") };
export const FootnoteDisplay: Story = { name: "footnote-display", render: propRender("publishing", "footnote-display") };
export const FootnotePolicy: Story = { name: "footnote-policy", render: propRender("publishing", "footnote-policy") };
