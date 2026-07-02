import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { ForcedColorAdjustDemo, ScreenReaderDemo } from "./A11yDemo";

const a11yTable = { ...tables.adjustments, ...tables.navigations } as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => a11yTable[property]?.map((row) => row.class) ?? [];

const a11yDemos: [string, ComponentType][] = [
  ["screen-reader", ScreenReaderDemo],
  ["forced-color-adjust", ForcedColorAdjustDemo],
];

test.each(a11yDemos)("%s demo teaches every generated a11y token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
  expect(html).toContain('aria-label="Description"');
});

test("a11y demos explain visual hiding and forced-colors tradeoffs", () => {
  const html = renderToStaticMarkup(
    <>
      <ScreenReaderDemo />
      <ForcedColorAdjustDemo />
    </>,
  );

  expect(html).toContain("assistive technology");
  expect(html).toContain("forced-colors");
});
