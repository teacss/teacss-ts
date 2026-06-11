import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { FiltersDemo } from "./FiltersDemo";

const meta = {
  title: "rules/filters",
  component: FiltersDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof FiltersDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(FiltersDemo) };
export const Blur: Story = { name: "blur", render: propRender("filters", "blur") };
export const DropShadow: Story = { name: "drop-shadow", render: propRender("filters", "drop-shadow") };
export const Brightness: Story = { name: "brightness", render: propRender("filters", "brightness") };
export const Grayscale: Story = { name: "grayscale", render: propRender("filters", "grayscale") };
export const HueRotate: Story = { name: "hue-rotate", render: propRender("filters", "hue-rotate") };
export const Filter: Story = { name: "filter", render: propRender("filters", "filter") };
