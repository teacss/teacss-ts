import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { GridAreasDemo, GridColumnsDemo, GridRowsDemo } from "./GridDemo";
import { GridAreas, GridColumns, GridRows } from "./grids.stories";

describe("GridColumnsDemo", () => {
  it("uses the CSS property name for the page title while keeping grid-columns utility examples", () => {
    const html = renderToStaticMarkup(<GridColumnsDemo />);

    expect(html.includes(">grid-template-columns</h2>")).toEqual(true);
    expect(html.includes("grid-columns:3")).toEqual(true);
  });

  it("uses the CSS property name in Storybook navigation", () => {
    expect(GridColumns.name).toEqual("grid-template-columns");
  });
});

describe("GridRowsDemo", () => {
  it("uses the CSS property name for the page title while keeping grid-rows utility examples", () => {
    const html = renderToStaticMarkup(<GridRowsDemo />);

    expect(html.includes(">grid-template-rows</h2>")).toEqual(true);
    expect(html.includes("grid-rows:3")).toEqual(true);
  });

  it("uses the CSS property name in Storybook navigation", () => {
    expect(GridRows.name).toEqual("grid-template-rows");
  });
});

describe("GridAreasDemo", () => {
  it("uses the CSS property name for the page title while keeping grid-areas utility examples", () => {
    const html = renderToStaticMarkup(<GridAreasDemo />);

    expect(html.includes(">grid-template-areas</h2>")).toEqual(true);
    expect(html.includes("grid-areas:$layout")).toEqual(true);
  });

  it("uses the CSS property name in Storybook navigation", () => {
    expect(GridAreas.name).toEqual("grid-template-areas");
  });
});
