import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { GridAutoColumnsDemo, GridAutoRowsDemo } from "./GridDemo";

function expectImplicitTrackDemo(html: string, property: "grid-auto-columns" | "grid-auto-rows", arbitraryValue: string) {
  for (const value of ["auto", "min", "max", "fr"]) {
    expect(html).toContain(`${property}:${value}`);
  }

  expect(html).toContain(`${property}:[${arbitraryValue}]`);
  expect(html).toContain("minmax(0, 1fr)");
  expect(html).toContain(`${property}:$track`);
  expect(html).toContain("CSS variable");
}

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
