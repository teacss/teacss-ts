import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { GridAreasDemo, GridAutoColumnsDemo, GridAutoFlowDemo, GridColumnEndDemo, GridColumnSpanDemo, GridColumnsDemo, GridRowEndDemo, GridRowsDemo, ItemDirectionDemo, ItemWrapDemo } from "./GridDemo";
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
    expect(html.includes("TeaCSS convenience alias that emits minmax(0, 1fr)")).toEqual(true);
    expect(html.includes("when the browser supports the value")).toEqual(false);
  });

  it("keeps the custom-track fixture within a narrow story canvas", () => {
    const html = renderToStaticMarkup(<GridColumnsDemo />);

    expect(html.includes("w:[min(100%,320px)]")).toEqual(true);
    expect(html.includes("box-sizing:border-box w:[min(100%,320px)]")).toEqual(true);
    expect(html.includes("w:[320px]")).toEqual(false);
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

describe("grid placement endpoint demos", () => {
  it("derives column-end titles from the column-end token instead of the leading start token", () => {
    const html = renderToStaticMarkup(<GridColumnEndDemo />);

    expect(html.includes(">Column end line 2</h4>")).toEqual(true);
    expect(html.includes(">Column end line -1</h4>")).toEqual(true);
    expect(html.includes(">Column end line 1</h4>")).toEqual(false);
  });

  it("derives row-end titles from the row-end token instead of the leading start token", () => {
    const html = renderToStaticMarkup(<GridRowEndDemo />);

    expect(html.includes(">Row end line 2</h4>")).toEqual(true);
    expect(html.includes(">Row end line -1</h4>")).toEqual(true);
    expect(html.includes(">Row end line 1</h4>")).toEqual(false);
  });
});

describe("GridAutoFlowDemo", () => {
  it("uses an observable column-dense fixture with a later item that can backfill an earlier hole", () => {
    const html = renderToStaticMarkup(<GridAutoFlowDemo />);
    const firstTall = html.indexOf('data-grid-item="column-tall-a"');
    const secondTall = html.indexOf('data-grid-item="column-tall-b"');
    const laterSingle = html.indexOf('data-grid-item="column-later-single"');

    expect(html.includes('data-dense-fixture="column-dense"')).toEqual(true);
    expect(firstTall >= 0).toEqual(true);
    expect(secondTall > firstTall).toEqual(true);
    expect(laterSingle > secondTall).toEqual(true);
    expect(html.includes("fills first-column hole")).toEqual(true);
  });
});

describe("narrow grid fixtures", () => {
  it("contains implicit-column previews without fixed-width canvas overflow", () => {
    const html = renderToStaticMarkup(<GridAutoColumnsDemo />);

    expect(html.includes("w:[min(100%,360px)]")).toEqual(true);
    expect(html.includes("box-sizing:border-box w:[min(100%,360px)]")).toEqual(true);
    expect(html.includes("grid-auto-columns:[80px]")).toEqual(true);
    expect(html.includes("w:[360px]")).toEqual(false);
  });

  it("uses a TeaCSS class instead of a static inline width in the item-wrap fixture", () => {
    const html = renderToStaticMarkup(<ItemWrapDemo />);

    expect(html.includes("item-wrap:nowrap box-sizing:border-box w:[min(100%,360px)]")).toEqual(true);
    expect(html.includes('style="width:360px"')).toEqual(false);
  });
});

describe("draft grid fixtures", () => {
  it("does not disguise item-direction support with a grid-auto-flow fallback", () => {
    const html = renderToStaticMarkup(<ItemDirectionDemo />);

    expect(html.includes("No fallback placement property is applied to this live target.")).toEqual(true);
    expect(html.includes('style="grid-auto-flow:column"')).toEqual(false);
  });
});
