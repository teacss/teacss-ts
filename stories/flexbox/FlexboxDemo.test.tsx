import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { FlexBasisDemo, FlexDemo, FlexDirectionDemo, FlexGrowDemo, FlexShrinkDemo, FlexWrapDemo, GapDemo, OrderDemo } from "./FlexboxDemo";

const flexboxTable = tables.flexbox as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => flexboxTable[property]?.map((row) => row.class) ?? [];
const flexboxDemos: [string, ComponentType][] = [
  ["flex-direction", FlexDirectionDemo],
  ["flex-wrap", FlexWrapDemo],
  ["flex", FlexDemo],
  ["flex-basis", FlexBasisDemo],
  ["flex-grow", FlexGrowDemo],
  ["flex-shrink", FlexShrinkDemo],
  ["order", OrderDemo],
  ["gap", GapDemo],
];
const detailOnlyProperties = new Set(["flex-direction", "flex-wrap", "flex", "flex-grow", "flex-shrink", "order"]);

function expectTokens(html: string, tokens: readonly string[]) {
  for (const token of tokens) expect(html).toContain(token);
}

test.each(flexboxDemos)("%s demo teaches every generated flexbox token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const coveredToken = detailOnlyProperties.has(property) ? (token: string) => html.includes(token) : (token: string) => html.includes(`data-token="${token}"`);
  const missingTokens = generatedTokens(property).filter((token) => !coveredToken(token));

  expect(missingTokens).toEqual([]);
});

test.each([
  ["flex-direction", FlexDirectionDemo],
  ["flex-wrap", FlexWrapDemo],
  ["flex", FlexDemo],
  ["flex-grow", FlexGrowDemo],
  ["flex-shrink", FlexShrinkDemo],
  ["order", OrderDemo],
] as const)("%s demo omits duplicate generated-token guidance when detailed sections already explain the values", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  expect(html).not.toContain(`Use ${property}`);
  expect(html).not.toContain("data-token=");
  expect(html).toContain('aria-label="Description"');
});

test("flex-direction and flex-wrap demos teach longhand tokens plus bare shorthands in detailed sections", () => {
  const directionHtml = renderToStaticMarkup(<FlexDirectionDemo />);
  const wrapHtml = renderToStaticMarkup(<FlexWrapDemo />);

  expectTokens(directionHtml, ["flex-direction:row", "flex-direction:row-reverse", "flex-direction:column", "flex-direction:column-reverse", "flex-row", "flex-column"]);
  expect(directionHtml).toContain("same flex-direction CSS as the longhand tokens.");

  expectTokens(wrapHtml, ["flex-wrap:nowrap", "flex-wrap:wrap", "flex-wrap:wrap-reverse", "flex-nowrap", "flex-wrap-reverse"]);
  expect(wrapHtml).toContain("same CSS as their longhand");
});

test("flex shorthand demo covers fixed, grow, numeric, arbitrary, and css variable forms", () => {
  const html = renderToStaticMarkup(<FlexDemo />);

  expectTokens(html, ["flex:none", "flex:initial", "flex:auto", "flex:1", "flex:2", "flex:[2_2_0%]", "flex:$x"]);
  expect(html).toContain("grow / shrink / basis");
});

test("flex-basis demo covers intrinsic keywords, container scale, arbitrary, and css variable forms", () => {
  const html = renderToStaticMarkup(<FlexBasisDemo />);

  expectTokens(html, [
    "flex-basis:auto",
    "flex-basis:full",
    "flex-basis:content",
    "flex-basis:min",
    "flex-basis:max",
    "flex-basis:fit",
    "flex-basis:stretch",
    "flex-basis:1c",
    "flex-basis:2c",
    "flex-basis:3c",
    "flex-basis:4c",
    "flex-basis:5c",
    "flex-basis:6c",
    "flex-basis:7c",
    "flex-basis:8c",
    "flex-basis:9c",
    "flex-basis:[10rem]",
    "flex-basis:$x",
  ]);
  expect(html).toContain("initial main-size before grow or shrink");
});

test("grow and shrink demos cover numeric values and the no-shrink alias", () => {
  const growHtml = renderToStaticMarkup(<FlexGrowDemo />);
  const shrinkHtml = renderToStaticMarkup(<FlexShrinkDemo />);

  expectTokens(growHtml, ["flex-grow:0", "flex-grow:1", "flex-grow:2"]);
  expect(growHtml).toContain("ratio");
  expectTokens(shrinkHtml, ["flex-shrink:1", "flex-shrink:0", "flex-shrink:none"]);
  expect(shrinkHtml).toContain("same as flex-shrink:0");
});

test("order demo covers first, last, none, positive, and negative values", () => {
  const html = renderToStaticMarkup(<OrderDemo />);

  expectTokens(html, ["order:first", "order:last", "order:none", "order:1", "order:2", "order:-2"]);
  expect(html).toContain("visual order changes");
});

test("gap demo covers zero, normal, full spacing scale, and axis-specific gaps", () => {
  const html = renderToStaticMarkup(<GapDemo />);

  expectTokens(html, ["gap:0", "gap:1x", "gap:2x", "gap:3x", "gap:4x", "gap:5x", "gap:6x", "gap:7x", "gap:8x", "gap:9x", "gap:normal", "gap-x:1x", "gap-x:4x", "gap-y:1x", "gap-y:4x"]);
  expect(html).toContain("column-gap");
  expect(html).toContain("row-gap");
});
