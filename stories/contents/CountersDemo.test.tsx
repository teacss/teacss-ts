import { describe, expect, it } from "bun:test";
import { renderDemo } from "../_shared/renderDemo.testUtils";
import { ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo, MarkerSideDemo, QuotesDemo, StringSetDemo } from "./CountersDemo";

describe("content and counter demos", () => {
  it("uses TeaCSS classes for ordinary presentation", () => {
    const html = renderDemo(ListStyleTypeDemo) + renderDemo(ListStylePositionDemo) + renderDemo(MarkerSideDemo) + renderDemo(ContentDemo) + renderDemo(CounterIncrementDemo) + renderDemo(CounterResetDemo) + renderDemo(CounterSetDemo);

    expect(html.includes("style=")).toEqual(false);
  });

  it("keeps only value-side CSS variables inline", () => {
    const stringHtml = renderDemo(StringSetDemo);
    const quoteHtml = renderDemo(QuotesDemo);
    const imageHtml = renderDemo(ListImageDemo);

    expect(stringHtml.match(/style=/g)?.length).toEqual(1);
    expect(stringHtml.includes("--strings:")).toEqual(true);
    expect(stringHtml.includes('data-example-mode="paged-output-fallback"')).toEqual(true);
    expect(quoteHtml.match(/style=/g)?.length).toEqual(1);
    expect(quoteHtml.includes("--q:")).toEqual(true);
    expect(imageHtml.match(/style=/g)?.length).toEqual(1);
    expect(imageHtml.includes("--markerImage:")).toEqual(true);
  });
});

describe("fonts-standard core example groups", () => {
  it("separates generated-content keywords from supported forms", () => {
    const contentHtml = renderDemo(ContentDemo);
    const quotesHtml = renderDemo(QuotesDemo);
    const stringSetHtml = renderDemo(StringSetDemo);

    expect(contentHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(contentHtml.includes(">Supported forms</h4>")).toEqual(true);
    expect(quotesHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(quotesHtml.includes(">Supported forms</h4>")).toEqual(true);
    expect(stringSetHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(stringSetHtml.includes(">Supported forms</h4>")).toEqual(true);
  });

  it("separates list-property keywords from supported forms", () => {
    const typeHtml = renderDemo(ListStyleTypeDemo);
    const positionHtml = renderDemo(ListStylePositionDemo);
    const imageHtml = renderDemo(ListImageDemo);
    const markerSideHtml = renderDemo(MarkerSideDemo);

    expect(typeHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(typeHtml.includes(">Supported forms</h4>")).toEqual(true);
    expect(positionHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(positionHtml.includes(">Supported forms</h4>")).toEqual(true);
    expect(imageHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(imageHtml.includes(">Supported forms</h4>")).toEqual(true);
    expect(markerSideHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(markerSideHtml.includes(">Supported forms</h4>")).toEqual(true);
  });

  it("separates counter keywords from supported forms", () => {
    const incrementHtml = renderDemo(CounterIncrementDemo);
    const resetHtml = renderDemo(CounterResetDemo);
    const setHtml = renderDemo(CounterSetDemo);

    expect(incrementHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(incrementHtml.includes(">Supported forms</h4>")).toEqual(true);
    expect(resetHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(resetHtml.includes(">Supported forms</h4>")).toEqual(true);
    expect(setHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(setHtml.includes(">Supported forms</h4>")).toEqual(true);
  });
});

describe("semantic contents examples", () => {
  it("applies content values to generated pseudo-elements", () => {
    const html = renderDemo(ContentDemo);

    expect(html.includes("content:normal@::before")).toEqual(true);
    expect(html.includes("content:none@::before")).toEqual(true);
    expect(html.includes("content:open-quote@::before")).toEqual(true);
    expect(html.includes("content:close-quote@::after")).toEqual(true);
    expect(html.includes("content:no-open-quote@::before")).toEqual(true);
    expect(html.includes("content:no-close-quote@::after")).toEqual(true);
    expect(html.includes("before:content:")).toEqual(false);
    expect(html.includes("after:content:")).toEqual(false);
    expect(html.includes('class="content:normal ')).toEqual(false);
  });

  it("uses the documented list-style-image class with a real marker source", () => {
    const html = renderDemo(ListImageDemo);

    expect(html.includes('data-list-style-image-sample="list-style-image:$markerImage"')).toEqual(true);
    expect(html.includes("list-style-image:$markerImage")).toEqual(true);
    expect(html.includes("data:image/svg+xml")).toEqual(true);
    expect(html.includes('data-example-mode="asset-placeholder"')).toEqual(false);
  });

  it("demonstrates counter reset starts and counter set changes inside existing scopes", () => {
    const resetHtml = renderDemo(CounterResetDemo);
    const setHtml = renderDemo(CounterSetDemo);

    expect(resetHtml.includes("counter-reset:[section_4]")).toEqual(true);
    expect(resetHtml.includes("counter-reset:[section_0]")).toEqual(false);
    expect(setHtml.includes('data-counter-set-scope="none"')).toEqual(true);
    expect(setHtml.includes('data-counter-set-scope="section"')).toEqual(true);
    expect(setHtml.includes('data-counter-set-scope="section-9"')).toEqual(true);
    expect(setHtml.includes("counter-reset:[section_4]")).toEqual(true);
    expect(setHtml.includes("counter-set:[section_9]")).toEqual(true);
  });
});
