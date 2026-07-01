import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Editors } from "./Editors";
import { MigrationGuide } from "./Migration";
import { Using } from "./Using";

test("installation guide teaches app-level TeaCSS setup", () => {
  const html = renderToStaticMarkup(<Using />);

  expect(html).toContain("npm install teacss");
  expect(html).toContain("bun add teacss");
  expect(html).toContain("bun add -d @teacss/cli");
  expect(html).toContain("@preset &quot;@teacss/preset-standard&quot;");
  expect(html).toContain("@source &quot;./src/**/*.{ts,tsx}&quot;");
  expect(html).toContain("@teacss;");
  expect(html).toContain("&quot;teacss&quot;:");
  expect(html).toContain("pluginTeacss");
  expect(html).toContain("virtual:teacss.css");
  expect(html).toContain("p:4 bg-color:red-500 text-color:white");
  expect(html).not.toContain("npm i -D teacss");
  expect(html).not.toContain("npx teacss");
});

test("editor guide is user-facing and covers real settings", () => {
  const html = renderToStaticMarkup(<Editors />);

  expect(html).toContain("teacss.syntaxHighlight");
  expect(html).toContain("teacss.colorPreview");
  expect(html).toContain("teacss.autocomplete.matchType");
  expect(html).toContain("teacss.remToPxPreview");
  expect(html).toContain("teacss.root");
  expect(html).toContain("p:4");
  expect(html).toContain("not <code>p-4</code>");
  expect(html).not.toContain("extensionDevelopmentPath");
  expect(html).not.toContain("bun run --filter @teacss/vscode build");
});

test("migration guide explains common syntax translations", () => {
  const html = renderToStaticMarkup(<MigrationGuide />);

  expect(html).toContain("<code>p-4</code>");
  expect(html).toContain("<code>p:4</code>");
  expect(html).toContain("<code>-mt-2</code>");
  expect(html).toContain("<code>mt:-2</code>");
  expect(html).toContain("<code>hover:bg-red-600</code>");
  expect(html).toContain("<code>bg-color:red-600@hover</code>");
  expect(html).toContain("<code>w-[17rem]</code>");
  expect(html).toContain("<code>w:[17rem]</code>");
  expect(html).toContain("cn");
  expect(html).toContain("@apply");
});
