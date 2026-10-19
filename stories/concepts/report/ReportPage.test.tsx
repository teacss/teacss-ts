import { expect, test } from "bun:test";
import { renderDemo } from "@teacss/storybooks/testing";
import { assets, categories, totalArea } from "../data/portfolio";
import { ReportPage } from "./ReportPage";

test("report shares the assets and meaning order while keeping tables outside article", () => {
  const html = renderDemo(ReportPage);
  expect(html.match(/data-report-kpi=/g) ?? []).toHaveLength(3);
  expect(html).toContain(totalArea.toLocaleString("en-US"));
  for (const asset of assets) expect(html).toContain(asset.asset);
  for (const category of categories) expect(html).toContain(`data-meaning="${category.id}-900"`);
  expect(html).toContain('aria-label="Asset details" tabindex="0"');
  expect(html).toContain('data-report-chart=""');
  expect(html).toContain('data-report-scale=""');
  expect(html.indexOf("</header>")).toBeLessThan(html.indexOf("<table"));
  expect(html).toContain("−1.2 pp");
  expect(html).not.toMatch(/data-css-appearance|bg-color:primary|compact|shadow:|surface-|<button|<input|<select/);
  const chart = html.slice(html.indexOf("data-report-chart="), html.indexOf("data-report-scale="));
  const positions = categories.map((category) => chart.indexOf(category.label));
  expect(positions.every((position, index) => position >= 0 && (index === 0 || position > positions[index - 1]))).toBe(true);
});
