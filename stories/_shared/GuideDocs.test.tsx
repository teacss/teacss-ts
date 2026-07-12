import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Introduce } from "../concept/Introduce";
import { W3cProperties } from "../concept/W3cProperties";
import { Editors } from "../using/Editors";
import { Using } from "../using/Using";
import { cssEntryExample } from "./GuideDocs";

describe("beginner guide pages", () => {
  it("renders the introduction with shared TeaCSS guide primitives", () => {
    const html = renderToStaticMarkup(<Introduce />);

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("grid-columns:[repeat(4,minmax(0,1fr))]")).toEqual(true);
    expect(html.includes("grid-columns:[minmax(0,1fr)]@max-[860px]")).toEqual(true);
  });

  it("renders installation without guide-specific CSS classes", () => {
    const html = renderToStaticMarkup(<Using />);
    const firstStepClassName = html.match(/<section class="([^"]*)" data-learning-step=""/)?.[1] ?? "";

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('class="guide-')).toEqual(false);
    expect(html.includes("Started / installation")).toEqual(true);
    expect(cssEntryExample.includes('@preset "teacss/preset-standard"')).toEqual(true);
    expect(cssEntryExample.includes('@preset "@teacss/preset-standard"')).toEqual(false);
    expect(cssEntryExample.includes("./src/**/*.{ts,tsx,html}")).toEqual(true);
    expect(firstStepClassName.includes("border-t-width:0")).toEqual(true);
    expect(firstStepClassName.includes("border-t-width:1")).toEqual(false);
  });

  it("renders editor guidance without guide-specific CSS classes", () => {
    const html = renderToStaticMarkup(<Editors />);

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('class="guide-')).toEqual(false);
    expect(html.includes("Troubleshoot empty completions")).toEqual(true);
  });

  it("renders W3C coverage with TeaCSS utilities and stable audit markers", () => {
    const html = renderToStaticMarkup(<W3cProperties />);

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('class="guide-')).toEqual(false);
    expect(html.includes('data-coverage-index=""')).toEqual(true);
    expect(html.includes('data-coverage-matrix=""')).toEqual(true);
    expect(html.includes('data-coverage-property-link=""')).toEqual(true);
    expect(/class="[^"]*border-b-width:1[^"]*border-b-width:0/.test(html)).toEqual(false);
  });
});
