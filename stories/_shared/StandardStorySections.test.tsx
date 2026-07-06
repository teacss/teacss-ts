import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { StandardGeneratedTokenReference, standardGeneratedReferenceRow } from "./StandardGeneratedSections";
import { coreExampleGroupsCss } from "./StandardStorySections";

describe("coreExampleGroupsCss", () => {
  it("keeps the core sample area wider than the guidance column", () => {
    const css = coreExampleGroupsCss("data-standard-example-row");

    expect(css.includes("grid-template-columns: minmax(168px, 0.55fr) minmax(300px, 1.45fr);")).toEqual(true);
  });
});

describe("StandardGeneratedTokenReference", () => {
  it("splits box-sizing keywords into prefixed and bare alias groups", () => {
    const rows = [
      standardGeneratedReferenceRow("box-sizing:border", "box-sizing:border-box;", "Uses border-box sizing."),
      standardGeneratedReferenceRow("box-sizing:content", "box-sizing:content-box;", "Uses content-box sizing."),
      standardGeneratedReferenceRow("box-sizing:border-box", "box-sizing:border-box;", "Uses the full border-box keyword."),
      standardGeneratedReferenceRow("box-sizing:content-box", "box-sizing:content-box;", "Uses the full content-box keyword."),
      standardGeneratedReferenceRow("border-box", "box-sizing:border-box;", "Bare alias for border-box."),
      standardGeneratedReferenceRow("content-box", "box-sizing:content-box;", "Bare alias for content-box."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="box-sizing-test" property="box-sizing" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="box-sizing"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="box-sizing-aliases"')).toEqual(true);
    expect(html.match(/class="rr-token-list"/g)?.length).toEqual(2);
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
    expect(html.match(/class="rr-token-list"/g)?.length).toEqual(1);
  });

  it("splits display keywords into prefixed and bare alias groups", () => {
    const rows = [
      standardGeneratedReferenceRow("display:block", "display:block;", "Uses block display."),
      standardGeneratedReferenceRow("display:flex", "display:flex;", "Uses flex display."),
      standardGeneratedReferenceRow("display:hidden", "display:none;", "Removes the box."),
      standardGeneratedReferenceRow("block", "display:block;", "Bare alias for block display."),
      standardGeneratedReferenceRow("flex", "display:flex;", "Bare alias for flex display."),
      standardGeneratedReferenceRow("hidden", "display:none;", "Bare alias for display none."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="display-test" property="display" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="display"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="display-aliases"')).toEqual(true);
    expect(html.match(/class="rr-token-list"/g)?.length).toEqual(2);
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
    expect(html.match(/class="rr-token-list"/g)?.length).toEqual(1);
  });

  it("splits visibility keywords into prefixed and bare alias groups", () => {
    const rows = [
      standardGeneratedReferenceRow("vis:visible", "visibility:visible;", "Paints the element normally."),
      standardGeneratedReferenceRow("vis:hidden", "visibility:hidden;", "Hides painting while preserving layout."),
      standardGeneratedReferenceRow("vis:collapse", "visibility:collapse;", "Collapses table rows where supported."),
      standardGeneratedReferenceRow("visible", "visibility:visible;", "Bare alias for visible."),
      standardGeneratedReferenceRow("invisible", "visibility:hidden;", "Bare alias for hidden."),
      standardGeneratedReferenceRow("collapse", "visibility:collapse;", "Bare alias for collapse."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="visibility-test" property="visibility" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="visibility"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="visibility-aliases"')).toEqual(true);
    expect(html.match(/class="rr-token-list"/g)?.length).toEqual(2);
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
    expect(html.match(/class="rr-token-list"/g)?.length).toEqual(3);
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
    expect(html.match(/class="rr-token-list"/g)?.length).toEqual(3);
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
    expect(html.match(/class="rr-token-list"/g)?.length).toEqual(2);
  });

  it("labels inset references by CSS property while preserving TeaCSS prefix groups", () => {
    const rows = [
      standardGeneratedReferenceRow("inset-y:auto", "inset-block:auto;", "Leaves the block axis auto."),
      standardGeneratedReferenceRow("top:full", "top:100%;", "Moves from the top edge by the full size."),
      standardGeneratedReferenceRow("inset:4", "inset:calc(var(--spacing) * 4);", "Offsets all edges."),
      standardGeneratedReferenceRow("inset-x:2", "inset-inline:calc(var(--spacing) * 2);", "Offsets inline logical edges."),
      standardGeneratedReferenceRow("top:1/2", "top:50%;", "Offsets top by half."),
      standardGeneratedReferenceRow("inset-x-start:$gap", "inset-inline-start:var(--gap);", "Reads the logical inline start edge from a variable."),
      standardGeneratedReferenceRow("inset-y-start:[2ch]", "inset-block-start:2ch;", "Uses an exact logical block start inset."),
      standardGeneratedReferenceRow("inset:inherit", "inset:inherit;", "Inherits all inset edges."),
      standardGeneratedReferenceRow("top:unset", "top:unset;", "Unsets top."),
      standardGeneratedReferenceRow("inset-x-end:revert", "inset-inline-end:revert;", "Reverts the inline end edge."),
      standardGeneratedReferenceRow("inset-y-end:unset", "inset-block-end:unset;", "Unsets the block end edge."),
    ];

    const html = renderToStaticMarkup(<StandardGeneratedTokenReference anchorPrefix="inset-test" property="inset" rows={rows} />);

    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-group="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-group="global-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="inset"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="inset-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="inset-y"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="top"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="inset-x-start"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="inset-x-end"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="inset-y-start"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="inset-y-end"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="start"')).toEqual(false);
    expect(html.includes('data-reference-subgroup="inset-block"')).toEqual(false);
    expect(html.includes('data-reference-subgroup="inset-inline"')).toEqual(false);
    expect(html.includes(">inset-inline<")).toEqual(true);
    expect(html.includes(">inset-block<")).toEqual(true);
    expect(html.includes(">inset-inline-start<")).toEqual(true);
    expect(html.includes(">inset-inline-end<")).toEqual(true);
    expect(html.includes(">inset-block-start<")).toEqual(true);
    expect(html.includes(">inset-block-end<")).toEqual(true);
    expect(/<p style="[^"]*">inset-x<\/p>/.test(html)).toEqual(false);
    expect(/<p style="[^"]*">inset-y<\/p>/.test(html)).toEqual(false);
    expect(/<p style="[^"]*">inset-x-start<\/p>/.test(html)).toEqual(false);
    expect(/<p style="[^"]*">inset-y-end<\/p>/.test(html)).toEqual(false);
    expect(html.match(/class="rr-token-list"/g)?.length).toEqual(11);
  });
});
