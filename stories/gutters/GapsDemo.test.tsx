import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { RuleBreakDemo, RuleColorDemo, RuleDemo, RuleInsetCapDemo, RuleInsetDemo, RuleInsetEndDemo, RuleInsetJunctionDemo, RuleInsetStartDemo, RuleOverlapDemo, RuleStyleDemo, RuleVisibilityItemsDemo, RuleWidthDemo } from "./GapsDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("RuleDemo", () => {
  it("keeps broad rule examples", () => {
    const html = renderToStaticMarkup(<RuleDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(2);
    expect(html.includes('data-gutter-token="rule"')).toEqual(false);
    expect(html.includes("rule:[2px_solid_red]")).toEqual(true);
    expect(html.includes("rule:$rule")).toEqual(true);
    expect(html.includes('data-rule-axis="rule"')).toEqual(true);
    expect(html.includes("bg-image:[linear-gradient(to_right,transparent_0_42px")).toEqual(true);
    expect(html.includes("position:absolute i:[8px] pointer-events:none")).toEqual(true);
    expect(html.includes("background-image:linear-gradient")).toEqual(false);
    expect(html.includes('style="position:absolute;inset:8px;pointer-events:none"')).toEqual(false);
    expect(html.includes('data-support="browser-gated"')).toEqual(true);
    expect(html.includes("explanatory overlays, not browser-rendered CSS gap decorations")).toEqual(true);
  });
});

describe("RuleBreakDemo", () => {
  it("keeps broad rule-break examples", () => {
    const html = renderToStaticMarkup(<RuleBreakDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-break:normal")).toEqual(true);
    expect(html.includes("rule-break:none")).toEqual(true);
    expect(html.includes("rule-break:intersection")).toEqual(true);
    expect(html.includes('data-break-axis="rule"')).toEqual(true);
    expect(html.includes("grid-column:[1/3] grid-row:[1/2]")).toEqual(true);
    expect(html.includes("grid-column:[1/2] grid-row:[2/4]")).toEqual(true);
    expect(html.includes('style="grid-column')).toEqual(false);
  });
});

describe("RuleInsetDemo", () => {
  it("keeps broad rule-inset examples", () => {
    const html = renderToStaticMarkup(<RuleInsetDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-inset:2")).toEqual(true);
    expect(html.includes("rule-inset:[2px_4px/6px_8px]")).toEqual(true);
    expect(html.includes("rule-inset:$inset")).toEqual(true);
    expect(html.includes('data-inset-overlay=""')).toEqual(true);
  });
});

describe("Rule inset component demos", () => {
  it("publishes cap and full-junction shorthands without component endpoint pages", () => {
    const cap = renderToStaticMarkup(<RuleInsetCapDemo />);
    const junction = renderToStaticMarkup(<RuleInsetJunctionDemo />);
    const start = renderToStaticMarkup(<RuleInsetStartDemo />);
    const end = renderToStaticMarkup(<RuleInsetEndDemo />);

    expect(cap.includes("rule-inset-cap:2")).toEqual(true);
    expect(junction.includes("rule-inset-junction:2")).toEqual(true);
    expect(start.includes("rule-inset-start:2")).toEqual(true);
    expect(end.includes("rule-inset-end:$inset")).toEqual(true);
    expect(cap.includes('data-gutter-example-list=""')).toEqual(true);
    expect(start.includes('data-gutter-example-list=""')).toEqual(true);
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
    expect(html.includes('data-visibility-axis="rule"')).toEqual(true);
  });
});

describe("RuleColorDemo", () => {
  it("keeps broad rule-color examples", () => {
    const html = renderToStaticMarkup(<RuleColorDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-color:red-800")).toEqual(true);
    expect(html.includes("rule-color:[red,_blue]")).toEqual(true);
    expect(html.includes("rule-color:$ruleColor")).toEqual(true);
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
  it("keeps broad rule-style examples", () => {
    const html = renderToStaticMarkup(<RuleStyleDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-style:solid")).toEqual(true);
    expect(html.includes("rule-style:[solid,_dashed]")).toEqual(true);
    expect(html.includes("rule-style:$ruleStyle")).toEqual(true);
    expect(html.includes('data-style-axis="rule"')).toEqual(true);
  });
});

describe("RuleWidthDemo", () => {
  it("keeps broad rule-width examples", () => {
    const html = renderToStaticMarkup(<RuleWidthDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(4);
    expect(html.includes("rule-width:thin")).toEqual(true);
    expect(html.includes("rule-width:2")).toEqual(true);
    expect(html.includes("rule-width:[1px,_2px]")).toEqual(true);
    expect(html.includes("rule-width:$ruleWidth")).toEqual(true);
    expect(html.includes('data-width-axis="rule"')).toEqual(true);
  });
});
