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
});
