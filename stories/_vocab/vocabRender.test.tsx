import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { propRender } from "./vocabRender";

describe("propRender", () => {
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
