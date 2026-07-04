import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { W3cProperties } from "./W3cProperties";
import { type W3cPropertyCoverageRow, w3cPropertyCoverageGroups, w3cPropertyCoverageSummary } from "./w3cPropertyCoverage.generated";

const rows: ReadonlyArray<W3cPropertyCoverageRow & { readonly module: string }> = w3cPropertyCoverageGroups.flatMap((group) => group.rows.map((row) => ({ ...row, module: group.module })));

test("W3C properties page renders the coverage matrix from the knowledge snapshot", () => {
  const html = renderToStaticMarkup(<W3cProperties />);

  expect(html).toContain("Coverage");
  expect(html).toContain("concept / coverage");
  expect(html).toContain(`>${w3cPropertyCoverageSummary.total}</span>`);
  expect(html).toContain(`>${w3cPropertyCoverageSummary.supported}</span>`);
  expect(html).toContain(`>${w3cPropertyCoverageSummary.unsupported}</span>`);
  expect(html).toContain("css-box-4");
  expect(html).toContain("css-backgrounds-4");
  expect(html).toContain(`data-w3c-property="padding"`);
  expect(html).toContain(">p:</code>");
  expect(html).toContain(`data-w3c-property="background-color"`);
  expect(html).toContain(">bg-color:</code>");
  expect(html).toContain(`data-w3c-property="list-style"`);
  expect(html).toContain("Not provided");
  expect(html).toContain(`aria-describedby="coverage-note-supported-padding"`);
  expect(html).toContain(`aria-describedby="coverage-note-unsupported-list-style"`);
  expect(html).toContain(`class="w3c-hovercard"`);
  expect(html).not.toContain(">Decision note</th>");
  expect(html).not.toContain("bg-color:; 建议保留");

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
  expect(rows.find((row) => row.property === "padding")).toMatchObject({ module: "css-box-4", syntax: ["p:"] });
});
