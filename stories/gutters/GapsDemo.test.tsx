import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { RuleBreakDemo, RuleColorDemo, RuleDemo, RuleInsetDemo, RuleOverlapDemo, RuleStyleDemo, RuleVisibilityItemsDemo, RuleWidthDemo } from "./GapsDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("RuleDemo", () => {
  it("organizes rule core examples like spacing with visible axis effects", () => {
    const html = renderToStaticMarkup(<RuleDemo />);
    const defaultRuleHtml = html.slice(html.indexOf('aria-label="rule"'), html.indexOf('aria-label="column-rule"'));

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
    expect(countOccurrences(html, 'data-example-layout="rule"')).toEqual(9);
    expect(html.includes('data-example-mode="default-rule"')).toEqual(true);
    expect(html.includes('data-rule-axis="rule"')).toEqual(true);
    expect(html.includes('data-rule-axis="column"')).toEqual(true);
    expect(html.includes('data-rule-axis="row"')).toEqual(true);
    expect(html.includes('data-rule-width="2"')).toEqual(true);
    expect(html.includes('data-rule-style="solid"')).toEqual(true);
    expect(html.includes('data-rule-style="dashed"')).toEqual(true);
    expect(html.includes("--preview-rule:var(--color-border, #D9D9D9)")).toEqual(true);
    expect(html.includes("--preview-column-rule:transparent")).toEqual(true);
    expect(html.includes("--preview-row-rule:transparent")).toEqual(true);
    expect(html.includes("box-sizing:border-box")).toEqual(true);
    expect(defaultRuleHtml.includes("--preview-rule:var(--color-border, #D9D9D9)")).toEqual(true);
    expect(defaultRuleHtml.includes('data-rule-width="1"')).toEqual(true);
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
    expect(html.includes('data-break-axis="rule"')).toEqual(true);
    expect(html.includes('data-break-axis="column"')).toEqual(true);
    expect(html.includes('data-break-axis="row"')).toEqual(true);
    expect(html.includes('data-break-mode="normal"')).toEqual(true);
    expect(html.includes('data-break-mode="none"')).toEqual(true);
    expect(html.includes('data-break-mode="intersection"')).toEqual(true);
    expect(html.includes('data-break-width="2"')).toEqual(true);
    expect(html.includes(">1-2</span>")).toEqual(true);
    expect(html.includes("--preview-break-rule:rgba(15, 118, 110, 0.82)")).toEqual(true);
    expect(html.includes("--preview-junction-rule:rgba(220, 38, 38, 0.72)")).toEqual(true);
    expect(html.includes("--preview-column-rule:transparent")).toEqual(true);
    expect(html.includes("--preview-row-rule:transparent")).toEqual(true);
  });
});

describe("RuleColorDemo", () => {
  it("organizes rule-color core examples like spacing with visible color effects", () => {
    const html = renderToStaticMarkup(<RuleColorDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(4);
    expect(html.includes(">Theme palette</h4>")).toEqual(true);
    expect(html.includes(">Color lists</h4>")).toEqual(true);
    expect(html.includes(">Axis-specific colors</h4>")).toEqual(true);
    expect(html.includes(">Variable-backed colors</h4>")).toEqual(true);
    expect(html.includes("rule-color:red-800")).toEqual(true);
    expect(html.includes("rule-color:blue-800")).toEqual(true);
    expect(html.includes("rule-color:[red,_blue]")).toEqual(true);
    expect(html.includes("row-rule-color:[repeat(2,_red,_blue)]")).toEqual(true);
    expect(html.includes("column-rule-color:red-800")).toEqual(true);
    expect(html.includes("row-rule-color:blue-800")).toEqual(true);
    expect(html.includes("rule-color:$ruleColor")).toEqual(true);
    expect(html.includes("column-rule-color:$ruleColor")).toEqual(true);
    expect(html.includes("row-rule-color:$ruleColor")).toEqual(true);
    expect(countOccurrences(html, 'data-example-layout="color"')).toEqual(9);
    expect(html.includes('data-example-mode="color-list"')).toEqual(true);
    expect(html.includes('data-color-axis="rule"')).toEqual(true);
    expect(html.includes('data-color-axis="column"')).toEqual(true);
    expect(html.includes('data-color-axis="row"')).toEqual(true);
    expect(html.includes('data-color-width="2"')).toEqual(true);
    expect(html.includes("--preview-color-primary:rgba(220, 38, 38, 0.72)")).toEqual(true);
    expect(html.includes("--preview-color-secondary:rgba(37, 99, 235, 0.72)")).toEqual(true);
    expect(html.includes("--preview-column-rule:transparent")).toEqual(true);
    expect(html.includes("--preview-row-rule:transparent")).toEqual(true);
  });
});

describe("RuleInsetDemo", () => {
  it("organizes rule-inset core examples like spacing with visible inset effects", () => {
    const html = renderToStaticMarkup(<RuleInsetDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(4);
    expect(html.includes(">Spacing scale</h4>")).toEqual(true);
    expect(html.includes(">Cap and junction lists</h4>")).toEqual(true);
    expect(html.includes(">Axis-specific insets</h4>")).toEqual(true);
    expect(html.includes(">Variable-backed insets</h4>")).toEqual(true);
    expect(html.includes("rule-inset:2")).toEqual(true);
    expect(html.includes("rule-inset:1x")).toEqual(true);
    expect(html.includes("rule-inset:[2px_4px/6px_8px]")).toEqual(true);
    expect(html.includes("column-rule-inset:[2px_4px/6px_8px]")).toEqual(true);
    expect(html.includes("row-rule-inset:[2px_4px/6px_8px]")).toEqual(true);
    expect(html.includes("rule-inset:$inset")).toEqual(true);
    expect(html.includes("column-rule-inset:$inset")).toEqual(true);
    expect(html.includes("row-rule-inset:$inset")).toEqual(true);
    expect(countOccurrences(html, 'data-example-layout="inset"')).toEqual(8);
    expect(html.includes('data-example-mode="spacing-inset"')).toEqual(true);
    expect(html.includes('data-example-mode="junction-inset"')).toEqual(true);
    expect(html.includes('data-example-mode="variable-inset"')).toEqual(true);
    expect(html.includes('data-inset-width="2"')).toEqual(true);
    expect(html.includes("--preview-cap-inset:8px")).toEqual(true);
    expect(html.includes("--preview-junction-inset:14px")).toEqual(true);
    expect(html.includes("--preview-column-rule:transparent")).toEqual(true);
    expect(html.includes("--preview-row-rule:transparent")).toEqual(true);
  });
});

describe("RuleVisibilityItemsDemo", () => {
  it("organizes rule-visibility-items core examples like spacing with visible segment effects", () => {
    const html = renderToStaticMarkup(<RuleVisibilityItemsDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(4);
    expect(html.includes(">Default visibility</h4>")).toEqual(true);
    expect(html.includes(">Boundary visibility</h4>")).toEqual(true);
    expect(html.includes(">Axis-specific visibility</h4>")).toEqual(true);
    expect(html.includes(">Variable-backed visibility</h4>")).toEqual(true);
    expect(html.includes("rule-visibility-items:normal")).toEqual(true);
    expect(html.includes("rule-visibility-items:all")).toEqual(true);
    expect(html.includes("rule-visibility-items:around")).toEqual(true);
    expect(html.includes("rule-visibility-items:between")).toEqual(true);
    expect(html.includes("column-rule-visibility-items:around")).toEqual(true);
    expect(html.includes("row-rule-visibility-items:between")).toEqual(true);
    expect(html.includes("rule-visibility-items:$visibility")).toEqual(true);
    expect(html.includes("column-rule-visibility-items:$visibility")).toEqual(true);
    expect(html.includes("row-rule-visibility-items:$visibility")).toEqual(true);
    expect(countOccurrences(html, 'data-example-layout="visibility"')).toEqual(9);
    expect(html.includes('data-example-mode="visibility-default"')).toEqual(true);
    expect(html.includes('data-example-mode="visibility-keyword"')).toEqual(true);
    expect(html.includes('data-example-mode="axis-visibility"')).toEqual(true);
    expect(html.includes('data-example-mode="variable-visibility"')).toEqual(true);
    expect(html.includes('data-visibility-axis="rule"')).toEqual(true);
    expect(html.includes('data-visibility-axis="column"')).toEqual(true);
    expect(html.includes('data-visibility-axis="row"')).toEqual(true);
    expect(html.includes('data-visibility-mode="normal"')).toEqual(true);
    expect(html.includes('data-visibility-mode="all"')).toEqual(true);
    expect(html.includes('data-visibility-mode="around"')).toEqual(true);
    expect(html.includes('data-visibility-mode="between"')).toEqual(true);
    expect(html.includes('data-visibility-segment="start"')).toEqual(true);
    expect(html.includes('data-visibility-segment="center"')).toEqual(true);
    expect(html.includes('data-visibility-segment="end"')).toEqual(true);
    expect(html.includes('data-visibility-width="2"')).toEqual(true);
    expect(html.includes("--preview-visibility-rule:rgba(15, 118, 110, 0.72)")).toEqual(true);
    expect(html.includes("--preview-column-rule:transparent")).toEqual(true);
    expect(html.includes("--preview-row-rule:transparent")).toEqual(true);
  });
});

describe("RuleOverlapDemo", () => {
  it("organizes rule-overlap core examples like spacing with visible paint-order effects", () => {
    const html = renderToStaticMarkup(<RuleOverlapDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(2);
    expect(html.includes(">Row over column</h4>")).toEqual(true);
    expect(html.includes(">Column over row</h4>")).toEqual(true);
    expect(html.includes("rule-overlap:row-over-column")).toEqual(true);
    expect(html.includes("rule-overlap:column-over-row")).toEqual(true);
    expect(countOccurrences(html, 'data-example-layout="overlap"')).toEqual(2);
    expect(html.includes('data-example-mode="row-over-column"')).toEqual(true);
    expect(html.includes('data-example-mode="column-over-row"')).toEqual(true);
    expect(html.includes('data-overlap-top-axis="row"')).toEqual(true);
    expect(html.includes('data-overlap-top-axis="column"')).toEqual(true);
    expect(countOccurrences(html, 'data-overlap-line="row"')).toEqual(4);
    expect(countOccurrences(html, 'data-overlap-line="column"')).toEqual(4);
    expect(html.includes('data-overlap-width="2"')).toEqual(true);
    expect(html.includes("--preview-overlap-row-rule:rgba(220, 38, 38, 0.72)")).toEqual(true);
    expect(html.includes("--preview-overlap-column-rule:rgba(37, 99, 235, 0.72)")).toEqual(true);
    expect(html.includes("--preview-column-rule:transparent")).toEqual(true);
    expect(html.includes("--preview-row-rule:transparent")).toEqual(true);
  });
});

describe("RuleStyleDemo", () => {
  it("organizes rule-style core examples like spacing with visible line-style effects", () => {
    const html = renderToStaticMarkup(<RuleStyleDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(4);
    expect(html.includes(">CSS style keywords</h4>")).toEqual(true);
    expect(html.includes(">Style lists</h4>")).toEqual(true);
    expect(html.includes(">Axis-specific styles</h4>")).toEqual(true);
    expect(html.includes(">Variable-backed styles</h4>")).toEqual(true);
    expect(html.includes("rule-style:solid")).toEqual(true);
    expect(html.includes("rule-style:dashed")).toEqual(true);
    expect(html.includes("rule-style:dotted")).toEqual(true);
    expect(html.includes("rule-style:[solid,_dashed]")).toEqual(true);
    expect(html.includes("row-rule-style:[repeat(auto,_solid,_dashed)]")).toEqual(true);
    expect(html.includes("column-rule-style:dashed")).toEqual(true);
    expect(html.includes("row-rule-style:dotted")).toEqual(true);
    expect(html.includes("rule-style:$ruleStyle")).toEqual(true);
    expect(html.includes("column-rule-style:$ruleStyle")).toEqual(true);
    expect(html.includes("row-rule-style:$ruleStyle")).toEqual(true);
    expect(countOccurrences(html, 'data-example-layout="style"')).toEqual(10);
    expect(html.includes('data-example-mode="style-keyword"')).toEqual(true);
    expect(html.includes('data-example-mode="style-list"')).toEqual(true);
    expect(html.includes('data-example-mode="axis-style"')).toEqual(true);
    expect(html.includes('data-example-mode="variable-style"')).toEqual(true);
    expect(html.includes('data-style-axis="rule"')).toEqual(true);
    expect(html.includes('data-style-axis="column"')).toEqual(true);
    expect(html.includes('data-style-axis="row"')).toEqual(true);
    expect(html.includes('data-style-kind="solid"')).toEqual(true);
    expect(html.includes('data-style-kind="dashed"')).toEqual(true);
    expect(html.includes('data-style-kind="dotted"')).toEqual(true);
    expect(html.includes('data-style-width="2"')).toEqual(true);
    expect(html.includes("--preview-style-rule:rgba(15, 118, 110, 0.72)")).toEqual(true);
    expect(html.includes("--preview-column-rule:transparent")).toEqual(true);
    expect(html.includes("--preview-row-rule:transparent")).toEqual(true);
  });
});

describe("RuleWidthDemo", () => {
  it("organizes rule-width core examples like spacing with visible line-width effects", () => {
    const html = renderToStaticMarkup(<RuleWidthDemo />);

    expect(countOccurrences(html, 'data-gutter-example-row=""')).toEqual(5);
    expect(html.includes(">CSS width keywords</h4>")).toEqual(true);
    expect(html.includes(">Pixel numbers</h4>")).toEqual(true);
    expect(html.includes(">Width lists</h4>")).toEqual(true);
    expect(html.includes(">Axis-specific widths</h4>")).toEqual(true);
    expect(html.includes(">Variable-backed widths</h4>")).toEqual(true);
    expect(html.includes("rule-width:thin")).toEqual(true);
    expect(html.includes("rule-width:medium")).toEqual(true);
    expect(html.includes("rule-width:thick")).toEqual(true);
    expect(html.includes("rule-width:2")).toEqual(true);
    expect(html.includes("rule-width:[1px,_2px]")).toEqual(true);
    expect(html.includes("row-rule-width:[repeat(2,_1px,_3px)]")).toEqual(true);
    expect(html.includes("column-rule-width:2")).toEqual(true);
    expect(html.includes("row-rule-width:thick")).toEqual(true);
    expect(html.includes("rule-width:$ruleWidth")).toEqual(true);
    expect(html.includes("column-rule-width:$ruleWidth")).toEqual(true);
    expect(html.includes("row-rule-width:$ruleWidth")).toEqual(true);
    expect(countOccurrences(html, 'data-example-layout="width"')).toEqual(11);
    expect(html.includes('data-example-mode="width-keyword"')).toEqual(true);
    expect(html.includes('data-example-mode="numeric-width"')).toEqual(true);
    expect(html.includes('data-example-mode="width-list"')).toEqual(true);
    expect(html.includes('data-example-mode="axis-width"')).toEqual(true);
    expect(html.includes('data-example-mode="variable-width"')).toEqual(true);
    expect(html.includes('data-width-axis="rule"')).toEqual(true);
    expect(html.includes('data-width-axis="column"')).toEqual(true);
    expect(html.includes('data-width-axis="row"')).toEqual(true);
    expect(html.includes('data-width-value="1"')).toEqual(true);
    expect(html.includes('data-width-value="2"')).toEqual(true);
    expect(html.includes('data-width-value="3"')).toEqual(true);
    expect(html.includes("--preview-width-rule:rgba(15, 118, 110, 0.72)")).toEqual(true);
    expect(html.includes("--preview-column-rule:transparent")).toEqual(true);
    expect(html.includes("--preview-row-rule:transparent")).toEqual(true);
  });
});
