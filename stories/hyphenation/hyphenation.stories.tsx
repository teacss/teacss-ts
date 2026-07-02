import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { HyphenateCharacterDemo, HyphensDemo } from "../typography/TypographyDemo";

const meta = {
  title: "standard/hyphenation",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Hyphens: Story = { name: "hyphens", render: propRender("hyphenation", "hyphens", HyphensDemo) };
export const HyphenateCharacter: Story = { name: "hyphenate-character", render: propRender("hyphenation", "hyphenate-character", HyphenateCharacterDemo) };
export const HyphenateLimitZone: Story = { name: "hyphenate-limit-zone", render: propRender("hyphenation", "hyphenate-limit-zone") };
export const HyphenateLimitChars: Story = { name: "hyphenate-limit-chars", render: propRender("hyphenation", "hyphenate-limit-chars") };
export const HyphenateLimitLines: Story = { name: "hyphenate-limit-lines", render: propRender("hyphenation", "hyphenate-limit-lines") };
export const HyphenateLimitLast: Story = { name: "hyphenate-limit-last", render: propRender("hyphenation", "hyphenate-limit-last") };
