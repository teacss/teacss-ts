import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Classes } from "./Classes";

function classNameFor(html: string, marker: string): string {
  const element = html.match(new RegExp(`<[^>]+data-recipe-example="${marker}"[^>]*>`))?.[0] ?? "";
  return element.match(/class="([^"]*)"/)?.[1] ?? "";
}

describe("concept/classes", () => {
  it("renders root-only, multi-part, and extended recipes", () => {
    const html = renderToStaticMarkup(<Classes />);

    expect(classNameFor(html, "root-only").includes("d:inline-flex")).toEqual(true);
    expect(classNameFor(html, "multi-root").includes("grid-columns:[auto_minmax(0,1fr)]")).toEqual(true);
    expect(classNameFor(html, "multi-icon").includes("bg-color:green-100")).toEqual(true);
    expect(classNameFor(html, "extended-root").includes("bg-color:teal-700")).toEqual(true);
    expect(classNameFor(html, "extended-indicator").includes("w:3x")).toEqual(true);
  });

  it("isolates a part selection while applying its compound and caller override", () => {
    const html = renderToStaticMarkup(<Classes />);
    const localRoot = classNameFor(html, "local-root");
    const siblingTitle = classNameFor(html, "local-sibling-title");

    expect(localRoot.includes("bg-color:green-100")).toEqual(true);
    expect(localRoot.includes("p:3")).toEqual(true);
    expect(localRoot.includes("p:4")).toEqual(false);
    expect(localRoot.includes("p:2")).toEqual(false);
    expect(siblingTitle.includes("text-color:green-800")).toEqual(true);
    expect(siblingTitle.includes("text-color:green-900")).toEqual(false);
  });

  it("renders without inline styles or an internal token panel", () => {
    const html = renderToStaticMarkup(<Classes />);

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("raw token")).toEqual(false);
    expect(html.includes("internal plan")).toEqual(false);
  });
});
