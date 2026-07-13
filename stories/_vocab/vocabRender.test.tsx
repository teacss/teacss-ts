import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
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
});
