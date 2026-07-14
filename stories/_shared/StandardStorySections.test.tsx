import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { StandardGeneratedTokenReference, standardGeneratedReferenceRow } from "./StandardGeneratedSections";
import { CoreExampleGroups } from "./StandardStorySections";

function tokenListCount(html: string) {
  return html.match(/class="[^"]*\brr-token-list\b[^"]*"/g)?.length;
}

describe("CoreExampleGroups", () => {
  it("uses TeaCSS utilities for the responsive teaching layout", () => {
    const html = renderToStaticMarkup(<CoreExampleGroups groups={[{ title: "Physical edges", note: "Compare each edge directly.", samples: ["sample"] }]} listAttribute="data-standard-example-list" renderSamples={() => <div>sample</div>} rowAttribute="data-standard-example-row" />);

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("grid-columns:[minmax(168px,0.55fr)_minmax(300px,1.45fr)]")).toEqual(true);
    expect(html.includes("grid-columns:[minmax(0,1fr)]@max-[760px]")).toEqual(true);
    expect(html.includes("p-t:0@first")).toEqual(true);
  });
});

describe("StandardGeneratedTokenReference", () => {
  it("groups color references like background-color", () => {
    const paletteRows = ["50", "100", "200", "300", "400"].flatMap((step) => [standardGeneratedReferenceRow(`text-color:red-${step}`, `color:var(--color-red-${step});`, `Uses red ${step}.`), standardGeneratedReferenceRow(`text-color:blue-${step}`, `color:var(--color-blue-${step});`, `Uses blue ${step}.`)]);
    const rows = [
      ...paletteRows,
      standardGeneratedReferenceRow("text-color:transparent", "color:transparent;", "Uses transparency."),
      standardGeneratedReferenceRow("text-color:black", "color:black;", "Uses black."),
      standardGeneratedReferenceRow("text-color:$color", "color:var(--color);", "Uses a variable."),
      standardGeneratedReferenceRow("text-color:inherit", "color:inherit;", "Inherits color."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="text-color-test" property="text-color" rows={rows} />);

    expect(html.includes(">Theme tokens</h3>")).toEqual(true);
    expect(html.includes('data-reference-group="red"')).toEqual(true);
    expect(html.includes('data-reference-group="blue"')).toEqual(true);
    expect(html.includes('data-token-columns="6"')).toEqual(true);
    expect(html.includes('data-token-layout="adaptive"')).toEqual(true);
    expect(html.includes("grid-columns:[repeat(auto-fit,minmax(min(100%,13rem),1fr))]")).toEqual(true);
    expect(html.includes(">CSS color keywords</p>")).toEqual(true);
    expect(html.includes("text-color:aliceblue")).toEqual(true);
    expect(html.includes(">Supported forms</p>")).toEqual(true);
    expect(html.includes(">Global keywords</p>")).toEqual(true);
  });

  it("splits box-sizing keywords into prefixed and bare alias groups", () => {
    const rows = [
      standardGeneratedReferenceRow("box-sizing:border", "box-sizing:border-box;", "Uses border-box sizing."),
      standardGeneratedReferenceRow("box-sizing:content", "box-sizing:content-box;", "Uses content-box sizing."),
      { ...standardGeneratedReferenceRow("box-sizing:border-box", "box-sizing:border-box;", "Uses the full border-box keyword."), role: "alias" as const },
      { ...standardGeneratedReferenceRow("box-sizing:content-box", "box-sizing:content-box;", "Uses the full content-box keyword."), role: "alias" as const },
      { ...standardGeneratedReferenceRow("border-box", "box-sizing:border-box;", "Bare alias for border-box."), role: "alias" as const },
      { ...standardGeneratedReferenceRow("content-box", "box-sizing:content-box;", "Bare alias for content-box."), role: "alias" as const },
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="box-sizing-test" property="box-sizing" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="box-sizing"')).toEqual(true);
    expect(html.includes('data-reference-group="compatibility-aliases"')).toEqual(true);
    expect(html.includes("Prefer box-sizing:border.")).toEqual(true);
    expect(tokenListCount(html)).toEqual(2);
  });

  it("groups clear keywords under the clear subgroup", () => {
    const rows = [
      standardGeneratedReferenceRow("clear:left", "clear:left;", "Clears left floats."),
      standardGeneratedReferenceRow("clear:right", "clear:right;", "Clears right floats."),
      standardGeneratedReferenceRow("clear:both", "clear:both;", "Clears both physical sides."),
      standardGeneratedReferenceRow("clear:start", "clear:inline-start;", "Clears inline start."),
      standardGeneratedReferenceRow("clear:end", "clear:inline-end;", "Clears inline end."),
      standardGeneratedReferenceRow("clear:inline-start", "clear:inline-start;", "Uses the CSS logical start keyword."),
      standardGeneratedReferenceRow("clear:inline-end", "clear:inline-end;", "Uses the CSS logical end keyword."),
      standardGeneratedReferenceRow("clear:none", "clear:none;", "Disables clearing."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="clear-test" property="clear" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="clear"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="clear-aliases"')).toEqual(false);
    expect(tokenListCount(html)).toEqual(1);
  });

  it("groups display keywords under the d: contract", () => {
    const rows = [standardGeneratedReferenceRow("d:block", "display:block;", "Uses block display."), standardGeneratedReferenceRow("d:flex", "display:flex;", "Uses flex display."), standardGeneratedReferenceRow("d:none", "display:none;", "Removes the box.")];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="display-test" property="display" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="display"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="display-aliases"')).toEqual(false);
    expect(tokenListCount(html)).toEqual(1);
  });

  it("groups float keywords under the float subgroup", () => {
    const rows = [
      standardGeneratedReferenceRow("float:left", "float:left;", "Floats left."),
      standardGeneratedReferenceRow("float:right", "float:right;", "Floats right."),
      standardGeneratedReferenceRow("float:start", "float:inline-start;", "Floats to inline start."),
      standardGeneratedReferenceRow("float:end", "float:inline-end;", "Floats to inline end."),
      standardGeneratedReferenceRow("float:inline-start", "float:inline-start;", "Uses the CSS logical start keyword."),
      standardGeneratedReferenceRow("float:inline-end", "float:inline-end;", "Uses the CSS logical end keyword."),
      standardGeneratedReferenceRow("float:none", "float:none;", "Disables floating."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="float-test" property="float" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="float"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="float-aliases"')).toEqual(false);
    expect(tokenListCount(html)).toEqual(1);
  });

  it("groups visibility keywords under the vis prefix", () => {
    const rows = [
      standardGeneratedReferenceRow("vis:visible", "visibility:visible;", "Paints the element normally."),
      standardGeneratedReferenceRow("vis:hidden", "visibility:hidden;", "Hides painting while preserving layout."),
      standardGeneratedReferenceRow("vis:collapse", "visibility:collapse;", "Collapses table rows where supported."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="visibility-test" property="visibility" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="visibility"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="visibility-aliases"')).toEqual(false);
    expect(tokenListCount(html)).toEqual(1);
  });

  it("groups z-index keywords while keeping supported forms separate", () => {
    const rows = [
      standardGeneratedReferenceRow("z-index:auto", "z-index:auto;", "Uses normal stacking order."),
      standardGeneratedReferenceRow("z-index:1", "z-index:1;", "Uses a positive stacking level."),
      standardGeneratedReferenceRow("z-index:-1", "z-index:-1;", "Uses a negative stacking level."),
      standardGeneratedReferenceRow("z-index:[5]", "z-index:5;", "Uses bracket syntax."),
      standardGeneratedReferenceRow("z-index:$layer", "z-index:var(--layer);", "Uses a CSS variable."),
      standardGeneratedReferenceRow("z-index:inherit", "z-index:inherit;", "Uses the inherited stacking level."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="z-index-test" property="z-index" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="z-index"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="z-index-aliases"')).toEqual(false);
    expect(html.includes('data-reference-group="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-group="global-keywords"')).toEqual(true);
    expect(tokenListCount(html)).toEqual(3);
  });

  it("groups overlay keywords while keeping supported forms separate", () => {
    const rows = [
      standardGeneratedReferenceRow("overlay:auto", "overlay:auto;", "Keeps the top-layer overlay represented."),
      standardGeneratedReferenceRow("overlay:none", "overlay:none;", "Removes the preserved overlay state."),
      standardGeneratedReferenceRow("overlay:[auto]", "overlay:auto;", "Uses bracket syntax."),
      standardGeneratedReferenceRow("overlay:$overlay", "overlay:var(--overlay);", "Uses a CSS variable."),
      standardGeneratedReferenceRow("overlay:inherit", "overlay:inherit;", "Uses the inherited overlay value."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="overlay-test" property="overlay" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overlay"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overlay-aliases"')).toEqual(false);
    expect(html.includes('data-reference-group="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-group="global-keywords"')).toEqual(true);
    expect(tokenListCount(html)).toEqual(3);
  });

  it("splits position keywords into prefixed and bare alias groups", () => {
    const rows = [
      standardGeneratedReferenceRow("position:static", "position:static;", "Keeps normal flow."),
      standardGeneratedReferenceRow("position:relative", "position:relative;", "Creates a positioning context."),
      standardGeneratedReferenceRow("position:absolute", "position:absolute;", "Positions against the containing block."),
      standardGeneratedReferenceRow("position:sticky", "position:sticky;", "Sticks inside the scroll container."),
      standardGeneratedReferenceRow("static", "position:static;", "Bare alias for static."),
      standardGeneratedReferenceRow("relative", "position:relative;", "Bare alias for relative."),
      standardGeneratedReferenceRow("absolute", "position:absolute;", "Bare alias for absolute."),
      standardGeneratedReferenceRow("sticky", "position:sticky;", "Bare alias for sticky."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="position-test" property="position" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="position"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="position-aliases"')).toEqual(true);
    expect(tokenListCount(html)).toEqual(2);
  });

  it("labels inset references by CSS property while preserving TeaCSS prefix groups", () => {
    const rows = [
      standardGeneratedReferenceRow("i-y:auto", "top:auto;bottom:auto;", "Leaves physical top and bottom auto."),
      standardGeneratedReferenceRow("i-r:-2x", "right:calc(var(--spacing-2x) * -1);", "Offsets the right edge negatively."),
      standardGeneratedReferenceRow("i:4", "inset:calc(var(--spacing) * 4);", "Offsets all edges."),
      standardGeneratedReferenceRow("i-x:2", "left:calc(var(--spacing) * 2);right:calc(var(--spacing) * 2);", "Offsets physical left and right edges."),
      standardGeneratedReferenceRow("i-a:2", "inset-inline:calc(var(--spacing) * 2);", "Offsets inline logical edges."),
      standardGeneratedReferenceRow("i-c:3", "inset-block:calc(var(--spacing) * 3);", "Offsets block logical edges."),
      standardGeneratedReferenceRow("i-t:1/2", "top:50%;", "Offsets top by half."),
      standardGeneratedReferenceRow("i-s:$gap", "inset-inline-start:var(--gap);", "Reads the logical inline start edge from a variable."),
      standardGeneratedReferenceRow("i-u:[2ch]", "inset-block-start:2ch;", "Uses an exact logical block start inset."),
      standardGeneratedReferenceRow("i:inherit", "inset:inherit;", "Inherits all inset edges."),
      standardGeneratedReferenceRow("i-t:unset", "top:unset;", "Unsets top."),
      standardGeneratedReferenceRow("i-e:revert", "inset-inline-end:revert;", "Reverts the inline end edge."),
      standardGeneratedReferenceRow("i-n:unset", "inset-block-end:unset;", "Unsets the block end edge."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="inset-test" property="inset" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-group="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-group="global-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-y"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-a"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-c"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-t"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-s"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-e"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-u"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-n"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="start"')).toEqual(false);
    expect(html.includes(">left + right</p>")).toEqual(true);
    expect(html.includes(">top + bottom</p>")).toEqual(true);
    expect(html.includes(">inset-inline</p>")).toEqual(true);
    expect(html.includes(">inset-block</p>")).toEqual(true);
    expect(html.includes(">inset-inline-start</p>")).toEqual(true);
    expect(html.includes(">inset-inline-end</p>")).toEqual(true);
    expect(html.includes(">inset-block-start</p>")).toEqual(true);
    expect(html.includes(">inset-block-end</p>")).toEqual(true);
    expect(html.includes(">i-x</p>")).toEqual(false);
    expect(html.includes(">i-y</p>")).toEqual(false);
    expect(html.includes(">i-a</p>")).toEqual(false);
    expect(html.includes(">i-c</p>")).toEqual(false);
    expect(html.includes(">i-s</p>")).toEqual(false);
    expect(html.includes(">i-n</p>")).toEqual(false);
    expect(tokenListCount(html)).toEqual(13);
  });
});
