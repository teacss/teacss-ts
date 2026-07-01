import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { VariableDemo } from "./VariableDemo";

const variableTable = tables.variable as Record<string, VocabRow[]>;
const generatedTokens = variableTable.variable?.map((row) => row.class) ?? [];

test("variable demo teaches every generated variable token", () => {
  const html = renderToStaticMarkup(<VariableDemo />);
  const missingTokens = generatedTokens.filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("variable demo explains parent definition and child consumption", () => {
  const html = renderToStaticMarkup(<VariableDemo />);

  expect(html).toContain("parent defines");
  expect(html).toContain("children consume");
});
