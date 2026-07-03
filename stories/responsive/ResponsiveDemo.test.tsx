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
  expect(html).toContain("flex flex-column flex-row@md");
  expect(html).toContain("@min-[600px]");
  expect(html).toContain("do not add teacss.config.*");
  expect(html).not.toContain("defineConfig");
});

test("responsive demo uses background-color style two-column example rows", () => {
  const html = renderToStaticMarkup(<ResponsiveDemo />);
  const exampleTitles = Array.from(html.matchAll(/<h4[^>]*>([^<]+)<\/h4>/g), ([, title]) => title);

  expect(html.match(/data-responsive-example-row=""/g)?.length).toBe(8);
  expect(html).toContain('data-responsive-example-list=""');
  expect(html).toContain("grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr)");
  expect(exampleTitles).toEqual(["Viewport breakpoints", "Mobile-first overrides", "@sm is not small screens", "Responsive layout", "Responsive ranges", "Arbitrary breakpoints", "CSS entry configuration", "Container conditions"]);
  expect(html).not.toContain(">Breakpoints</h3>");
  expect(html).not.toContain(">Mobile-first</h3>");
});
