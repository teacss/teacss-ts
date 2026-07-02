import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { colors } from "../../packages-presets/preset-standard/src/themes/colors";
import { ColorsPalette } from "./ColorsPalette";

const steps = ["100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"] as const;
const families = Object.keys(colors);

test("palette page renders usage bands above the swatch matrix", () => {
  const html = renderToStaticMarkup(<ColorsPalette />);

  for (const label of ["Backgrounds", "Interactive", "Borders", "Solid", "Text"]) {
    expect(html).toContain(label);
  }

  expect(html).toContain(`>${families.length}</span>`);
  expect(html).toContain(">families</span>");
  expect(html).toContain(`>${steps.length}</span>`);
  expect(html).toContain(">steps each</span>");
  expect(html).toContain(`>${families.length * steps.length}</span>`);
  expect(html).toContain(">swatches</span>");
  expect(html.indexOf("Backgrounds")).toBeLessThan(html.indexOf("bg-color:gray-100"));
  expect(html).not.toContain("bg-color:&lt;family&gt;-&lt;step&gt;");
  expect(html).not.toContain("max-width:1120px");
});

test("palette page renders every family and step as a copyable token", () => {
  const html = renderToStaticMarkup(<ColorsPalette />);

  for (const family of families) {
    for (const step of steps) {
      expect(html).toContain(`data-token="bg-color:${family}-${step}"`);
    }
  }
});
