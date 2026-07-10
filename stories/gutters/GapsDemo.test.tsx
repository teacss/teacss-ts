import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  RuleBreakDemo,
  RuleColorDemo,
  RuleDemo,
  RuleInsetCapDemo,
  RuleInsetCapEndDemo,
  RuleInsetCapStartDemo,
  RuleInsetDemo,
  RuleInsetEndDemo,
  RuleInsetJunctionDemo,
  RuleInsetJunctionEndDemo,
  RuleInsetJunctionStartDemo,
  RuleInsetStartDemo,
  RuleOverlapDemo,
  RuleStyleDemo,
  RuleVisibilityItemsDemo,
  RuleWidthDemo,
} from "./GapsDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("RuleDemo", () => {
  it("keeps broad rule examples while merging column and row references", () => {
    const html = renderToStaticMarkup(<RuleDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule:[2px_solid_red]")).toEqual(true);
    expect(html.includes("rule:$rule")).toEqual(true);
    expect(html.includes("rule-column:[2px_solid_red]")).toEqual(true);
    expect(html.includes("rule-row:[thin_dashed_currentColor]")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-rule"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="row-rule"')).toEqual(true);
    expect(html.includes('data-rule-axis="rule"')).toEqual(true);
  });
});

describe("RuleBreakDemo", () => {
  it("keeps broad rule-break examples while merging column and row references", () => {
    const html = renderToStaticMarkup(<RuleBreakDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-break:normal")).toEqual(true);
    expect(html.includes("rule-break:none")).toEqual(true);
    expect(html.includes("rule-break:intersection")).toEqual(true);
    expect(html.includes("rule-column-break:intersection")).toEqual(true);
    expect(html.includes("rule-row-break:intersection")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-rule-break"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="row-rule-break"')).toEqual(true);
    expect(html.includes('data-break-axis="rule"')).toEqual(true);
  });
});

describe("RuleInsetDemo", () => {
  it("keeps broad rule-inset examples while merging column and row references", () => {
    const html = renderToStaticMarkup(<RuleInsetDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-inset:2")).toEqual(true);
    expect(html.includes("rule-inset:[2px_4px/6px_8px]")).toEqual(true);
    expect(html.includes("rule-inset:$inset")).toEqual(true);
    expect(html.includes("rule-column-inset:[2px_4px/6px_8px]")).toEqual(true);
    expect(html.includes("rule-row-inset:[2px_4px/6px_8px]")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-rule-inset"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="row-rule-inset"')).toEqual(true);
    expect(html.includes('data-inset-overlay=""')).toEqual(true);
  });
});

describe("Rule inset endpoint demos", () => {
  it("publishes the generic and axis-aware inset endpoint contracts", () => {
    const cap = renderToStaticMarkup(<RuleInsetCapDemo />);
    const capStart = renderToStaticMarkup(<RuleInsetCapStartDemo />);
    const capEnd = renderToStaticMarkup(<RuleInsetCapEndDemo />);
    const junction = renderToStaticMarkup(<RuleInsetJunctionDemo />);
    const junctionStart = renderToStaticMarkup(<RuleInsetJunctionStartDemo />);
    const junctionEnd = renderToStaticMarkup(<RuleInsetJunctionEndDemo />);
    const start = renderToStaticMarkup(<RuleInsetStartDemo />);
    const end = renderToStaticMarkup(<RuleInsetEndDemo />);

    expect(cap.includes("rule-inset-cap:2")).toEqual(true);
    expect(cap.includes("rule-column-inset-cap:[10%]")).toEqual(true);
    expect(cap.includes("rule-row-inset-cap:$inset")).toEqual(true);
    expect(capStart.includes("rule-column-inset-cap-start:2")).toEqual(true);
    expect(capEnd.includes("rule-column-inset-cap-end:[10%]")).toEqual(true);
    expect(junction.includes("rule-inset-junction:2")).toEqual(true);
    expect(junctionStart.includes("rule-row-inset-junction-start:2")).toEqual(true);
    expect(junctionEnd.includes("rule-row-inset-junction-end:[10%]")).toEqual(true);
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
    expect(html.includes("rule-column-vis:around")).toEqual(true);
    expect(html.includes("rule-row-vis:between")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-rule-visibility-items"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="row-rule-visibility-items"')).toEqual(true);
    expect(html.includes('data-visibility-axis="rule"')).toEqual(true);
  });
});

describe("RuleColorDemo", () => {
  it("keeps broad rule-color examples while merging column and row references", () => {
    const html = renderToStaticMarkup(<RuleColorDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-color:red-800")).toEqual(true);
    expect(html.includes("rule-color:[red,_blue]")).toEqual(true);
    expect(html.includes("rule-color:$ruleColor")).toEqual(true);
    expect(html.includes("rule-column-color:red-800")).toEqual(true);
    expect(html.includes("rule-row-color:blue-800")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-rule-color"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="row-rule-color"')).toEqual(true);
    expect(html.includes('data-color-axis="rule"')).toEqual(true);
    expect(html.includes(">Global keywords</p>")).toEqual(true);
    expect(html.includes("rule-color:inherit")).toEqual(true);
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
  it("keeps broad rule-style examples while merging column and row references", () => {
    const html = renderToStaticMarkup(<RuleStyleDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(3);
    expect(html.includes("rule-style:solid")).toEqual(true);
    expect(html.includes("rule-style:[solid,_dashed]")).toEqual(true);
    expect(html.includes("rule-style:$ruleStyle")).toEqual(true);
    expect(html.includes("rule-column-style:dashed")).toEqual(true);
    expect(html.includes("rule-row-style:dotted")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-rule-style"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="row-rule-style"')).toEqual(true);
    expect(html.includes('data-style-axis="rule"')).toEqual(true);
  });
});

describe("RuleWidthDemo", () => {
  it("keeps broad rule-width examples while merging column and row references", () => {
    const html = renderToStaticMarkup(<RuleWidthDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(4);
    expect(html.includes("rule-width:thin")).toEqual(true);
    expect(html.includes("rule-width:2")).toEqual(true);
    expect(html.includes("rule-width:[1px,_2px]")).toEqual(true);
    expect(html.includes("rule-width:$ruleWidth")).toEqual(true);
    expect(html.includes("rule-column-width:2")).toEqual(true);
    expect(html.includes("rule-row-width:thick")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-rule-width"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="row-rule-width"')).toEqual(true);
    expect(html.includes('data-width-axis="rule"')).toEqual(true);
  });
});
