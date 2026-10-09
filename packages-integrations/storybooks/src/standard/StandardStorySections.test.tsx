import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { StandardGeneratedTokenReference, standardGeneratedReferenceRow } from "./StandardGeneratedSections";
import { CoreExampleGroups, standardReferenceGroups } from "./StandardStorySections";

function tokenListCount(html: string) {
  return html.match(/class="[^"]*\brr-token-list\b[^"]*"/g)?.length;
}

describe("CoreExampleGroups", () => {
  it("uses TeaCSS utilities for the responsive teaching layout", () => {
    const html = renderToStaticMarkup(<CoreExampleGroups groups={[{ title: "Physical edges", note: "Compare each edge directly.", samples: ["sample"] }]} listAttribute="data-standard-example-list" renderSamples={() => <div>sample</div>} rowAttribute="data-standard-example-row" />);

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("grid-columns:[minmax(0,0.32fr)_minmax(0,0.68fr)]")).toEqual(true);
    expect(html.includes("grid-columns:[minmax(0,1fr)]@max-[760px]")).toEqual(true);
    expect(html.includes("p-u:0@first")).toEqual(true);
    expect(html.includes("<h3")).toEqual(true);
    expect(html.includes("<h4")).toEqual(false);
  });
});

describe("standardReferenceGroups", () => {
  it("keeps the complete standard order and projects reference rows", () => {
    const themeRow = { className: "text-color:red-500", css: "color:var(--color-red-500);", guidance: "Uses a theme color.", value: "red-500" };
    const colorRow = { className: "text-color:aliceblue", css: "color:aliceblue;", guidance: "Uses a named color." };
    const keywordRow = { className: "text-color:currentColor", css: "color:currentColor;", guidance: "Uses the current color." };
    const supportedRow = { className: "text-color:$brand", css: "color:var(--brand);", guidance: "Uses a variable." };
    const globalRow = { className: "text-color:inherit", css: "color:inherit;", guidance: "Inherits the color." };

    expect(
      standardReferenceGroups({
        cssColorKeywords: [colorRow],
        cssKeywords: [keywordRow],
        globalKeywords: [globalRow],
        supportedForms: [supportedRow],
        themeTokens: [themeRow],
      }),
    ).toEqual([
      {
        title: "Theme tokens",
        dataValue: "theme-tokens",
        rows: [{ className: "text-color:red-500", css: "color:var(--color-red-500);", guidance: "Uses a theme color." }],
      },
      {
        title: "CSS color keywords",
        dataValue: "css-color-keywords",
        rows: [colorRow],
      },
      {
        title: "CSS keywords",
        dataValue: "css-keywords",
        rows: [keywordRow],
      },
      {
        title: "Supported forms",
        dataValue: "supported-forms",
        rows: [supportedRow],
      },
      {
        title: "Global keywords",
        dataValue: "global-keywords",
        rows: [globalRow],
      },
    ]);
  });

  it("omits empty and missing groups", () => {
    const globalRow = { className: "text-color:inherit", css: "color:inherit;", guidance: "Inherits the color." };

    expect(standardReferenceGroups({ cssKeywords: [], globalKeywords: [globalRow] })).toEqual([
      {
        title: "Global keywords",
        dataValue: "global-keywords",
        rows: [globalRow],
      },
    ]);
  });
});

describe("StandardGeneratedTokenReference", () => {
  it("separates palettes, CSS color keywords, supported forms, and globals", () => {
    const rows = [
      standardGeneratedReferenceRow("text-color:red-50", "color:var(--color-red-50);", "Uses red 50."),
      standardGeneratedReferenceRow("text-color:red-100", "color:var(--color-red-100);", "Uses red 100."),
      standardGeneratedReferenceRow("text-color:red-200", "color:var(--color-red-200);", "Uses red 200."),
      standardGeneratedReferenceRow("text-color:red-300", "color:var(--color-red-300);", "Uses red 300."),
      standardGeneratedReferenceRow("text-color:red-400", "color:var(--color-red-400);", "Uses red 400."),
      standardGeneratedReferenceRow("text-color:blue-50", "color:var(--color-blue-50);", "Uses blue 50."),
      standardGeneratedReferenceRow("text-color:blue-100", "color:var(--color-blue-100);", "Uses blue 100."),
      standardGeneratedReferenceRow("text-color:blue-200", "color:var(--color-blue-200);", "Uses blue 200."),
      standardGeneratedReferenceRow("text-color:blue-300", "color:var(--color-blue-300);", "Uses blue 300."),
      standardGeneratedReferenceRow("text-color:blue-400", "color:var(--color-blue-400);", "Uses blue 400."),
      standardGeneratedReferenceRow("text-color:transparent", "color:transparent;", "Uses transparency."),
      standardGeneratedReferenceRow("text-color:black", "color:black;", "Uses black."),
      standardGeneratedReferenceRow("text-color:$color", "color:var(--color);", "Uses a variable."),
      standardGeneratedReferenceRow("text-color:inherit", "color:inherit;", "Inherits color."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="text-color-test" property="text-color" rows={rows} />);

    expect(html.includes(">Theme tokens</h3>")).toEqual(true);
    expect(html.includes('data-reference-group="red"')).toEqual(true);
    expect(html.includes('data-reference-group="blue"')).toEqual(true);
    expect(html.includes('data-token-layout="adaptive"')).toEqual(true);
    expect(html.includes(">CSS color keywords</h3>")).toEqual(true);
    expect(html.includes("text-color:aliceblue")).toEqual(true);
    expect(html.includes(">Supported forms</h3>")).toEqual(true);
    expect(html.includes(">Global keywords</h3>")).toEqual(true);
  });

  it("uses the public display prefix without creating an alias group", () => {
    const rows = [standardGeneratedReferenceRow("d:block", "display:block;", "Uses block display."), standardGeneratedReferenceRow("d:flex", "display:flex;", "Uses flex display."), standardGeneratedReferenceRow("d:none", "display:none;", "Removes the box.")];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="display-test" property="display" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    // A single prefix needs no subgroup wrapper: the rows render directly.
    expect(html.includes("data-reference-subgroup")).toEqual(false);
    expect(html.includes('data-reference-group="compatibility-aliases"')).toEqual(false);
    expect(tokenListCount(html)).toEqual(1);
  });

  it("separates property keywords, authored forms, and globals", () => {
    const rows = [
      standardGeneratedReferenceRow("z-index:auto", "z-index:auto;", "Uses normal stacking order."),
      standardGeneratedReferenceRow("z-index:1", "z-index:1;", "Uses a positive stacking level."),
      standardGeneratedReferenceRow("z-index:[5]", "z-index:5;", "Uses bracket syntax."),
      standardGeneratedReferenceRow("z-index:$layer", "z-index:var(--layer);", "Uses a CSS variable."),
      standardGeneratedReferenceRow("z-index:inherit", "z-index:inherit;", "Uses the inherited stacking level."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="z-index-test" property="z-index" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-group="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-group="global-keywords"')).toEqual(true);
    expect(tokenListCount(html)).toEqual(3);
  });

  it("labels grouped prefixes by their emitted CSS properties", () => {
    const rows = [
      standardGeneratedReferenceRow("i:4", "inset:calc(var(--spacing) * 4);", "Offsets all edges."),
      standardGeneratedReferenceRow("i-x:2", "left:calc(var(--spacing) * 2);right:calc(var(--spacing) * 2);", "Offsets physical edges."),
      standardGeneratedReferenceRow("i-inline:2", "inset-inline:calc(var(--spacing) * 2);", "Offsets inline logical edges."),
      standardGeneratedReferenceRow("i-s:$gap", "inset-inline-start:var(--gap);", "Reads the logical start edge from a variable."),
      standardGeneratedReferenceRow("i-u:[2ch]", "inset-block-start:2ch;", "Uses an exact logical block start inset."),
      standardGeneratedReferenceRow("i:inherit", "inset:inherit;", "Inherits all inset edges."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="inset-test" property="inset" rows={rows} />);

    expect(html.includes('data-reference-subgroup="i"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-inline"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-s"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-u"')).toEqual(true);
    expect(html.includes(">left + right</h4>")).toEqual(true);
    expect(html.includes(">inset-inline</h4>")).toEqual(true);
    expect(html.includes(">inset-inline-start</h4>")).toEqual(true);
    expect(html.includes(">inset-block-start</h4>")).toEqual(true);
    expect(html.includes(">i-x</h4>")).toEqual(false);
    expect(tokenListCount(html)).toEqual(6);
  });
});
