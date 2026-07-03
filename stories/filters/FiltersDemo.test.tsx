import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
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

const filterTable = tables.filters as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => filterTable[property]?.map((row) => row.class) ?? [];
const expectGuidanceTokens = (html: string, tokens: readonly string[]) => {
  for (const token of tokens) expect(html).toContain(`data-token="${token}"`);
};

const foregroundDemos: [string, ComponentType][] = [
  ["blur", BlurDemo],
  ["brightness", BrightnessDemo],
  ["contrast", ContrastDemo],
  ["drop-shadow", DropShadowDemo],
  ["grayscale", GrayscaleDemo],
  ["hue-rotate", HueRotateDemo],
  ["invert", InvertDemo],
  ["saturate", SaturateDemo],
  ["sepia", SepiaDemo],
  ["filter", FilterDemo],
];

const backdropDemos: [string, ComponentType][] = [
  ["backdrop-blur", BackdropBlurDemo],
  ["backdrop-brightness", BackdropBrightnessDemo],
  ["backdrop-contrast", BackdropContrastDemo],
  ["backdrop-grayscale", BackdropGrayscaleDemo],
  ["backdrop-hue-rotate", BackdropHueRotateDemo],
  ["backdrop-invert", BackdropInvertDemo],
  ["backdrop-opacity", BackdropOpacityDemo],
  ["backdrop-saturate", BackdropSaturateDemo],
  ["backdrop-sepia", BackdropSepiaDemo],
  ["backdrop-filter", BackdropFilterDemo],
];

const filterEffectDemos: [string, ComponentType][] = [
  ["color-interpolation-filters", ColorInterpolationFiltersDemo],
  ["flood-color", FloodColorDemo],
  ["flood-opacity", FloodOpacityDemo],
  ["lighting-color", LightingColorDemo],
];

test.each(foregroundDemos)("%s demo teaches every generated foreground filter token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  expectGuidanceTokens(html, generatedTokens(property));
});

test.each(backdropDemos)("%s demo teaches every generated backdrop filter token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  expectGuidanceTokens(html, generatedTokens(property));
  expect(html).toContain("content behind");
});

test.each(filterEffectDemos)("%s demo teaches every generated SVG filter-effects token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const tokens = generatedTokens(property);

  expect(tokens.length).toBeGreaterThan(0);
  expectGuidanceTokens(html, tokens);
  expect(html).toContain("filter primitive");
});

test("filter demos explain foreground composition and backdrop composition", () => {
  const html = renderToStaticMarkup(
    <>
      <FilterDemo />
      <BackdropFilterDemo />
    </>,
  );

  expect(html).toContain("Filters compose");
  expect(html).toContain("backdrop-filter composes");
});

test("filter samples apply TeaCSS classes instead of inline filter properties", () => {
  const foregroundHtml = renderToStaticMarkup(
    <>
      <BlurDemo />
      <FilterDemo />
    </>,
  );
  const foregroundSamples = Array.from(foregroundHtml.matchAll(/class="[^"]*(?:blur:|filter|brightness:150)[^"]*" style="([^"]*)"/g));

  expect(foregroundSamples.length > 0).toEqual(true);
  for (const sample of foregroundSamples) expect(sample[1]?.includes("filter:")).toEqual(false);
  expect(foregroundHtml).toContain('class="filter blur:3x brightness:150 saturate:150"');

  const backdropHtml = renderToStaticMarkup(
    <>
      <BackdropBlurDemo />
      <BackdropOpacityDemo />
      <BackdropFilterDemo />
    </>,
  );
  const backdropSamples = Array.from(backdropHtml.matchAll(/class="[^"]*backdrop-[^"]*" style="([^"]*)"/g));

  expect(backdropSamples.length > 0).toEqual(true);
  for (const sample of backdropSamples) {
    expect(sample[1]?.includes("backdrop-filter")).toEqual(false);
    expect(sample[1]?.includes("-webkit-backdrop-filter")).toEqual(false);
  }
  expect(backdropHtml).toContain('class="backdrop-filter backdrop-blur:4x backdrop-saturate:150"');
  expect(backdropHtml).toContain('class="backdrop-blur:4x backdrop-opacity:50"');
});
