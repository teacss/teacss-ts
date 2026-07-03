import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { ImageOrientationDemo, ImageRenderingDemo, ImageResolutionDemo, TextRenderingDemo, ViewTransitionNameDemo, WillChangeDemo } from "./RenderingDemo";

const renderingTable = tables.rendering as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => renderingTable[property]?.map((row) => row.class) ?? [];

const renderingDemos: [string, ComponentType][] = [
  ["will-change", WillChangeDemo],
  ["text-rendering", TextRenderingDemo],
  ["image-rendering", ImageRenderingDemo],
  ["image-orientation", ImageOrientationDemo],
  ["image-resolution", ImageResolutionDemo],
  ["view-transition-name", ViewTransitionNameDemo],
];

const expectTokens = (html: string, tokens: readonly string[]) => {
  for (const token of tokens) expect(html).toContain(token);
};

test.each(renderingDemos)("%s demo teaches every generated rendering token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("image-rendering demo teaches every standard scaling keyword and global reset", () => {
  const html = renderToStaticMarkup(<ImageRenderingDemo />);

  expectTokens(html, [
    "image-rendering:auto",
    "image-rendering:edge",
    "image-rendering:crisp-edges",
    "image-rendering:pixelated",
    "image-rendering:smooth",
    "image-rendering:high-quality",
    "image-rendering:inherit",
    "image-rendering:initial",
    "image-rendering:revert",
    "image-rendering:revert-layer",
    "image-rendering:unset",
  ]);
  expect(html).toContain("crisp pixel art");
  expect(html).toContain("smooth photos");
});

test("image-resolution demo teaches metadata, explicit density, snap, and combinations", () => {
  const html = renderToStaticMarkup(<ImageResolutionDemo />);

  expectTokens(html, [
    "image-resolution:from-image",
    "image-resolution:1dppx",
    "image-resolution:2dppx",
    "image-resolution:96dpi",
    "image-resolution:300dpi",
    "image-resolution:inherit",
    "image-resolution:initial",
    "image-resolution:revert",
    "image-resolution:revert-layer",
    "image-resolution:unset",
    "image-resolution:[from-image_snap]",
    "image-resolution:[from-image_300dpi]",
    "image-resolution:[300dpi_snap]",
  ]);
  expect(html).toContain("pixel density");
  expect(html).toContain("metadata or 300dpi");
  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("CSS.supports");
});

test("will-change demo teaches preparation hints plus cascade globals", () => {
  const html = renderToStaticMarkup(<WillChangeDemo />);

  expectTokens(html, ["will-change:auto", "will-change:scroll", "will-change:contents", "will-change:transform", "will-change:inherit", "will-change:initial", "will-change:revert", "will-change:revert-layer", "will-change:unset"]);
  expect(html).toContain("Use only for elements that are about to change");
  expect(html).toContain("promoted layer");
});

test("text-rendering demo teaches canonical values and TeaCSS aliases", () => {
  const html = renderToStaticMarkup(<TextRenderingDemo />);

  expectTokens(html, [
    "text-rendering:auto",
    "text-rendering:optimizeSpeed",
    "text-rendering:speed",
    "text-rendering:optimizeLegibility",
    "text-rendering:legibility",
    "text-rendering:geometricPrecision",
    "text-rendering:precision",
    "text-rendering:inherit",
    "text-rendering:initial",
    "text-rendering:revert",
    "text-rendering:revert-layer",
    "text-rendering:unset",
  ]);
  expect(html).toContain("Aliases");
  expect(html).toContain("fi fl ffi");
});

test("image orientation and view transition demos expose their generated values", () => {
  const html = renderToStaticMarkup(
    <>
      <ImageOrientationDemo />
      <ViewTransitionNameDemo />
    </>,
  );

  expectTokens(html, [
    "image-orientation:from-image",
    "image-orientation:none",
    "image-orientation:inherit",
    "image-orientation:initial",
    "image-orientation:revert",
    "image-orientation:revert-layer",
    "image-orientation:unset",
    "image-orientation:[90deg_flip]",
    "view-transition-name:none",
    "view-transition-name:header",
    "view-transition-name:[a]",
  ]);
  expect(html).toContain("EXIF");
  expect(html).toContain("View Transitions API");
  expect(html).toContain('data-support="browser-gated"');
});

test("view-transition-name examples do not inline the target property", () => {
  const html = renderToStaticMarkup(<ViewTransitionNameDemo />);
  const samples = Array.from(html.matchAll(/class="[^"]*view-transition-name:[^"]*" style="([^"]*)"/g));

  expect(samples.length).toEqual(3);
  for (const sample of samples) expect(sample[1]?.includes("view-transition-name:")).toEqual(false);
});

test("rendering examples do not inline the target rendering property", () => {
  const html = renderToStaticMarkup(
    <>
      <WillChangeDemo />
      <TextRenderingDemo />
      <ImageRenderingDemo />
      <ImageOrientationDemo />
      <ImageResolutionDemo />
    </>,
  );
  const checks = [
    [/class="[^"]*will-change:[^"]*" style="([^"]*)"/g, "will-change:"],
    [/class="[^"]*text-rendering:[^"]*" style="([^"]*)"/g, "text-rendering:"],
    [/class="[^"]*image-rendering:[^"]*" style="([^"]*)"/g, "image-rendering:"],
    [/class="[^"]*image-orientation:[^"]*" style="([^"]*)"/g, "image-orientation:"],
    [/class="[^"]*image-resolution:[^"]*" style="([^"]*)"/g, "image-resolution:"],
  ] as const;

  for (const [pattern, property] of checks) {
    const samples = Array.from(html.matchAll(pattern));
    expect(samples.length).toBeGreaterThan(0);
    for (const sample of samples) expect(sample[1]?.includes(property)).toEqual(false);
  }
});
