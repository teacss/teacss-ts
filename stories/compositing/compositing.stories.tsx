import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ColorInterpolationFiltersDemo, FloodColorDemo, FloodOpacityDemo, LightingColorDemo } from "../filters/FiltersDemo";
import { BackgroundBlendModeDemo, IsolationDemo, MixBlendModeDemo, OpacityDemo } from "./CompositingDemo";

const meta = {
  title: "standard/compositing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Opacity: Story = { name: "opacity", render: propRender("compositing", "opacity", OpacityDemo) };
export const MixBlendMode: Story = { name: "mix-blend-mode", render: propRender("compositing", "mix-blend-mode", MixBlendModeDemo) };
export const BackgroundBlendMode: Story = { name: "background-blend-mode", render: propRender("compositing", "background-blend-mode", BackgroundBlendModeDemo) };
export const Isolation: Story = { name: "isolation", render: propRender("compositing", "isolation", IsolationDemo) };
export const ColorInterpolationFilters: Story = { name: "color-interpolation-filters", render: propRender("compositing", "color-interpolation-filters", ColorInterpolationFiltersDemo) };
export const FloodColor: Story = { name: "flood-color", render: propRender("compositing", "flood-color", FloodColorDemo) };
export const FloodOpacity: Story = { name: "flood-opacity", render: propRender("compositing", "flood-opacity", FloodOpacityDemo) };
export const LightingColor: Story = { name: "lighting-color", render: propRender("compositing", "lighting-color", LightingColorDemo) };
