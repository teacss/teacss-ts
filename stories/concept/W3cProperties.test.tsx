import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { W3cProperties } from "./W3cProperties";
import { type W3cPropertyCoverageRow, w3cPropertyCoverageGroups, w3cPropertyCoverageSummary } from "./w3cPropertyCoverage";

const rows: ReadonlyArray<W3cPropertyCoverageRow & { readonly module: string }> = w3cPropertyCoverageGroups.flatMap((group) => group.rows.map((row) => ({ ...row, module: group.module })));

test("W3C properties page renders the coverage matrix from the Storybook snapshot", () => {
  const html = renderToStaticMarkup(<W3cProperties />);

  expect(html).toContain("Coverage");
  expect(html).toContain("concept / coverage");
  expect(html).toContain("Storybook is the maintained source for W3C property coverage status.");
  expect(html).toContain(`>${w3cPropertyCoverageSummary.total}</span>`);
  expect(html).toContain(`>${w3cPropertyCoverageSummary.supported}</span>`);
  expect(html).toContain(`>${w3cPropertyCoverageSummary.unsupported}</span>`);
  expect(html).toContain("css-box-4");
  expect(html).toContain("css-backgrounds-4");
  expect(html).toContain(`data-w3c-property="padding"`);
  expect(html).toContain(">p:</code>");
  expect(html).toContain(`aria-label="Supported decision note for padding" class="w3c-status-trigger" type="button"><span class="w3c-status w3c-status-supported w3c-status-writing"><span class="w3c-syntax-list"><code class="w3c-syntax">p:</code>`);
  expect(html).toContain(`data-w3c-property="background-color"`);
  expect(html).toContain(">bg-color:</code>");
  expect(html).toContain(`data-w3c-property="list-style"`);
  expect(html).toContain("Not provided");
  expect(html).toContain(`aria-describedby="coverage-note-supported-padding"`);
  expect(html).toContain(`aria-describedby="coverage-note-unsupported-list-style"`);
  expect(html).toContain(`class="w3c-hovercard"`);
  expect(html).toContain(".w3c-table-wrap {\n  overflow: visible;");
  expect(html).toContain("table-layout: fixed;");
  expect(html).not.toContain(".w3c-table-wrap {\n  overflow-x: auto;");
  expect(html).not.toContain("min-width: 780px;");
  expect(html).not.toContain(">TeaCSS writing</th>");
  expect(html).not.toContain(`aria-label="Supported decision note for padding" class="w3c-status-trigger" type="button"><span class="w3c-status w3c-status-supported">Supported</span>`);
  expect(html).not.toContain(">Decision note</th>");
  expect(html).not.toContain("bg-color:; 建议保留");
  expect(html).not.toMatch(/[\u3400-\u9fff]/);
  expect(html).not.toContain("undefined");

  expect(html.match(/data-w3c-property=/g)?.length ?? 0).toBe(w3cPropertyCoverageSummary.total);
});

test("generated W3C property coverage data stays internally consistent", () => {
  const counted = {
    total: rows.length,
    supported: rows.filter((row) => row.teacss === "supported").length,
    planned: rows.filter((row) => row.teacss === "planned").length,
    unsupported: rows.filter((row) => row.teacss === "unsupported").length,
    pending: rows.filter((row) => row.teacss === "pending").length,
    groups: w3cPropertyCoverageGroups.length,
  };

  expect(counted).toEqual(w3cPropertyCoverageSummary);
  expect(rows.filter((row) => row.teacss === "supported" && row.syntax.length === 0)).toEqual([]);
  expect(rows.filter((row) => /[\u3400-\u9fff]/.test(row.note))).toEqual([]);
  expect(rows.filter((row) => /undefined|concrete the|CSS property coverage property/.test(row.note))).toEqual([]);
  expect(rows.filter((row) => row.note.length < 180)).toEqual([]);
  expect(rows.filter((row) => !row.note.includes(`\`${row.property}\``))).toEqual([]);
  expect(rows.filter((row) => row.teacss === "supported" && row.syntax.length > 0 && !row.note.includes(`\`${row.syntax[0]}\``))).toEqual([]);
  expect(rows.find((row) => row.property === "padding")).toMatchObject({ module: "css-box-4", syntax: ["p:"] });
});
