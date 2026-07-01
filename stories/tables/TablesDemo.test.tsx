import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { BorderCollapseDemo, BorderSpacingDemo, CaptionSideDemo, EmptyCellsDemo, TableLayoutDemo } from "./TablesDemo";

const tablesTable = tables.tables as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => tablesTable[property]?.map((row) => row.class) ?? [];

const tableDemos: [string, ComponentType][] = [
  ["border-collapse", BorderCollapseDemo],
  ["table-layout", TableLayoutDemo],
  ["caption-side", CaptionSideDemo],
  ["empty-cells", EmptyCellsDemo],
  ["border-spacing", BorderSpacingDemo],
];

const expectTokens = (html: string, tokens: readonly string[]) => {
  for (const token of tokens) expect(html).toContain(token);
};

test.each(tableDemos)("%s demo teaches every generated table token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
  expect(html).toContain('aria-label="Description"');
});

test("border-collapse demo keeps prefixed globals, bare shorthands, and visual examples together", () => {
  const html = renderToStaticMarkup(<BorderCollapseDemo />);

  expectTokens(html, ["border-collapse:collapse", "border-collapse:separate", "border-collapse:inherit", "border-collapse:initial", "border-collapse:revert", "border-collapse:revert-layer", "border-collapse:unset", "border-collapse", "border-separate"]);
  expect(html).toContain("collapsed borders");
  expect(html).toContain("separate borders");
  expect(html.indexOf(`aria-label="border-collapse:collapse"`)).toBeLessThan(html.indexOf("collapsed borders"));
});

test("table layout, caption side, and empty cells demos expose every enumerated and global class", () => {
  const html = renderToStaticMarkup(
    <>
      <TableLayoutDemo />
      <CaptionSideDemo />
      <EmptyCellsDemo />
    </>,
  );

  expectTokens(html, [
    "table-layout:auto",
    "table-layout:fixed",
    "table-layout:inherit",
    "table-layout:initial",
    "table-layout:revert",
    "table-layout:revert-layer",
    "table-layout:unset",
    "caption-side:top",
    "caption-side:bottom",
    "caption-side:inline-start",
    "caption-side:inline-end",
    "caption-side:inherit",
    "caption-side:initial",
    "caption-side:revert",
    "caption-side:revert-layer",
    "caption-side:unset",
    "cells-empty:show",
    "cells-empty:hide",
    "cells-empty:inherit",
    "cells-empty:initial",
    "cells-empty:revert",
    "cells-empty:revert-layer",
    "cells-empty:unset",
  ]);
  expect(html).toContain("fixed layout");
  expect(html).toContain("bottom caption");
  expect(html).toContain("hide empty cell");
});

test("border-spacing demo exposes every table spacing scale on both axes", () => {
  const html = renderToStaticMarkup(<BorderSpacingDemo />);
  const spacingValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;

  for (const value of spacingValues) {
    expect(html).toContain(`border-spacing:${value}`);
    expect(html).toContain(`border-spacing-x:${value}`);
    expect(html).toContain(`border-spacing-y:${value}`);
  }

  expect(html).toContain("uniform 2x");
  expect(html).toContain("x 4x, y 1x");
});
