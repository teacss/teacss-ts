import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { RuleBreakDemo, RuleColorDemo, RuleDemo, RuleInsetCapDemo, RuleInsetDemo, RuleInsetEndDemo, RuleInsetJunctionDemo, RuleInsetStartDemo, RuleOverlapDemo, RuleStyleDemo, RuleVisibilityItemsDemo, RuleWidthDemo } from "./GapsDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("RuleDemo", () => {
  it("keeps broad rule examples while merging column and row references", () => {
    const html = renderToStaticMarkup(<RuleDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(2);
    expect(html.includes('data-gutter-token="rule"')).toEqual(false);
    expect(html.includes("rule:[2px_solid_red]")).toEqual(true);
    expect(html.includes("rule:$rule")).toEqual(true);
    expect(html.includes("rule-column:[2px_solid_red]")).toEqual(true);
    expect(html.includes("rule-row:[thin_dashed_currentColor]")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-rule"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="row-rule"')).toEqual(true);
    expect(html.includes('data-rule-axis="rule"')).toEqual(true);
    expect(html.includes("bg-image:[linear-gradient(to_right,transparent_0_42px")).toEqual(true);
    expect(html.includes("position:absolute i:[8px] pointer-events:none")).toEqual(true);
    expect(html.includes("background-image:linear-gradient")).toEqual(false);
    expect(html.includes('style="position:absolute;inset:8px;pointer-events:none"')).toEqual(false);
    expect(html.includes('data-support="browser-gated"')).toEqual(true);
    expect(html.includes("explanatory overlays, not browser-rendered CSS gap decorations")).toEqual(true);
    expect(html.includes("Uses the parent element&#x27;s column-rule value.")).toEqual(true);
    expect(html.includes("Uses the parent element&#x27;s row-rule value.")).toEqual(true);
    expect(html.includes("Uses the parent element&#x27;s rule-column value.")).toEqual(false);
    expect(html.includes("Uses the parent element&#x27;s rule-row value.")).toEqual(false);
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
    expect(countOccurrences(html, "Lets the browser choose where gap decoration segments break.")).toEqual(3);
    expect(html.includes("Sets rule-break to normal.")).toEqual(false);
    expect(html.includes("Sets rule-column-break to normal.")).toEqual(false);
    expect(html.includes("Sets rule-row-break to normal.")).toEqual(false);
    expect(html.includes("Uses the parent element&#x27;s column-rule-break value.")).toEqual(true);
    expect(html.includes("grid-column:[1/3] grid-row:[1/2]")).toEqual(true);
    expect(html.includes("grid-column:[1/2] grid-row:[2/4]")).toEqual(true);
    expect(html.includes('style="grid-column')).toEqual(false);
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
    expect(countOccurrences(html, "Uses the 1x spacing theme token for the gap decoration inset.")).toEqual(3);
    expect(html.includes("Sets rule-column-inset to 1x.")).toEqual(false);
    expect(html.includes("Uses the parent element&#x27;s row-rule-inset value.")).toEqual(true);
  });
});

describe("Rule inset component demos", () => {
  it("publishes cap and full-junction shorthands without component endpoint pages", () => {
    const cap = renderToStaticMarkup(<RuleInsetCapDemo />);
    const junction = renderToStaticMarkup(<RuleInsetJunctionDemo />);
    const start = renderToStaticMarkup(<RuleInsetStartDemo />);
    const end = renderToStaticMarkup(<RuleInsetEndDemo />);

    expect(cap.includes("rule-inset-cap:2")).toEqual(true);
    expect(cap.includes("rule-column-inset-cap:[10%]")).toEqual(true);
    expect(cap.includes("rule-row-inset-cap:$inset")).toEqual(true);
    expect(cap.includes("one or two cap endpoint inset values")).toEqual(true);
    expect(junction.includes("rule-inset-junction:2")).toEqual(true);
    expect(junction.includes("rule-column-inset-junction:[10%]")).toEqual(true);
    expect(junction.includes("rule-row-inset-junction:$inset")).toEqual(true);
    expect(junction.includes("one or two junction endpoint inset values")).toEqual(true);
    expect(start.includes("rule-inset-start:2")).toEqual(true);
    expect(end.includes("rule-inset-end:$inset")).toEqual(true);
    expect(start.includes("Uses bracket syntax for one start endpoint inset length or percentage.")).toEqual(true);
    expect(end.includes("Uses bracket syntax for one end endpoint inset length or percentage.")).toEqual(true);
    expect(start.includes("cap and optional junction inset list")).toEqual(false);
    expect(end.includes("cap and optional junction inset list")).toEqual(false);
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
    expect(html.includes("Uses the parent element&#x27;s rule-visibility-items value.")).toEqual(true);
    expect(html.includes("Uses the parent element&#x27;s column-rule-visibility-items value.")).toEqual(true);
    expect(html.includes("Uses the parent element&#x27;s row-rule-visibility-items value.")).toEqual(true);
    expect(html.includes("Uses the parent element&#x27;s rule-vis value.")).toEqual(false);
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
    expect(countOccurrences(html, "Uses the red-800 palette color for the gap decoration.")).toEqual(3);
    expect(html.includes("Sets rule-column-color to red-800.")).toEqual(false);
    expect(html.includes("Uses the parent element&#x27;s column-rule-color value.")).toEqual(true);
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
    expect(countOccurrences(html, "Sets the gap decoration style to dashed.")).toEqual(3);
    expect(html.includes("Sets rule-row-style to dashed.")).toEqual(false);
    expect(html.includes("Uses the parent element&#x27;s row-rule-style value.")).toEqual(true);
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
    expect(countOccurrences(html, "Uses the CSS thin line width keyword.")).toEqual(3);
    expect(html.includes("Sets rule-column-width to thin.")).toEqual(false);
    expect(html.includes("Uses the parent element&#x27;s column-rule-width value.")).toEqual(true);
  });
});
