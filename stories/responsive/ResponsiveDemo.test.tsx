import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ResponsiveDemo } from "./ResponsiveDemo";

test("responsive docs teach current CSS-entry configuration", () => {
  const html = renderToStaticMarkup(<ResponsiveDemo />);

  expect(html).toContain("@preset &quot;@teacss/preset-standard&quot;");
  expect(html).toContain("@source &quot;./src/**/*.{ts,tsx}&quot;");
  expect(html).toContain("@teacss;");
  expect(html).toContain("Resize across @md (1024px)");
  expect(html).toContain("@min-[600px]");
  expect(html).toContain("do not add teacss.config.*");
  expect(html).not.toContain("defineConfig");
});
