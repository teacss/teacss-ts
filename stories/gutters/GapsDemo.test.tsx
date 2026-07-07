import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { RuleBreakDemo, RuleDemo } from "./GapsDemo";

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

describe("RuleBreakDemo", () => {
  it("organizes rule-break core examples like spacing with visible break states", () => {
    const html = renderToStaticMarkup(<RuleBreakDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(4);
    expect(html.includes(">Default break behavior</h4>")).toEqual(true);
    expect(html.includes(">Continuous segments</h4>")).toEqual(true);
    expect(html.includes(">Intersection breaks</h4>")).toEqual(true);
    expect(html.includes(">Axis-specific breaks</h4>")).toEqual(true);
    expect(html.includes("rule-break:normal")).toEqual(true);
    expect(html.includes("rule-break:none")).toEqual(true);
    expect(html.includes("rule-break:intersection")).toEqual(true);
    expect(html.includes("column-rule-break:intersection")).toEqual(true);
    expect(html.includes("row-rule-break:intersection")).toEqual(true);
    expect(html.includes('data-example-mode="normal"')).toEqual(true);
    expect(html.includes('data-example-mode="none"')).toEqual(true);
    expect(html.includes('data-example-mode="intersection"')).toEqual(true);
    expect(countOccurrences(html, 'data-example-layout="break"')).toEqual(5);
    expect(html.includes(">1-2</span>")).toEqual(true);
    expect(html.includes("--preview-continuous-rule:rgba(15, 118, 110, 0.82)")).toEqual(true);
    expect(html.includes("--preview-junction-rule:rgba(220, 38, 38, 0.72)")).toEqual(true);
    expect(html.includes("--preview-column-rule:transparent")).toEqual(true);
    expect(html.includes("--preview-row-rule:transparent")).toEqual(true);
  });
});
