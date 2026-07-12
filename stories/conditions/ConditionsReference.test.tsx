import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ConditionsReference } from "./ConditionsReference";

describe("ConditionsReference", () => {
  it("applies the representative condition chain to a real control", () => {
    const html = renderToStaticMarkup(<ConditionsReference />);

    expect(html.includes('data-condition-live=""')).toEqual(true);
    expect(/<button(?=[^>]*data-condition-live="")(?=[^>]*type="button")[^>]*>/.test(html)).toEqual(true);
    expect(html.includes("bg-color:red-500@hover@md")).toEqual(true);
    expect(html.includes("bg-color:red-500@focus-visible@md")).toEqual(true);
    expect(html.includes('data-source="bg-color:red-500@focus-visible@md text-color:white@hover@md text-color:white@focus-visible@md"')).toEqual(true);
  });

  it("uses TeaCSS classes and a narrow-screen reference layout", () => {
    const html = renderToStaticMarkup(<ConditionsReference />);

    expect(html.includes("grid-columns:[minmax(0,1fr)]@max-[520px]")).toEqual(true);
    expect(html.includes("style=")).toEqual(false);
  });
});
