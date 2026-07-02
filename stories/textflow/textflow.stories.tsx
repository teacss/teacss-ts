import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { TextWrapDemo, TextWrapModeDemo, TextWrapStyleDemo } from "../text/TextDemo";
import { LineBreakDemo, OverflowWrapDemo, TextBoxEdgeDemo, TextBoxTrimDemo, WhiteSpaceCollapseDemo, WhiteSpaceDemo, WordBreakDemo } from "../typography/TypographyDemo";

const meta = {
  title: "standard/textflow",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextBoxTrim: Story = { name: "text-box-trim", render: propRender("textflow", "text-box-trim", TextBoxTrimDemo) };
export const TextBoxEdge: Story = { name: "text-box-edge", render: propRender("textflow", "text-box-edge", TextBoxEdgeDemo) };
export const TextWrap: Story = { name: "text-wrap", render: propRender("textflow", "text-wrap", TextWrapDemo) };
export const TextWrapMode: Story = { name: "text-wrap-mode", render: propRender("textflow", "text-wrap-mode", TextWrapModeDemo) };
export const TextWrapStyle: Story = { name: "text-wrap-style", render: propRender("textflow", "text-wrap-style", TextWrapStyleDemo) };
export const WhiteSpace: Story = { name: "white-space", render: propRender("textflow", "white-space", WhiteSpaceDemo) };
export const WhiteSpaceCollapse: Story = { name: "white-space-collapse", render: propRender("textflow", "white-space-collapse", WhiteSpaceCollapseDemo) };
export const WhiteSpaceTrim: Story = { name: "white-space-trim", render: propRender("textflow", "white-space-trim") };
export const WrapBefore: Story = { name: "wrap-before", render: propRender("textflow", "wrap-before") };
export const WrapAfter: Story = { name: "wrap-after", render: propRender("textflow", "wrap-after") };
export const WrapInside: Story = { name: "wrap-inside", render: propRender("textflow", "wrap-inside") };
export const LineBreak: Story = { name: "line-break", render: propRender("textflow", "line-break", LineBreakDemo) };
export const OverflowWrap: Story = { name: "overflow-wrap", render: propRender("textflow", "overflow-wrap", OverflowWrapDemo) };
export const WordBreak: Story = { name: "word-break", render: propRender("textflow", "word-break", WordBreakDemo) };
