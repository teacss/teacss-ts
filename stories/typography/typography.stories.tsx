import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { TypographyDemo } from "./TypographyDemo";

const meta = {
  title: "rules/typography",
  component: TypographyDemo,
} satisfies Meta<typeof TypographyDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(TypographyDemo) };
export const LineHeight: Story = { name: "line-height", render: propRender("typography", "line-height") };
export const LineClamp: Story = { name: "line-clamp", render: propRender("typography", "line-clamp") };
export const ListStylePosition: Story = { name: "list-style-position", render: propRender("typography", "list-style-position") };
export const ListStyleType: Story = { name: "list-style-type", render: propRender("typography", "list-style-type") };
export const LetterSpacing: Story = { name: "letter-spacing", render: propRender("typography", "letter-spacing") };
export const WordSpacing: Story = { name: "word-spacing", render: propRender("typography", "word-spacing") };
export const WordBreak: Story = { name: "word-break", render: propRender("typography", "word-break") };
export const OverflowWrap: Story = { name: "overflow-wrap", render: propRender("typography", "overflow-wrap") };
export const WhiteSpace: Story = { name: "white-space", render: propRender("typography", "white-space") };
export const VerticalAlign: Story = { name: "vertical-align", render: propRender("typography", "vertical-align") };
export const WritingMode: Story = { name: "writing-mode", render: propRender("typography", "writing-mode") };
export const Hyphens: Story = { name: "hyphens", render: propRender("typography", "hyphens") };
export const Content: Story = { name: "content", render: propRender("typography", "content") };
export const TabSize: Story = { name: "tab-size", render: propRender("typography", "tab-size") };
export const ContentVisibility: Story = { name: "content-visibility", render: propRender("typography", "content-visibility") };
export const CounterIncrement: Story = { name: "counter-increment", render: propRender("typography", "counter-increment") };
export const CounterReset: Story = { name: "counter-reset", render: propRender("typography", "counter-reset") };
export const CounterSet: Story = { name: "counter-set", render: propRender("typography", "counter-set") };
export const ListImage: Story = { name: "list-image", render: propRender("typography", "list-image") };
