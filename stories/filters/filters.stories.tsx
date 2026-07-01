import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  BackdropBlurDemo,
  BackdropBrightnessDemo,
  BackdropContrastDemo,
  BackdropFilterDemo,
  BackdropGrayscaleDemo,
  BackdropHueRotateDemo,
  BackdropInvertDemo,
  BackdropOpacityDemo,
  BackdropSaturateDemo,
  BackdropSepiaDemo,
  BlurDemo,
  BrightnessDemo,
  ColorInterpolationFiltersDemo,
  ContrastDemo,
  DropShadowDemo,
  FilterDemo,
  FloodColorDemo,
  FloodOpacityDemo,
  GrayscaleDemo,
  HueRotateDemo,
  InvertDemo,
  LightingColorDemo,
  SaturateDemo,
  SepiaDemo,
} from "./FiltersDemo";

const meta = {
  title: "standard/filters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Blur: Story = { name: "blur", render: propRender("filters", "blur", BlurDemo) };
export const Brightness: Story = { name: "brightness", render: propRender("filters", "brightness", BrightnessDemo) };
export const Contrast: Story = { name: "contrast", render: propRender("filters", "contrast", ContrastDemo) };
export const DropShadow: Story = { name: "drop-shadow", render: propRender("filters", "drop-shadow", DropShadowDemo) };
export const Grayscale: Story = { name: "grayscale", render: propRender("filters", "grayscale", GrayscaleDemo) };
export const HueRotate: Story = { name: "hue-rotate", render: propRender("filters", "hue-rotate", HueRotateDemo) };
export const Invert: Story = { name: "invert", render: propRender("filters", "invert", InvertDemo) };
export const Saturate: Story = { name: "saturate", render: propRender("filters", "saturate", SaturateDemo) };
export const Sepia: Story = { name: "sepia", render: propRender("filters", "sepia", SepiaDemo) };
export const Filter: Story = { name: "filter", render: propRender("filters", "filter", FilterDemo) };
export const BackdropBlur: Story = { name: "backdrop-blur", render: propRender("filters", "backdrop-blur", BackdropBlurDemo) };
export const BackdropBrightness: Story = { name: "backdrop-brightness", render: propRender("filters", "backdrop-brightness", BackdropBrightnessDemo) };
export const BackdropContrast: Story = { name: "backdrop-contrast", render: propRender("filters", "backdrop-contrast", BackdropContrastDemo) };
export const BackdropGrayscale: Story = { name: "backdrop-grayscale", render: propRender("filters", "backdrop-grayscale", BackdropGrayscaleDemo) };
export const BackdropHueRotate: Story = { name: "backdrop-hue-rotate", render: propRender("filters", "backdrop-hue-rotate", BackdropHueRotateDemo) };
export const BackdropInvert: Story = { name: "backdrop-invert", render: propRender("filters", "backdrop-invert", BackdropInvertDemo) };
export const BackdropOpacity: Story = { name: "backdrop-opacity", render: propRender("filters", "backdrop-opacity", BackdropOpacityDemo) };
export const BackdropSaturate: Story = { name: "backdrop-saturate", render: propRender("filters", "backdrop-saturate", BackdropSaturateDemo) };
export const BackdropSepia: Story = { name: "backdrop-sepia", render: propRender("filters", "backdrop-sepia", BackdropSepiaDemo) };
export const BackdropFilter: Story = { name: "backdrop-filter", render: propRender("filters", "backdrop-filter", BackdropFilterDemo) };
export const ColorInterpolationFilters: Story = { name: "color-interpolation-filters", render: propRender("filters", "color-interpolation-filters", ColorInterpolationFiltersDemo) };
export const FloodColor: Story = { name: "flood-color", render: propRender("filters", "flood-color", FloodColorDemo) };
export const FloodOpacity: Story = { name: "flood-opacity", render: propRender("filters", "flood-opacity", FloodOpacityDemo) };
export const LightingColor: Story = { name: "lighting-color", render: propRender("filters", "lighting-color", LightingColorDemo) };
