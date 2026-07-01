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
