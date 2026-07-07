import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { RuleDemo } from "./GapsDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("RuleDemo", () => {
  it("organizes rule core examples like spacing with visible axis effects", () => {
    const html = renderToStaticMarkup(<RuleDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(4);
    expect(html.includes(">Default rule</h4>")).toEqual(true);
    expect(html.includes(">Axis shorthands</h4>")).toEqual(true);
    expect(html.includes(">Complete rule lists</h4>")).toEqual(true);
    expect(html.includes(">Variable-backed lists</h4>")).toEqual(true);
    expect(html.includes("rule:[2px_solid_red]")).toEqual(true);
    expect(html.includes("column-rule:[2px_solid_red]")).toEqual(true);
    expect(html.includes("row-rule:[thin_dashed_currentColor]")).toEqual(true);
    expect(html.includes("rule:$rule")).toEqual(true);
    expect(html.includes("column-rule:$rule")).toEqual(true);
    expect(html.includes("row-rule:$rule")).toEqual(true);
    expect(html.includes("--preview-column-rule:transparent")).toEqual(true);
    expect(html.includes("--preview-row-rule:transparent")).toEqual(true);
  });
});
