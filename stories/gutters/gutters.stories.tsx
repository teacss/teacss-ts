import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { propRender } from "../_vocab/vocabRender";
import { GapDemo } from "../flexbox/FlexboxDemo";
import { RuleBreakDemo, RuleColorDemo, RuleDemo, RuleInsetDemo, RuleOverlapDemo, RuleStyleDemo, RuleVisibilityItemsDemo, RuleWidthDemo } from "./GapsDemo";

const meta = {
  title: "standard/gutters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gap: Story = standardStory("gutters", "gap", GapDemo);

const legacyGapStory = (name: "column-gap" | "row-gap"): Story => ({
  name,
  render: propRender("gutters", "gap", GapDemo),
  parameters: {
    docs: {
      disable: true,
    },
  },
});

// Keep old direct Storybook URLs loadable after column-gap and row-gap merged into gap.
export const ColumnGap: Story = legacyGapStory("column-gap");
export const RowGap: Story = legacyGapStory("row-gap");

export const Rule: Story = standardStory("gutters", "rule", RuleDemo);
export const RuleBreak: Story = standardStory("gutters", "rule-break", RuleBreakDemo);
export const RuleColor: Story = standardStory("gutters", "rule-color", RuleColorDemo);
export const RuleInset: Story = standardStory("gutters", "rule-inset", RuleInsetDemo);
export const RuleOverlap: Story = standardStory("gutters", "rule-overlap", RuleOverlapDemo);
export const RuleStyle: Story = standardStory("gutters", "rule-style", RuleStyleDemo);
export const RuleVisibilityItems: Story = standardStory("gutters", "rule-visibility-items", RuleVisibilityItemsDemo);
export const RuleWidth: Story = standardStory("gutters", "rule-width", RuleWidthDemo);
