import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ResponsiveDemo } from "./ResponsiveDemo";

test("responsive docs teach current CSS-entry configuration", () => {
  const html = renderToStaticMarkup(<ResponsiveDemo />);

  expect(html).toContain(`<span class="syntax-at-rule">@preset</span>`);
  expect(html).toContain(`<span class="syntax-at-rule">@source</span>`);
  expect(html).toContain(`<span class="syntax-at-rule">@teacss</span>`);
  expect(html).toContain("syntax-at-rule");
  expect(html).toContain("syntax-string");
  expect(html).toContain("Resize across @md (1024px)");
  expect(html).toContain("@min-[600px]");
  expect(html).toContain("do not add teacss.config.*");
  expect(html).not.toContain("defineConfig");
});
