import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  BackdropBlurDemo,
  BackdropBrightnessDemo,
  BackdropContrastDemo,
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

const expectTokens = (html: string, tokens: readonly string[]) => {
  for (const token of tokens) expect(html).toContain(token);
};

test("foreground filter demos teach baseline, lower, and stronger values", () => {
  const html = renderToStaticMarkup(
    <>
      <BlurDemo />
      <BrightnessDemo />
      <ContrastDemo />
      <GrayscaleDemo />
      <HueRotateDemo />
      <InvertDemo />
      <SaturateDemo />
      <SepiaDemo />
      <DropShadowDemo />
      <FilterDemo />
    </>,
  );

  expectTokens(html, [
    "blur:none",
    "blur:1x",
    "blur:3x",
    "blur:6x",
    "brightness:50",
    "brightness:100",
    "brightness:150",
    "contrast:50",
    "contrast:100",
    "contrast:200",
    "grayscale:0",
    "grayscale:50",
    "grayscale:100",
    "hue-rotate:45",
    "hue-rotate:90",
    "hue-rotate:180",
    "invert:0",
    "invert:50",
    "invert:100",
    "saturate:0",
    "saturate:100",
    "saturate:200",
    "sepia:0",
    "sepia:50",
    "sepia:100",
    "drop-shadow:1x",
    "drop-shadow:3x",
    "drop-shadow:5x",
  ]);
  expect(html).toContain("Filters compose");
});

test("backdrop filter demos compare baseline, moderate, and strong backdrop effects", () => {
  const html = renderToStaticMarkup(
    <>
      <BackdropBlurDemo />
      <BackdropBrightnessDemo />
      <BackdropContrastDemo />
      <BackdropGrayscaleDemo />
      <BackdropHueRotateDemo />
      <BackdropInvertDemo />
      <BackdropOpacityDemo />
      <BackdropSaturateDemo />
      <BackdropSepiaDemo />
    </>,
  );

  expectTokens(html, [
    "backdrop-blur:none",
    "backdrop-blur:2x",
    "backdrop-blur:4x",
    "backdrop-brightness:50",
    "backdrop-brightness:100",
    "backdrop-brightness:150",
    "backdrop-contrast:50",
    "backdrop-contrast:100",
    "backdrop-contrast:200",
    "backdrop-grayscale:0",
    "backdrop-grayscale:50",
    "backdrop-grayscale:100",
    "backdrop-hue-rotate:45",
    "backdrop-hue-rotate:90",
    "backdrop-hue-rotate:180",
    "backdrop-invert:0",
    "backdrop-invert:50",
    "backdrop-invert:100",
    "backdrop-opacity:25",
    "backdrop-opacity:50",
    "backdrop-opacity:100",
    "backdrop-saturate:50",
    "backdrop-saturate:100",
    "backdrop-saturate:200",
    "backdrop-sepia:0",
    "backdrop-sepia:50",
    "backdrop-sepia:100",
  ]);
  expect(html).toContain("content behind the panel");
  expect(html).toContain("baseline");
});
