import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { TextOrientationDemo } from "../text/TextDemo";
import { DirectionDemo, TextCombineUprightDemo, WritingModeDemo } from "../typography/TypographyDemo";

const meta = {
  title: "standard/writing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const WritingMode: Story = { name: "writing-mode", render: propRender("writing", "writing-mode", WritingModeDemo) };
export const Direction: Story = { name: "direction", render: propRender("writing", "direction", DirectionDemo) };
export const UnicodeBidi: Story = { name: "unicode-bidi", render: propRender("writing", "unicode-bidi") };
export const TextOrientation: Story = { name: "text-orientation", render: propRender("writing", "text-orientation", TextOrientationDemo) };
export const TextCombineUpright: Story = { name: "text-combine-upright", render: propRender("writing", "text-combine-upright", TextCombineUprightDemo) };
export const RubyPosition: Story = { name: "ruby-position", render: propRender("writing", "ruby-position") };
export const RubyAlign: Story = { name: "ruby-align", render: propRender("writing", "ruby-align") };
export const RubyMerge: Story = { name: "ruby-merge", render: propRender("writing", "ruby-merge") };
export const RubyOverhang: Story = { name: "ruby-overhang", render: propRender("writing", "ruby-overhang") };
