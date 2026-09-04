import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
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
  FilterOpacityDemo,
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
const story = standardStories("filters");

export const Blur: Story = story("blur", BlurDemo);
export const Brightness: Story = story("brightness", BrightnessDemo);
export const Contrast: Story = story("contrast", ContrastDemo);
export const Grayscale: Story = story("grayscale", GrayscaleDemo);
export const Invert: Story = story("invert", InvertDemo);
export const Saturate: Story = story("saturate", SaturateDemo);
export const Sepia: Story = story("sepia", SepiaDemo);
export const HueRotate: Story = story("hue-rotate", HueRotateDemo);
export const DropShadow: Story = story("drop-shadow", DropShadowDemo);
export const FilterOpacity: Story = story("filter-opacity", FilterOpacityDemo);
export const Filter: Story = story("filter", FilterDemo);
export const BackdropBlur: Story = story("backdrop-blur", BackdropBlurDemo);
export const BackdropBrightness: Story = story("backdrop-brightness", BackdropBrightnessDemo);
export const BackdropContrast: Story = story("backdrop-contrast", BackdropContrastDemo);
export const BackdropGrayscale: Story = story("backdrop-grayscale", BackdropGrayscaleDemo);
export const BackdropInvert: Story = story("backdrop-invert", BackdropInvertDemo);
export const BackdropSaturate: Story = story("backdrop-saturate", BackdropSaturateDemo);
export const BackdropSepia: Story = story("backdrop-sepia", BackdropSepiaDemo);
export const BackdropHueRotate: Story = story("backdrop-hue-rotate", BackdropHueRotateDemo);
export const BackdropOpacity: Story = story("backdrop-opacity", BackdropOpacityDemo);
export const BackdropFilter: Story = story("backdrop-filter", BackdropFilterDemo);
export const ColorInterpolationFilters: Story = story("color-interpolation-filters", ColorInterpolationFiltersDemo);
export const FloodColor: Story = story("flood-color", FloodColorDemo);
export const FloodOpacity: Story = story("flood-opacity", FloodOpacityDemo);
export const LightingColor: Story = story("lighting-color", LightingColorDemo);
