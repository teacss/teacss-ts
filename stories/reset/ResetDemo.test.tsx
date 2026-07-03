import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { ResetDemo } from "./ResetDemo";

const basesTable = tables.bases as Record<string, VocabRow[]>;
const generatedTokens = basesTable.reset?.map((row) => row.class) ?? [];

test("reset demo teaches every generated reset token", () => {
  const html = renderToStaticMarkup(<ResetDemo />);
  const missingTokens = generatedTokens.filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("reset demo uses background-color style two-column example rows", () => {
  const html = renderToStaticMarkup(<ResetDemo />);
  const exampleTitles = Array.from(html.matchAll(/<h4[^>]*>([^<]+)<\/h4>/g), ([, title]) => title);

  expect(html.match(/data-reset-example-row=""/g)?.length).toBe(4);
  expect(html).toContain('data-reset-example-list=""');
  expect(html).toContain("grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr)");
  expect(exampleTitles).toEqual(["Inherited reset", "Initial and unset", "Cascade rollback", "Variable reset value"]);
  expect(html).not.toContain(">reset examples</code>");
  expect(html).not.toContain("Each sample injects the emitted CSS");
});
