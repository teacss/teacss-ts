import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { GridAreasDemo, GridColumnSpanDemo, GridColumnsDemo, GridRowsDemo } from "./GridDemo";
import { GridAreas, GridColumns, GridRows } from "./grids.stories";

describe("GridColumnsDemo", () => {
  it("uses the CSS property name for the page title while keeping grid-columns utility examples", () => {
    const html = renderToStaticMarkup(<GridColumnsDemo />);

    expect(html.includes(">grid-template-columns</h2>")).toEqual(true);
    expect(html.includes("grid-columns:3")).toEqual(true);
  });

  it("organizes core examples and token references like spacing", () => {
    const html = renderToStaticMarkup(<GridColumnsDemo />);

    expect(html.includes(">Column count scale</h4>")).toEqual(true);
    expect(html.includes(">Custom column tracks</h4>")).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="grid-columns"')).toEqual(true);
    expect(html.includes(">grid-template-columns</p>")).toEqual(true);
    expect(html.includes(">grid-columns</p>")).toEqual(false);
    expect(html.includes("grid-columns:3")).toEqual(true);
    expect(html.includes("grid-template-columns:3")).toEqual(false);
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

  it("uses semantic core example groups and CSS-property token subgroup titles", () => {
    const html = renderToStaticMarkup(<GridRowsDemo />);

    expect(html.includes(">Row count scale</h4>")).toEqual(true);
    expect(html.includes(">Custom row tracks</h4>")).toEqual(true);
    expect(html.includes('data-reference-subgroup="grid-rows"')).toEqual(true);
    expect(html.includes(">grid-template-rows</p>")).toEqual(true);
    expect(html.includes(">grid-rows</p>")).toEqual(false);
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

  it("labels grid-areas token references by emitted CSS property", () => {
    const html = renderToStaticMarkup(<GridAreasDemo />);

    expect(html.includes(">Named area template</h4>")).toEqual(true);
    expect(html.includes(">Clear named template</h4>")).toEqual(true);
    expect(html.includes('data-reference-subgroup="grid-areas"')).toEqual(true);
    expect(html.includes(">grid-template-areas</p>")).toEqual(true);
    expect(html.includes(">grid-areas</p>")).toEqual(false);
  });

  it("uses the CSS property name in Storybook navigation", () => {
    expect(GridAreas.name).toEqual("grid-template-areas");
  });
});

describe("GridColumnSpanDemo", () => {
  it("keeps span utilities visible while labeling the token reference by grid-column", () => {
    const html = renderToStaticMarkup(<GridColumnSpanDemo />);

    expect(html.includes(">Span 2 columns</h4>")).toEqual(true);
    expect(html.includes(">Full column span</h4>")).toEqual(true);
    expect(html.includes('data-reference-subgroup="grid-column-span"')).toEqual(true);
    expect(html.includes(">grid-column</p>")).toEqual(true);
    expect(html.includes(">grid-column-span</p>")).toEqual(false);
    expect(html.includes("grid-column-span:2")).toEqual(true);
  });
});
