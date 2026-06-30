import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { PaddingDemo } from "./SpacingDemo";

test("padding scale preview applies every p:* spacing value visibly", () => {
  const html = renderToStaticMarkup(<PaddingDemo />);

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`class="p:${value}"`);
    expect(html).toContain(`padding:var(--spacing-${value})`);
  }
  expect(html).toContain("box-sizing:content-box");
});
