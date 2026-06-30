import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { GridAutoColumnsDemo, GridAutoRowsDemo } from "./GridDemo";

function expectImplicitTrackDemo(html: string, property: "grid-auto-columns" | "grid-auto-rows", arbitraryValue: string) {
  for (const value of ["auto", "min", "max", "fr"]) {
    expect(html).toContain(`${property}:${value}`);
  }

  expect(html).toContain(`${property}:[${arbitraryValue}]`);
  expect(html).toContain("minmax(0, 1fr)");
}

test("grid-auto-columns explains each implicit column track size value", () => {
  const html = renderToStaticMarkup(<GridAutoColumnsDemo />);

  expectImplicitTrackDemo(html, "grid-auto-columns", "200px");
});

test("grid-auto-rows explains each implicit row track size value", () => {
  const html = renderToStaticMarkup(<GridAutoRowsDemo />);

  expectImplicitTrackDemo(html, "grid-auto-rows", "56px");
});
