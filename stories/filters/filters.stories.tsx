import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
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
  ContrastDemo,
  DropShadowDemo,
  FilterDemo,
  GrayscaleDemo,
  HueRotateDemo,
  InvertDemo,
  SaturateDemo,
  SepiaDemo,
} from "./FiltersDemo";

const meta = {
  title: "standard/filters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Blur: Story = standardStory("filters", "blur", BlurDemo);
export const Brightness: Story = standardStory("filters", "brightness", BrightnessDemo);
export const Contrast: Story = standardStory("filters", "contrast", ContrastDemo);
export const Grayscale: Story = standardStory("filters", "grayscale", GrayscaleDemo);
export const Invert: Story = standardStory("filters", "invert", InvertDemo);
export const Saturate: Story = standardStory("filters", "saturate", SaturateDemo);
export const Sepia: Story = standardStory("filters", "sepia", SepiaDemo);
export const HueRotate: Story = standardStory("filters", "hue-rotate", HueRotateDemo);
export const DropShadow: Story = standardStory("filters", "drop-shadow", DropShadowDemo);
export const Filter: Story = standardStory("filters", "filter", FilterDemo);
export const BackdropBlur: Story = standardStory("filters", "backdrop-blur", BackdropBlurDemo);
export const BackdropBrightness: Story = standardStory("filters", "backdrop-brightness", BackdropBrightnessDemo);
export const BackdropContrast: Story = standardStory("filters", "backdrop-contrast", BackdropContrastDemo);
export const BackdropGrayscale: Story = standardStory("filters", "backdrop-grayscale", BackdropGrayscaleDemo);
export const BackdropInvert: Story = standardStory("filters", "backdrop-invert", BackdropInvertDemo);
export const BackdropSaturate: Story = standardStory("filters", "backdrop-saturate", BackdropSaturateDemo);
export const BackdropSepia: Story = standardStory("filters", "backdrop-sepia", BackdropSepiaDemo);
export const BackdropHueRotate: Story = standardStory("filters", "backdrop-hue-rotate", BackdropHueRotateDemo);
export const BackdropOpacity: Story = standardStory("filters", "backdrop-opacity", BackdropOpacityDemo);
export const BackdropFilter: Story = standardStory("filters", "backdrop-filter", BackdropFilterDemo);
