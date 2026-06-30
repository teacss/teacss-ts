import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SquareDemo, WidthDemo } from "./SizingDemo";

test("width preview renders every w:1x through w:9x spacing value", () => {
  const html = renderToStaticMarkup(<WidthDemo />);

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`class="w:${value}"`);
    expect(html).toContain(`width:var(--spacing-${value})`);
  }

  expect(html).toContain(`class="w:1/2"`);
  expect(html).toContain("width:50%");
  expect(html).toContain(`class="w:full"`);
  expect(html).toContain("width:100%");
});

test("square preview renders every square:1x through square:9x spacing value", () => {
  const html = renderToStaticMarkup(<SquareDemo />);

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`class="square:${value}"`);
    expect(html).toContain(`width:var(--spacing-${value})`);
    expect(html).toContain(`height:var(--spacing-${value})`);
  }
});
