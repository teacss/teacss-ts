import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { propRender } from "../_vocab/vocabRender";
import {
  ColumnRuleBreakDemo,
  ColumnRuleColorDemo,
  ColumnRuleInsetCapEndDemo,
  ColumnRuleInsetCapStartDemo,
  ColumnRuleInsetJunctionEndDemo,
  ColumnRuleInsetJunctionStartDemo,
  ColumnRuleStyleDemo,
  ColumnRuleVisibilityItemsDemo,
  ColumnRuleWidthDemo,
  RowRuleBreakDemo,
  RowRuleColorDemo,
  RowRuleInsetCapEndDemo,
  RowRuleInsetCapStartDemo,
  RowRuleInsetJunctionEndDemo,
  RowRuleInsetJunctionStartDemo,
  RowRuleStyleDemo,
  RowRuleVisibilityItemsDemo,
  RowRuleWidthDemo,
  RuleOverlapDemo,
} from "./GapsDemo";

const gapsTable = tables.gutters as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => gapsTable[property]?.map((row) => row.class) ?? [];

const gapsDemos: [string, ComponentType][] = [
  ["column-rule-break", ColumnRuleBreakDemo],
  ["row-rule-break", RowRuleBreakDemo],
  ["column-rule-inset-cap-start", ColumnRuleInsetCapStartDemo],
  ["column-rule-inset-cap-end", ColumnRuleInsetCapEndDemo],
  ["column-rule-inset-junction-start", ColumnRuleInsetJunctionStartDemo],
  ["column-rule-inset-junction-end", ColumnRuleInsetJunctionEndDemo],
  ["row-rule-inset-cap-start", RowRuleInsetCapStartDemo],
  ["row-rule-inset-cap-end", RowRuleInsetCapEndDemo],
  ["row-rule-inset-junction-start", RowRuleInsetJunctionStartDemo],
  ["row-rule-inset-junction-end", RowRuleInsetJunctionEndDemo],
  ["column-rule-visibility-items", ColumnRuleVisibilityItemsDemo],
  ["row-rule-visibility-items", RowRuleVisibilityItemsDemo],
  ["rule-overlap", RuleOverlapDemo],
  ["column-rule-color", ColumnRuleColorDemo],
  ["row-rule-color", RowRuleColorDemo],
  ["column-rule-style", ColumnRuleStyleDemo],
  ["row-rule-style", RowRuleStyleDemo],
  ["column-rule-width", ColumnRuleWidthDemo],
  ["row-rule-width", RowRuleWidthDemo],
];

test.each(gapsDemos)("%s demo teaches every generated CSS Gaps token", (property, Demo) => {
  const Page = propRender("gutters", property, Demo);
  const html = renderToStaticMarkup(<Page />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("CSS Gaps decoration demos teach break, inset, visibility, and overlap controls", () => {
  const columnBreak = renderToStaticMarkup(<ColumnRuleBreakDemo />);
  const rowInset = renderToStaticMarkup(<RowRuleInsetJunctionStartDemo />);
  const visibility = renderToStaticMarkup(<ColumnRuleVisibilityItemsDemo />);
  const overlap = renderToStaticMarkup(<RuleOverlapDemo />);

  expect(columnBreak).toContain("column-rule-break:intersection");
  expect(columnBreak).toContain("spanning items");
  expect(rowInset).toContain("row-rule-inset-junction-start:[-5px]");
  expect(rowInset).toContain("overlap-join");
  expect(visibility).toContain("column-rule-visibility-items:between");
  expect(overlap).toContain("rule-overlap:column-over-row");
  expect(overlap).toContain("paint order");
});

test("CSS Gaps paint demos include list values, repeat notation, and variables", () => {
  const columnColor = renderToStaticMarkup(<ColumnRuleColorDemo />);
  const rowColor = renderToStaticMarkup(<RowRuleColorDemo />);
  const columnStyle = renderToStaticMarkup(<ColumnRuleStyleDemo />);
  const rowWidth = renderToStaticMarkup(<RowRuleWidthDemo />);

  expect(columnColor).toContain("column-rule-color:[red,_blue]");
  expect(columnColor).toContain("column-rule-color:$ruleColor");
  expect(rowColor).toContain("row-rule-color:[repeat(2,_red,_blue)]");
  expect(columnStyle).toContain("column-rule-style:[solid,_dashed]");
  expect(rowWidth).toContain("row-rule-width:[repeat(2,_1px,_3px)]");
});

test("advanced gap endpoint and visibility demos are marked as computed-reference previews", () => {
  const html = [ColumnRuleInsetCapStartDemo, RowRuleInsetJunctionStartDemo, ColumnRuleVisibilityItemsDemo, RowRuleVisibilityItemsDemo].map((Demo) => renderToStaticMarkup(<Demo />)).join("");

  expect(html).toContain('data-example-mode="computed-reference"');
  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("Computed-reference preview");
  expect(html).toContain("static background guide lines");
  expect(html).toContain("computed-value proof");
});
