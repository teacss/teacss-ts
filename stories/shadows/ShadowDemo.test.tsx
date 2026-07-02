import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import {
  BoxShadowBlurDemo,
  BoxShadowColorDemo,
  BoxShadowDemo,
  BoxShadowOffsetDemo,
  BoxShadowPositionDemo,
  BoxShadowSpreadDemo,
  InsetRingColorDemo,
  InsetRingWidthDemo,
  InsetShadowColorDemo,
  InsetShadowDemo,
  RingColorDemo,
  RingOffsetColorDemo,
  RingOffsetDemo,
  RingWidthDemo,
  ShadowColorDemo,
  TextShadowColorDemo,
  TextShadowDemo,
} from "./ShadowDemo";

const shadowTable = tables.shadows as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => shadowTable[property]?.map((row) => row.class) ?? [];

const scaleDemos: [string, ComponentType][] = [
  ["box-shadow", BoxShadowDemo],
  ["box-shadow-offset", BoxShadowOffsetDemo],
  ["box-shadow-blur", BoxShadowBlurDemo],
  ["box-shadow-spread", BoxShadowSpreadDemo],
  ["box-shadow-position", BoxShadowPositionDemo],
  ["inset-shadow", InsetShadowDemo],
  ["text-shadow", TextShadowDemo],
  ["ring-width", RingWidthDemo],
  ["inset-ring-width", InsetRingWidthDemo],
  ["ring-offset", RingOffsetDemo],
];

const colorDemos: [string, ComponentType][] = [
  ["box-shadow-color", BoxShadowColorDemo],
  ["shadow-color", ShadowColorDemo],
  ["inset-shadow-color", InsetShadowColorDemo],
  ["text-shadow-color", TextShadowColorDemo],
  ["ring-color", RingColorDemo],
  ["inset-ring-color", InsetRingColorDemo],
  ["ring-offset-color", RingOffsetColorDemo],
];

const guidedDemos = [...scaleDemos, ...colorDemos] as [string, ComponentType][];

test.each(guidedDemos)("%s demo renders every generated shadow token as a visible example", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const token of generatedTokens(property)) expect(html).toContain(token);
});

test.each(guidedDemos)("%s demo pairs every generated shadow token with beginner descriptions", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const token of generatedTokens(property)) expect(html).toContain(`data-token="${token}"`);
  expect(html).toContain('aria-label="Description"');
});

test("shadow demos explain the difference between outer, inner, text, ring, and offset layers", () => {
  const html = renderToStaticMarkup(
    <>
      <BoxShadowDemo />
      <InsetShadowDemo />
      <TextShadowDemo />
      <RingWidthDemo />
      <RingOffsetDemo />
    </>,
  );

  expect(html).toContain("outside the box");
  expect(html).toContain("inside");
  expect(html).toContain("glyph");
  expect(html).toContain("ring");
  expect(html).toContain("gap");
});

test("box-shadow longhand demos distinguish CSS longhands from TeaCSS shadow-color", () => {
  const longhandHtml = renderToStaticMarkup(
    <>
      <BoxShadowColorDemo />
      <BoxShadowOffsetDemo />
      <BoxShadowBlurDemo />
      <BoxShadowSpreadDemo />
      <BoxShadowPositionDemo />
    </>,
  );
  const themeColorHtml = renderToStaticMarkup(<ShadowColorDemo />);

  expect(longhandHtml).toContain("real CSS longhand");
  expect(longhandHtml).toContain("single length applies to both axes");
  expect(longhandHtml).toContain("negative blur radii invalid");
  expect(longhandHtml).toContain("Positive values expand the shadow");
  expect(longhandHtml).toContain("outset and inset");
  expect(themeColorHtml).toContain("recolors the themed box-shadow layer");
});

test("shadow guidance explains reset, elevation, ring, and offset values in beginner terms", () => {
  const boxHtml = renderToStaticMarkup(<BoxShadowDemo />);
  const ringHtml = renderToStaticMarkup(<RingWidthDemo />);
  const offsetHtml = renderToStaticMarkup(<RingOffsetDemo />);

  expect(boxHtml).toContain("Removes the outer box shadow layer.");
  expect(boxHtml).toContain("Uses elevation step 6x, the strongest generated outer shadow.");
  expect(ringHtml).toContain("Bare ring applies the default 1px outside ring.");
  expect(ringHtml).toContain("Removes the outside ring width.");
  expect(offsetHtml).toContain("Creates a 1px gap between the box and the ring.");
});
