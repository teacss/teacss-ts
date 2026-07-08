import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { RuleBreakDemo, RuleColorDemo, RuleDemo, RuleInsetDemo, RuleOverlapDemo, RuleStyleDemo, RuleVisibilityItemsDemo, RuleWidthDemo } from "./GapsDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("RuleDemo", () => {
  it("shows only the broad rule examples on the rule page", () => {
    const html = renderToStaticMarkup(<RuleDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule:[2px_solid_red]")).toEqual(true);
    expect(html.includes("rule:$rule")).toEqual(true);
    expect(html.includes("rule-column:[2px_solid_red]")).toEqual(false);
    expect(html.includes("rule-row:[thin_dashed_currentColor]")).toEqual(false);
    expect(html.includes('data-rule-axis="rule"')).toEqual(true);
  });
});

describe("RuleBreakDemo", () => {
  it("keeps rule-break examples scoped to the broad property", () => {
    const html = renderToStaticMarkup(<RuleBreakDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-break:normal")).toEqual(true);
    expect(html.includes("rule-break:none")).toEqual(true);
    expect(html.includes("rule-break:intersection")).toEqual(true);
    expect(html.includes("rule-column-break:intersection")).toEqual(false);
    expect(html.includes("rule-row-break:intersection")).toEqual(false);
    expect(html.includes('data-break-axis="rule"')).toEqual(true);
  });
});

describe("RuleInsetDemo", () => {
  it("keeps rule-inset examples scoped to the broad property", () => {
    const html = renderToStaticMarkup(<RuleInsetDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-inset:2")).toEqual(true);
    expect(html.includes("rule-inset:[2px_4px/6px_8px]")).toEqual(true);
    expect(html.includes("rule-inset:$inset")).toEqual(true);
    expect(html.includes("rule-column-inset:[2px_4px/6px_8px]")).toEqual(false);
    expect(html.includes("rule-row-inset:[2px_4px/6px_8px]")).toEqual(false);
    expect(html.includes('data-inset-overlay=""')).toEqual(true);
  });
});

describe("RuleVisibilityItemsDemo", () => {
  it("uses the CSS property name and broad rule-vis tokens", () => {
    const html = renderToStaticMarkup(<RuleVisibilityItemsDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-visibility-items")).toEqual(true);
    expect(html.includes("rule-vis:normal")).toEqual(true);
    expect(html.includes("rule-vis:between")).toEqual(true);
    expect(html.includes("rule-vis:$visibility")).toEqual(true);
    expect(html.includes("rule-column-vis:around")).toEqual(false);
    expect(html.includes("rule-row-vis:between")).toEqual(false);
    expect(html.includes('data-visibility-axis="rule"')).toEqual(true);
  });
});

describe("RuleColorDemo", () => {
  it("keeps rule-color examples scoped to the broad property", () => {
    const html = renderToStaticMarkup(<RuleColorDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-color:red-800")).toEqual(true);
    expect(html.includes("rule-color:[red,_blue]")).toEqual(true);
    expect(html.includes("rule-color:$ruleColor")).toEqual(true);
    expect(html.includes("rule-column-color:red-800")).toEqual(false);
    expect(html.includes("rule-row-color:blue-800")).toEqual(false);
    expect(html.includes('data-color-axis="rule"')).toEqual(true);
  });
});

describe("RuleOverlapDemo", () => {
  it("keeps both paint-order keywords", () => {
    const html = renderToStaticMarkup(<RuleOverlapDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(2);
    expect(html.includes("rule-overlap:row-over-column")).toEqual(true);
    expect(html.includes("rule-overlap:column-over-row")).toEqual(true);
    expect(html.includes('data-overlap-top-axis="row"')).toEqual(true);
    expect(html.includes('data-overlap-top-axis="column"')).toEqual(true);
  });
});

describe("RuleStyleDemo", () => {
  it("keeps rule-style examples scoped to the broad property", () => {
    const html = renderToStaticMarkup(<RuleStyleDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-style:solid")).toEqual(true);
    expect(html.includes("rule-style:[solid,_dashed]")).toEqual(true);
    expect(html.includes("rule-style:$ruleStyle")).toEqual(true);
    expect(html.includes("rule-column-style:dashed")).toEqual(false);
    expect(html.includes("rule-row-style:dotted")).toEqual(false);
    expect(html.includes('data-style-axis="rule"')).toEqual(true);
  });
});

describe("RuleWidthDemo", () => {
  it("keeps rule-width examples scoped to the broad property", () => {
    const html = renderToStaticMarkup(<RuleWidthDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(4);
    expect(html.includes("rule-width:thin")).toEqual(true);
    expect(html.includes("rule-width:2")).toEqual(true);
    expect(html.includes("rule-width:[1px,_2px]")).toEqual(true);
    expect(html.includes("rule-width:$ruleWidth")).toEqual(true);
    expect(html.includes("rule-column-width:2")).toEqual(false);
    expect(html.includes("rule-row-width:thick")).toEqual(false);
    expect(html.includes('data-width-axis="rule"')).toEqual(true);
  });
});
