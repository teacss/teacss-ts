import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { FiltersDemo } from "./FiltersDemo";

const meta = {
  title: "rules/filters",
  component: FiltersDemo,
} satisfies Meta<typeof FiltersDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(FiltersDemo) };
export const Blur: Story = { name: "blur", render: propRender("filters", "blur") };
export const Brightness: Story = { name: "brightness", render: propRender("filters", "brightness") };
export const Contrast: Story = { name: "contrast", render: propRender("filters", "contrast") };
export const DropShadow: Story = { name: "drop-shadow", render: propRender("filters", "drop-shadow") };
export const Grayscale: Story = { name: "grayscale", render: propRender("filters", "grayscale") };
export const HueRotate: Story = { name: "hue-rotate", render: propRender("filters", "hue-rotate") };
export const Invert: Story = { name: "invert", render: propRender("filters", "invert") };
export const Saturate: Story = { name: "saturate", render: propRender("filters", "saturate") };
export const Sepia: Story = { name: "sepia", render: propRender("filters", "sepia") };
export const Filter: Story = { name: "filter", render: propRender("filters", "filter") };
export const BackdropBlur: Story = { name: "backdrop-blur", render: propRender("filters", "backdrop-blur") };
export const BackdropBrightness: Story = { name: "backdrop-brightness", render: propRender("filters", "backdrop-brightness") };
export const BackdropContrast: Story = { name: "backdrop-contrast", render: propRender("filters", "backdrop-contrast") };
export const BackdropGrayscale: Story = { name: "backdrop-grayscale", render: propRender("filters", "backdrop-grayscale") };
export const BackdropHueRotate: Story = { name: "backdrop-hue-rotate", render: propRender("filters", "backdrop-hue-rotate") };
export const BackdropInvert: Story = { name: "backdrop-invert", render: propRender("filters", "backdrop-invert") };
export const BackdropOpacity: Story = { name: "backdrop-opacity", render: propRender("filters", "backdrop-opacity") };
export const BackdropSaturate: Story = { name: "backdrop-saturate", render: propRender("filters", "backdrop-saturate") };
export const BackdropSepia: Story = { name: "backdrop-sepia", render: propRender("filters", "backdrop-sepia") };
export const BackdropFilter: Story = { name: "backdrop-filter", render: propRender("filters", "backdrop-filter") };
