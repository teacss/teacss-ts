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
});
