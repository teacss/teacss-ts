import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { directReferenceRows, propRender } from "./vocabRender";

describe("propRender", () => {
  it("keeps canonical values in primary examples and excludes compatibility aliases", () => {
    expect(
      directReferenceRows([
        { class: "display:block", css: "display:block;" },
        { class: "d:block", css: "display:block;", role: "alias" },
        { class: "display:$value", css: "display:var(--value);" },
        { class: "display:inherit", css: "display:inherit;" },
        { class: "gap:1x", css: "gap:var(--spacing-1x);" },
      ]).map((row) => row.class),
    ).toEqual(["display:block"]);
  });

  it("groups merged gutter references by emitted CSS property", () => {
    const GapStory = propRender("gutters", "gap");
    const html = renderToStaticMarkup(<GapStory />);

    expect(html.includes('data-property="gap"')).toEqual(true);
    expect(html.includes('data-property="column-gap"')).toEqual(true);
    expect(html.includes('data-property="row-gap"')).toEqual(true);
    expect(html.includes("gap:1x")).toEqual(true);
    expect(html.includes("gap-column:1x")).toEqual(true);
    expect(html.includes("gap-row:1x")).toEqual(true);
  });

  it("moves duplicate spellings into a compatibility alias section", () => {
    const BoxSizingStory = propRender("layouts", "box-sizing");
    const html = renderToStaticMarkup(<BoxSizingStory />);

    expect(html.includes("Compatibility aliases")).toEqual(true);
    expect(html.includes("Prefer box-sizing:border.")).toEqual(true);
    expect(html.includes('data-example-token="box-sizing:border-box"')).toEqual(false);
    expect(html.includes('data-example-token="box-sizing:border"')).toEqual(true);
  });

  it("shows the manifest choice tier and browser gate on each page", () => {
    const StableStory = propRender("typography", "text-align");
    const ExperimentalStory = propRender("typography", "text-group-align");
    const stableHtml = renderToStaticMarkup(<StableStory />);
    const experimentalHtml = renderToStaticMarkup(<ExperimentalStory />);

    expect(stableHtml.includes('data-vocab-tier="stable"')).toEqual(true);
    expect(stableHtml.includes("shorthand")).toEqual(true);
    expect(experimentalHtml.includes('data-vocab-tier="experimental"')).toEqual(true);
    expect(experimentalHtml.includes("CSS Text Level 4 draft feature with limited browser support.")).toEqual(true);
  });
});
