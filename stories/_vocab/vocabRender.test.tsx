import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FontSynthesisDemo } from "../fonts/FontsDemo";
import { directReferenceRows, propRender } from "./vocabRender";

describe("propRender", () => {
  it("keeps every directly named reference value even when aliases emit the same CSS", () => {
    expect(
      directReferenceRows([
        { class: "display:block", css: "display:block;" },
        { class: "d:block", css: "display:block;" },
        { class: "display:$value", css: "display:var(--value);" },
        { class: "display:inherit", css: "display:inherit;" },
        { class: "gap:1x", css: "gap:var(--spacing-1x);" },
      ]).map((row) => row.class),
    ).toEqual(["display:block", "d:block"]);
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

  it("keeps authored font-synthesis comparisons while core lists every keyword", () => {
    const FontSynthesisStory = propRender("fonts", "font-synthesis", FontSynthesisDemo);
    const html = renderToStaticMarkup(<FontSynthesisStory />);

    expect(html.includes('data-font-sample="font-synthesis:none"')).toEqual(true);
    expect(html.includes('data-font-sample="font-synthesis:weight"')).toEqual(true);
    expect(html.includes('data-font-sample="font-synthesis:style"')).toEqual(true);
    expect(html.includes('data-font-sample="font-synthesis:small-caps"')).toEqual(true);
    expect(html.includes('data-font-sample="font-synthesis:position"')).toEqual(true);
    expect(html.includes('data-token="font-synthesis:style"')).toEqual(true);
    expect(html.includes('data-token="font-synthesis:small-caps"')).toEqual(true);
    expect(html.includes('data-token="font-synthesis:position"')).toEqual(true);
    expect(html.includes('data-token="font-synthesis:inherit"')).toEqual(true);
    expect(html.includes("Complete value cases")).toEqual(false);
    expect(html.includes("data-exhaustive-value")).toEqual(false);
  });
});
