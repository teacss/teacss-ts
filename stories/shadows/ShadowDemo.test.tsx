import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { BoxShadowDemo, InsetRingWidthDemo, InsetShadowDemo, RingOffsetDemo, RingWidthDemo, TextShadowDemo } from "./ShadowDemo";

const shadowTable = tables.shadows as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => shadowTable[property]?.map((row) => row.class) ?? [];

const scaleDemos: [string, ComponentType][] = [
  ["box-shadow", BoxShadowDemo],
  ["inset-shadow", InsetShadowDemo],
  ["text-shadow", TextShadowDemo],
  ["ring-width", RingWidthDemo],
  ["inset-ring-width", InsetRingWidthDemo],
  ["ring-offset", RingOffsetDemo],
];

test.each(scaleDemos)("%s demo renders every generated scale token as a visible example", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const token of generatedTokens(property)) expect(html).toContain(token);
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
