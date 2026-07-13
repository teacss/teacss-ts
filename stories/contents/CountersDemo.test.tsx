import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo, MarkerSideDemo, QuotesDemo, StringSetDemo } from "./CountersDemo";

describe("content and counter demos", () => {
  it("uses TeaCSS classes for ordinary presentation", () => {
    const html =
      renderToStaticMarkup(<ListStyleTypeDemo />) +
      renderToStaticMarkup(<ListStylePositionDemo />) +
      renderToStaticMarkup(<MarkerSideDemo />) +
      renderToStaticMarkup(<ContentDemo />) +
      renderToStaticMarkup(<CounterIncrementDemo />) +
      renderToStaticMarkup(<CounterResetDemo />) +
      renderToStaticMarkup(<CounterSetDemo />) +
      renderToStaticMarkup(<ListImageDemo />);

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

describe("contents token references", () => {
  it("lists generated-content supported forms and global keywords", () => {
    const contentHtml = renderToStaticMarkup(<ContentDemo />);
    const quotesHtml = renderToStaticMarkup(<QuotesDemo />);
    const stringSetHtml = renderToStaticMarkup(<StringSetDemo />);

    expect(contentHtml.includes('data-reference-group="supported-forms"')).toEqual(true);
    expect(contentHtml.includes("content:empty")).toEqual(true);
    expect(contentHtml.includes("content:[attr(data-label)]")).toEqual(true);
    expect(contentHtml.includes("content:$content")).toEqual(true);
    expect(contentHtml.includes("content:inherit")).toEqual(true);
    expect(quotesHtml.includes("quotes:$q")).toEqual(true);
    expect(quotesHtml.includes("quotes:inherit")).toEqual(true);
    expect(stringSetHtml.includes("string-set:$strings")).toEqual(true);
    expect(stringSetHtml.includes("string-set:inherit")).toEqual(true);
  });

  it("lists every supported list-property form", () => {
    const typeHtml = renderToStaticMarkup(<ListStyleTypeDemo />);
    const positionHtml = renderToStaticMarkup(<ListStylePositionDemo />);
    const imageHtml = renderToStaticMarkup(<ListImageDemo />);
    const markerSideHtml = renderToStaticMarkup(<MarkerSideDemo />);

    expect(typeHtml.includes("list-style-type:[katakana]")).toEqual(true);
    expect(typeHtml.includes("list-style-type:$listStyleType")).toEqual(true);
    expect(typeHtml.includes("list-style-type:inherit")).toEqual(true);
    expect(positionHtml.includes("list-style-position:[inside]")).toEqual(true);
    expect(positionHtml.includes("list-style-position:$listStylePosition")).toEqual(true);
    expect(positionHtml.includes("list-style-position:inherit")).toEqual(true);
    expect(imageHtml.includes("list-style-image:$markerImage")).toEqual(true);
    expect(imageHtml.includes("list-style-image:inherit")).toEqual(true);
    expect(markerSideHtml.includes("list-marker-side:[match-parent]")).toEqual(true);
    expect(markerSideHtml.includes("list-marker-side:$markerSide")).toEqual(true);
  });

  it("lists custom identifiers, variables, and globals for counters", () => {
    const incrementHtml = renderToStaticMarkup(<CounterIncrementDemo />);
    const resetHtml = renderToStaticMarkup(<CounterResetDemo />);
    const setHtml = renderToStaticMarkup(<CounterSetDemo />);

    expect(incrementHtml.includes("counter-increment:section")).toEqual(true);
    expect(incrementHtml.includes("counter-increment:$counterIncrement")).toEqual(true);
    expect(incrementHtml.includes("counter-increment:inherit")).toEqual(true);
    expect(resetHtml.includes("counter-reset:section")).toEqual(true);
    expect(resetHtml.includes("counter-reset:$counterReset")).toEqual(true);
    expect(resetHtml.includes("counter-reset:inherit")).toEqual(true);
    expect(setHtml.includes("counter-set:section")).toEqual(true);
    expect(setHtml.includes("counter-set:$counterSet")).toEqual(true);
    expect(setHtml.includes("counter-set:inherit")).toEqual(true);
  });
});
