import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo, MarkerSideDemo, QuotesDemo, StringSetDemo } from "./CountersDemo";

describe("content and counter demos", () => {
  it("uses TeaCSS classes for ordinary presentation", () => {
    const html = [<ListStyleTypeDemo key="type" />, <ListStylePositionDemo key="position" />, <MarkerSideDemo key="side" />, <ContentDemo key="content" />, <CounterIncrementDemo key="increment" />, <CounterResetDemo key="reset" />, <CounterSetDemo key="set" />, <ListImageDemo key="image" />]
      .map((demo) => renderToStaticMarkup(demo))
      .join("");

    expect(html.includes("style=")).toEqual(false);
  });

  it("keeps only value-side CSS variables inline", () => {
    const stringHtml = renderToStaticMarkup(<StringSetDemo />);
    const quoteHtml = renderToStaticMarkup(<QuotesDemo />);

    expect(stringHtml.match(/style=/g)?.length).toEqual(1);
    expect(stringHtml.includes("--strings:")).toEqual(true);
    expect(stringHtml.includes('data-example-mode="paged-output-fallback"')).toEqual(true);
    expect(quoteHtml.match(/style=/g)?.length).toEqual(1);
    expect(quoteHtml.includes("--q:")).toEqual(true);
  });
});
