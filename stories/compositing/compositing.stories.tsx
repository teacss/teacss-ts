import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { ColorInterpolationFiltersDemo, FloodColorDemo, FloodOpacityDemo, LightingColorDemo } from "../filters/FiltersDemo";
import { BackgroundBlendModeDemo, IsolationDemo, MixBlendModeDemo, OpacityDemo } from "./CompositingDemo";

const meta = {
  title: "standard/compositing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Opacity: Story = standardStory("compositing", "opacity", OpacityDemo);
export const MixBlendMode: Story = standardStory("compositing", "mix-blend-mode", MixBlendModeDemo);
export const BackgroundBlendMode: Story = standardStory("compositing", "background-blend-mode", BackgroundBlendModeDemo);
export const Isolation: Story = standardStory("compositing", "isolation", IsolationDemo);
export const ColorInterpolationFilters: Story = standardStory("compositing", "color-interpolation-filters", ColorInterpolationFiltersDemo);
export const FloodColor: Story = standardStory("compositing", "flood-color", FloodColorDemo);
export const FloodOpacity: Story = standardStory("compositing", "flood-opacity", FloodOpacityDemo);
export const LightingColor: Story = standardStory("compositing", "lighting-color", LightingColorDemo);
