import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import {
  BackfaceVisibilityDemo,
  OffsetAnchorDemo,
  OffsetDistanceDemo,
  OffsetPathDemo,
  OffsetPositionDemo,
  OffsetRotateDemo,
  PerspectiveDemo,
  PerspectiveOriginDemo,
  RotateDemo,
  RotateXDemo,
  RotateYDemo,
  RotateZDemo,
  ScaleDemo,
  ScaleXDemo,
  ScaleYDemo,
  ScaleZDemo,
  SkewDemo,
  SkewXDemo,
  SkewYDemo,
  TransformBoxDemo,
  TransformDemo,
  TransformOriginDemo,
  TransformStyleDemo,
  TranslateDemo,
  TranslateXDemo,
  TranslateYDemo,
  TranslateZDemo,
  ZoomDemo,
} from "./TransformsDemo";

const transformTable = tables.transforms as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => transformTable[property]?.map((row) => row.class) ?? [];

function hasClassToken(html: string, token: string) {
  return Array.from(html.matchAll(/class="([^"]*)"/g)).some((match) => match[1]?.split(/\s+/).includes(token));
}

const transformDemos: [string, ComponentType][] = [
  ["rotate", RotateDemo],
  ["scale", ScaleDemo],
  ["translate", TranslateDemo],
  ["transform", TransformDemo],
  ["transform-box", TransformBoxDemo],
  ["transform-style", TransformStyleDemo],
  ["transform-origin", TransformOriginDemo],
  ["perspective", PerspectiveDemo],
  ["perspective-origin", PerspectiveOriginDemo],
  ["backface-visibility", BackfaceVisibilityDemo],
  ["skew", SkewDemo],
  ["skew-x", SkewXDemo],
  ["skew-y", SkewYDemo],
  ["rotate-x", RotateXDemo],
  ["rotate-y", RotateYDemo],
  ["rotate-z", RotateZDemo],
  ["scale-x", ScaleXDemo],
  ["scale-y", ScaleYDemo],
  ["scale-z", ScaleZDemo],
  ["translate-x", TranslateXDemo],
  ["translate-y", TranslateYDemo],
  ["translate-z", TranslateZDemo],
  ["zoom", ZoomDemo],
  ["offset-path", OffsetPathDemo],
  ["offset-distance", OffsetDistanceDemo],
  ["offset-rotate", OffsetRotateDemo],
  ["offset-anchor", OffsetAnchorDemo],
  ["offset-position", OffsetPositionDemo],
];

test.each(transformDemos)("%s demo renders every generated transform token as a real class example", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missing = generatedTokens(property).filter((token) => !hasClassToken(html, token));

  expect(missing).toEqual([]);
});

test.each(transformDemos)("%s demo pairs every generated transform token with beginner descriptions", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const token of generatedTokens(property)) expect(html).toContain(`data-token="${token}"`);
  expect(html).toContain('aria-label="Description"');
});

test("translate demos use valid space-separated arbitrary translate values", () => {
  const html = renderToStaticMarkup(
    <>
      <TranslateDemo />
      <TransformDemo />
    </>,
  );

  expect(html).toContain("translate:[8px_4px]");
  expect(html).toContain("translate:[14px_6px]");
  expect(html).toContain("translate:[6px_0]");
  expect(html).not.toContain("translate:[8px,4px]");
  expect(html).not.toContain("translate:[14px,6px]");
  expect(html).not.toContain("translate:[6px,0]");
});

test("transform-box and transform-style demos mark weak visual comparisons as browser-gated", () => {
  const html = renderToStaticMarkup(
    <>
      <TransformBoxDemo />
      <TransformStyleDemo />
    </>,
  );

  expect(html.split('data-support="browser-gated"').length - 1).toBe(2);
  expect(html).toContain("CSS.supports");
  expect(html).toContain("transform-box");
  expect(html).toContain("transform-style");
});
