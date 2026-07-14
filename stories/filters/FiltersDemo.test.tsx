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
      renderToStaticMarkup(<FilterOpacityDemo />) +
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
      renderToStaticMarkup(<BackdropFilterDemo />) +
      renderToStaticMarkup(<ColorInterpolationFiltersDemo />) +
      renderToStaticMarkup(<FloodColorDemo />) +
      renderToStaticMarkup(<FloodOpacityDemo />) +
      renderToStaticMarkup(<LightingColorDemo />);

    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("bg-image:[linear-gradient(135deg,#1e1b4b_0%,#0f766e_35%,#ec4899_65%,#fde047_100%)]")).toEqual(true);
    expect(html.includes("clip-path:[polygon(50%_0,100%_100%,0_100%)]")).toEqual(true);
    expect(html.includes("bg-image:[repeating-linear-gradient(45deg,#0f766e_0_12px,#ec4899_12px_24px,#fde047_24px_36px)]")).toEqual(true);
    expect(html.includes("backdrop-filter:[blur(4px)]")).toEqual(true);
    expect(html.includes("<feFlood")).toEqual(true);
    expect(html.includes("<feDiffuseLighting")).toEqual(true);
    expect(html.includes("color-interpolation-filters:linearRGB")).toEqual(true);
  });

  it("documents the foreground opacity filter component independently from the opacity property", () => {
    const html = renderToStaticMarkup(<FilterOpacityDemo />);

    expect(html.includes("filter-opacity:50")).toEqual(true);
    expect(html.includes('syntax-variable">--T-opacity</span>')).toEqual(true);
    expect(html.includes("Multiplies the intermediate foreground-filter image&#x27;s alpha to 50%")).toEqual(true);
    expect(html.includes("later filter functions consume that result")).toEqual(true);
    expect(html.includes("does not interpolate blur or color-filter parameters")).toEqual(true);
    expect(html.includes("Runs the foreground filter pipeline at 50% strength")).toEqual(false);
  });

  it("describes filter resets with their order-sensitive cn() merge behavior", () => {
    const html = renderToStaticMarkup(<FilterDemo />) + renderToStaticMarkup(<BackdropFilterDemo />);

    expect(html.includes("In cn(), filter:none removes foreground filter components that come before it; a component that comes later starts the composed pipeline again.")).toEqual(true);
    expect(html.includes("In cn(), backdrop-filter:none removes backdrop filter components that come before it; a component that comes later starts the composed pipeline again.")).toEqual(true);
  });

  it("omits the removed bare filter pipeline tokens", () => {
    const filterHtml = renderToStaticMarkup(<FilterDemo />);
    const backdropFilterHtml = renderToStaticMarkup(<BackdropFilterDemo />);

    expect(filterHtml.includes('data-token="filter"')).toEqual(false);
    expect(backdropFilterHtml.includes('data-token="backdrop-filter"')).toEqual(false);
    expect(filterHtml.includes("Emits TeaCSS&#x27;s composed foreground filter pipeline by itself")).toEqual(false);
    expect(backdropFilterHtml.includes("Emits TeaCSS&#x27;s composed backdrop-filter pipeline by itself")).toEqual(false);
    expect(filterHtml.includes("The bare filter token is not provided.")).toEqual(true);
    expect(backdropFilterHtml.includes("The bare backdrop-filter token is not provided.")).toEqual(true);
  });

  it("teaches percentages above 100 with the correct function-specific behavior", () => {
    const brightnessHtml = renderToStaticMarkup(<BrightnessDemo />);
    const contrastHtml = renderToStaticMarkup(<ContrastDemo />);
    const saturateHtml = renderToStaticMarkup(<SaturateDemo />);
    const grayscaleHtml = renderToStaticMarkup(<GrayscaleDemo />);
    const backdropBrightnessHtml = renderToStaticMarkup(<BackdropBrightnessDemo />);
    const backdropOpacityHtml = renderToStaticMarkup(<BackdropOpacityDemo />);

    expect(brightnessHtml.includes('class="brightness:150 w:[132px]')).toEqual(true);
    expect(contrastHtml.includes('class="contrast:150 w:[132px]')).toEqual(true);
    expect(saturateHtml.includes('class="saturate:150 w:[132px]')).toEqual(true);
    expect(backdropBrightnessHtml.includes('class="backdrop-brightness:150 position:absolute')).toEqual(true);
    expect(brightnessHtml.includes("Applies a 150% linear multiplier to the element&#x27;s RGB channels, making it appear brighter.")).toEqual(true);
    expect(contrastHtml.includes("Increases the element&#x27;s contrast to 150%.")).toEqual(true);
    expect(saturateHtml.includes("Increases the element&#x27;s color intensity to 150%.")).toEqual(true);
    expect(grayscaleHtml.includes("Values above 100% are valid, but the used grayscale amount is clamped to 100%.")).toEqual(true);
    expect(backdropOpacityHtml.includes("opacity() clamps its multiplier to 100% before later filter functions consume the result")).toEqual(true);
  });
});
