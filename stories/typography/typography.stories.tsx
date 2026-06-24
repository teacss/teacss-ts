import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  ContentDemo,
  ContentVisibilityDemo,
  CounterIncrementDemo,
  CounterResetDemo,
  CounterSetDemo,
  HyphensDemo,
  LetterSpacingDemo,
  LineClampDemo,
  LineHeightDemo,
  ListImageDemo,
  ListStylePositionDemo,
  ListStyleTypeDemo,
  OverflowWrapDemo,
  TabSizeDemo,
  VerticalAlignDemo,
  WhiteSpaceDemo,
  WordBreakDemo,
  WordSpacingDemo,
  WritingModeDemo,
} from "./TypographyDemo";

const meta = {
  title: "rules/typography",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const LineHeight: Story = { name: "line-height", render: propRender("typography", "line-height", LineHeightDemo) };
export const LineClamp: Story = { name: "line-clamp", render: propRender("typography", "line-clamp", LineClampDemo) };
export const ListStylePosition: Story = { name: "list-style-position", render: propRender("typography", "list-style-position", ListStylePositionDemo) };
export const ListStyleType: Story = { name: "list-style-type", render: propRender("typography", "list-style-type", ListStyleTypeDemo) };
export const ListImage: Story = { name: "list-style-image", render: propRender("typography", "list-style-image", ListImageDemo) };
export const LetterSpacing: Story = { name: "letter-spacing", render: propRender("typography", "letter-spacing", LetterSpacingDemo) };
export const WordSpacing: Story = { name: "word-spacing", render: propRender("typography", "word-spacing", WordSpacingDemo) };
export const WordBreak: Story = { name: "word-break", render: propRender("typography", "word-break", WordBreakDemo) };
export const OverflowWrap: Story = { name: "overflow-wrap", render: propRender("typography", "overflow-wrap", OverflowWrapDemo) };
export const WhiteSpace: Story = { name: "white-space", render: propRender("typography", "white-space", WhiteSpaceDemo) };
export const VerticalAlign: Story = { name: "vertical-align", render: propRender("typography", "vertical-align", VerticalAlignDemo) };
export const WritingMode: Story = { name: "writing-mode", render: propRender("typography", "writing-mode", WritingModeDemo) };
export const Hyphens: Story = { name: "hyphens", render: propRender("typography", "hyphens", HyphensDemo) };
export const Content: Story = { name: "content", render: propRender("typography", "content", ContentDemo) };
export const TabSize: Story = { name: "tab-size", render: propRender("typography", "tab-size", TabSizeDemo) };
export const ContentVisibility: Story = { name: "content-visibility", render: propRender("typography", "content-visibility", ContentVisibilityDemo) };
export const CounterIncrement: Story = { name: "counter-increment", render: propRender("typography", "counter-increment", CounterIncrementDemo) };
export const CounterReset: Story = { name: "counter-reset", render: propRender("typography", "counter-reset", CounterResetDemo) };
export const CounterSet: Story = { name: "counter-set", render: propRender("typography", "counter-set", CounterSetDemo) };
