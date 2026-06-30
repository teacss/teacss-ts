import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { PaddingDemo, SpaceDemo } from "./SpacingDemo";

function expectAxisPaddingDemo(html: string, prefix: "px" | "py", property: "padding-inline" | "padding-block") {
  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`aria-label="${prefix}:${value}"`);
    expect(html).toContain(`class="${prefix}:${value}"`);
    expect(html).toContain(`${property}:var(--spacing-${value})`);
  }

  for (const value of ["0.5", "1/2", "10px", "10dvw", "[--my-var]", "[2px_4px]", "$value", "$x|2px"]) {
    expect(html).toContain(`aria-label="${prefix}:${value}"`);
  }

  expect(html).toContain(`${property}: var(--x, 2px);`);
}

test("padding scale preview applies every p:* spacing value visibly", () => {
  const html = renderToStaticMarkup(<PaddingDemo />);

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`class="p:${value}"`);
    expect(html).toContain(`padding:var(--spacing-${value})`);
  }
  expect(html).toContain("box-sizing:content-box");
});

test("padding-inline demo mirrors the p:* value examples", () => {
  const html = renderToStaticMarkup(<PaddingDemo />);

  expectAxisPaddingDemo(html, "px", "padding-inline");
});

test("padding-block demo mirrors the p:* value examples", () => {
  const html = renderToStaticMarkup(<PaddingDemo />);

  expectAxisPaddingDemo(html, "py", "padding-block");
});

test("space demo groups tokens with the matching axis examples", () => {
  const html = renderToStaticMarkup(<SpaceDemo />);

  expect(html).not.toContain("space-x: / space-y:");
  expect(html).toContain("<code");
  expect(html).toContain("space-y:</code>");
  expect(html).toContain("space-x:</code>");

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`aria-label="space-y:${value}"`);
    expect(html).toContain(`aria-label="space-x:${value}"`);
  }

  expect(html).toContain(`class="space-y:2x"`);
  expect(html).toContain(`class="space-y:6x"`);
  expect(html).toContain(`class="space-x:2x"`);
  expect(html).toContain(`class="space-x:6x"`);
});
