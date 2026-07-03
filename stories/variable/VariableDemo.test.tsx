import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { VariableDemo } from "./VariableDemo";

const variableTable = tables.bases as Record<string, VocabRow[]>;
const generatedTokens = variableTable.variable?.map((row) => row.class) ?? [];

test("variable demo teaches every generated variable token", () => {
  const html = renderToStaticMarkup(<VariableDemo />);
  const missingTokens = generatedTokens.filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("variable demo explains parent definition and child consumption", () => {
  const html = renderToStaticMarkup(<VariableDemo />);

  expect(html).toContain("parent can define");
  expect(html).toContain("consume on the children");
});

test("variable demo uses background-color style two-column example rows", () => {
  const html = renderToStaticMarkup(<VariableDemo />);

  expect(html.match(/data-variable-example-row=""/g)?.length).toBe(4);
  expect(html).toContain("grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr)");
  expect(html.indexOf("Define variables")).toBeLessThan(html.indexOf("Consume color variables"));
  expect(html.indexOf("Consume color variables")).toBeLessThan(html.indexOf("Consume spacing variables"));
  expect(html.indexOf("Consume spacing variables")).toBeLessThan(html.indexOf("Derived variables"));
});

test("variable spacing consumers let the variable class own spacing properties", () => {
  const html = renderToStaticMarkup(<VariableDemo />);
  const paddingTargets = Array.from(html.matchAll(/class="p:\$gap[^"]*" style="([^"]*)"/g));
  const widthTargets = Array.from(html.matchAll(/class="w:\$gap[^"]*" style="([^"]*)"/g));

  expect(paddingTargets.length).toBeGreaterThan(0);
  for (const target of paddingTargets) expect(target[1]).not.toMatch(/(?:^|;)padding:/);

  expect(widthTargets.length).toBeGreaterThan(0);
  for (const target of widthTargets) expect(target[1]).not.toMatch(/(?:^|;)width:/);
});
