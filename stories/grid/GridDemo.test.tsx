import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { GridAreaDemo, GridAutoColumnsDemo, GridAutoFlowDemo, GridAutoRowsDemo, GridColumnDemo, GridColumnEndDemo, GridColumnSpanDemo, GridColumnStartDemo, GridColumnsDemo, GridRowDemo, GridRowEndDemo, GridRowSpanDemo, GridRowStartDemo, GridRowsDemo, GridTemplateAreasDemo } from "./GridDemo";

const gridTable = tables.grid as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => gridTable[property]?.map((row) => row.class) ?? [];

const gridDemos: [string, ComponentType][] = [
  ["grid-columns", GridColumnsDemo],
  ["grid-rows", GridRowsDemo],
  ["grid-auto-flow", GridAutoFlowDemo],
  ["grid-auto-columns", GridAutoColumnsDemo],
  ["grid-auto-rows", GridAutoRowsDemo],
  ["grid-area", GridAreaDemo],
  ["grid-column", GridColumnDemo],
  ["grid-row", GridRowDemo],
  ["grid-column-span", GridColumnSpanDemo],
  ["grid-row-span", GridRowSpanDemo],
  ["grid-column-start", GridColumnStartDemo],
  ["grid-column-end", GridColumnEndDemo],
  ["grid-row-start", GridRowStartDemo],
  ["grid-row-end", GridRowEndDemo],
  ["grid-template-areas", GridTemplateAreasDemo],
];

function expectImplicitTrackDemo(html: string, property: "grid-auto-columns" | "grid-auto-rows", arbitraryValue: string) {
  for (const value of ["auto", "min", "max", "fr"]) {
    expect(html).toContain(`${property}:${value}`);
  }

  expect(html).toContain(`${property}:[${arbitraryValue}]`);
  expect(html).toContain("minmax(0, 1fr)");
  expect(html).toContain(`${property}:$track`);
  expect(html).toContain("CSS variable");
}

test.each(gridDemos)("%s demo teaches every generated grid token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("grid-columns teaches equal columns and custom track lists", () => {
  const html = renderToStaticMarkup(<GridColumnsDemo />);

  for (const value of ["grid-columns:2", "grid-columns:3", "grid-columns:4"]) {
    expect(html).toContain(value);
  }
  expect(html).toContain("grid-columns:$tracks");
  expect(html).toContain("--tracks");
  expect(html).toContain("72px 1fr 48px");
});

test("grid-rows teaches explicit row counts and custom track lists", () => {
  const html = renderToStaticMarkup(<GridRowsDemo />);

  expect(html).toContain("grid-rows:2");
  expect(html).toContain("grid-rows:3");
  expect(html).toContain("grid-rows:$rows");
  expect(html).toContain("--rows");
  expect(html).toContain("32px 1fr 48px");
});

test("grid-auto-flow teaches direction and dense packing values", () => {
  const html = renderToStaticMarkup(<GridAutoFlowDemo />);

  for (const value of ["row", "column", "dense", "row-dense", "column-dense"]) {
    expect(html).toContain(`grid-auto-flow:${value}`);
  }
  expect(html).toContain("row dense");
  expect(html).toContain("column dense");
  expect(html).toContain("backfills earlier gaps");
});

test("grid-auto-columns explains each implicit column track size value", () => {
  const html = renderToStaticMarkup(<GridAutoColumnsDemo />);

  expectImplicitTrackDemo(html, "grid-auto-columns", "200px");
  expect(html).toContain("grid-auto-columns:[minmax(80px,_1fr)]");
  expect(html).toContain("item is placed in column 4");
});

test("grid-auto-rows explains each implicit row track size value", () => {
  const html = renderToStaticMarkup(<GridAutoRowsDemo />);

  expectImplicitTrackDemo(html, "grid-auto-rows", "56px");
  expect(html).toContain("grid-auto-rows:[minmax(48px,_1fr)]");
  expect(html).toContain("item is placed in row 4");
});

test("grid-area teaches line placement, named areas, and auto placement", () => {
  const html = renderToStaticMarkup(<GridAreaDemo />);

  expect(html).toContain("grid-area:[1/1/2/3]");
  expect(html).toContain("grid-template-areas:$layout");
  expect(html).toContain("grid-area:[content]");
  expect(html).toContain("grid-area:auto");
  expect(html).toContain("auto-placed");
});

test("grid span demos include full-span values", () => {
  const columnHtml = renderToStaticMarkup(<GridColumnSpanDemo />);
  const rowHtml = renderToStaticMarkup(<GridRowSpanDemo />);

  expect(columnHtml).toContain("grid-column-span:full");
  expect(columnHtml).toContain("full-width");
  expect(rowHtml).toContain("grid-row-span:full");
  expect(rowHtml).toContain("full-height");
});

test("grid-template-areas teaches named templates and TeaCSS grid-area placement", () => {
  const html = renderToStaticMarkup(<GridTemplateAreasDemo />);

  expect(html).toContain("grid-template-areas:$layout");
  expect(html).toContain("--layout");
  expect(html).toContain("grid-area:[head]");
  expect(html).toContain("grid-area:[nav]");
  expect(html).toContain("grid-area:[main]");
  expect(html).toContain("grid-template-areas:none");
  expect(html).toContain("Clears any inherited named template");
});
