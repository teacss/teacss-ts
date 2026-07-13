import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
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

describe("filter story presentation", () => {
  it("uses TeaCSS classes for ordinary layout and paint across all filter pages", () => {
    const html =
      renderToStaticMarkup(<BlurDemo />) +
      renderToStaticMarkup(<BrightnessDemo />) +
      renderToStaticMarkup(<ContrastDemo />) +
      renderToStaticMarkup(<GrayscaleDemo />) +
      renderToStaticMarkup(<InvertDemo />) +
      renderToStaticMarkup(<SaturateDemo />) +
      renderToStaticMarkup(<SepiaDemo />) +
      renderToStaticMarkup(<HueRotateDemo />) +
      renderToStaticMarkup(<DropShadowDemo />) +
      renderToStaticMarkup(<FilterDemo />) +
      renderToStaticMarkup(<BackdropBlurDemo />) +
      renderToStaticMarkup(<BackdropBrightnessDemo />) +
      renderToStaticMarkup(<BackdropContrastDemo />) +
      renderToStaticMarkup(<BackdropGrayscaleDemo />) +
      renderToStaticMarkup(<BackdropInvertDemo />) +
      renderToStaticMarkup(<BackdropSaturateDemo />) +
      renderToStaticMarkup(<BackdropSepiaDemo />) +
      renderToStaticMarkup(<BackdropHueRotateDemo />) +
      renderToStaticMarkup(<BackdropOpacityDemo />) +
      renderToStaticMarkup(<BackdropFilterDemo />);

    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("bg-image:[linear-gradient(135deg,#1e1b4b_0%,#0f766e_35%,#ec4899_65%,#fde047_100%)]")).toEqual(true);
    expect(html.includes("clip-path:[polygon(50%_0,100%_100%,0_100%)]")).toEqual(true);
    expect(html.includes("bg-image:[repeating-linear-gradient(45deg,#0f766e_0_12px,#ec4899_12px_24px,#fde047_24px_36px)]")).toEqual(true);
    expect(html.includes("backdrop-filter:[blur(4px)]")).toEqual(true);
  });
});
