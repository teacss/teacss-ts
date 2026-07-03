import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { MaskConicDemo, MaskEdgesDemo, MaskLinearDemo, MaskRadialDemo } from "./MaskGradientsDemo";
import { ClipPathDemo, MaskBorderModeDemo, MaskBorderOutsetDemo, MaskBorderRepeatDemo, MaskBorderSliceDemo, MaskBorderSourceDemo, MaskBorderWidthDemo, MaskClipDemo, MaskCompositeDemo, MaskImageDemo, MaskModeDemo, MaskOriginDemo, MaskPositionDemo, MaskRepeatDemo, MaskSizeDemo, MaskTypeDemo } from "./MasksDemo";

const maskingTable = tables.masking as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => maskingTable[property]?.map((row) => row.class) ?? [];

const maskingDemos: [string, ComponentType][] = [
  ["mask-clip", MaskClipDemo],
  ["mask-origin", MaskOriginDemo],
  ["mask-repeat", MaskRepeatDemo],
  ["mask-type", MaskTypeDemo],
  ["mask-mode", MaskModeDemo],
  ["mask-composite", MaskCompositeDemo],
  ["mask-size", MaskSizeDemo],
  ["mask-position", MaskPositionDemo],
  ["mask-image", MaskImageDemo],
  ["mask-border-source", MaskBorderSourceDemo],
  ["mask-border-slice", MaskBorderSliceDemo],
  ["mask-border-width", MaskBorderWidthDemo],
  ["mask-border-outset", MaskBorderOutsetDemo],
  ["mask-border-repeat", MaskBorderRepeatDemo],
  ["mask-border-mode", MaskBorderModeDemo],
  ["clip-path", ClipPathDemo],
  ["mask-linear", MaskLinearDemo],
  ["mask-radial", MaskRadialDemo],
  ["mask-conic", MaskConicDemo],
  ["mask-edges", MaskEdgesDemo],
];

test.each(maskingDemos)("%s demo teaches every generated masking token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("mask-composite demo uses one emitted two-layer mask-image token", () => {
  const html = renderToStaticMarkup(<MaskCompositeDemo />);

  expect(html).toContain("mask-composite:exclude");
  expect(html).toContain("mask-image:[radial-gradient(circle,black_50%,transparent_55%),linear-gradient(black,black)]");
  expect(html).toContain("two comma-separated layers");
});

test("mask-border-mode demo is marked as browser-gated", () => {
  const html = renderToStaticMarkup(<MaskBorderModeDemo />);

  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("CSS.supports");
  expect(html).toContain("mask-border-mode");
});
