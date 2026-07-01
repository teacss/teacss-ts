import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Editors } from "./Editors";
import { Using } from "./Using";

test("installation guide teaches app-level TeaCSS setup", () => {
  const html = renderToStaticMarkup(<Using />);

  expect(html).toContain(`<span class="syntax-command">npm</span> <span class="syntax-subcommand">install</span> <span class="syntax-package">teacss</span>`);
  expect(html).toContain(`<span class="syntax-command">bun</span> <span class="syntax-subcommand">add</span> <span class="syntax-package">teacss</span>`);
  expect(html).not.toContain("p" + "npm");
  expect(html).not.toContain(`class="guide-tabs"`);
  expect(html).not.toContain(`class="guide-tab"`);
  expect(html).toContain("syntax-command");
  expect(html).toContain("syntax-subcommand");
  expect(html).toContain("syntax-comment");
  expect(html).toContain("syntax-package");
  expect(html).toContain(`<span class="syntax-flag">-d</span> <span class="syntax-package">@teacss/cli</span>`);
  expect(html).toContain(`<span class="syntax-at-rule">@preset</span>`);
  expect(html).toContain(`<span class="syntax-key">&quot;teacss&quot;</span>`);
  expect(html).toContain(`<span class="syntax-keyword">import</span>`);
  expect(html).toContain(`<span class="syntax-tag">&lt;button</span>`);
  expect(html).toContain(`<span class="syntax-at-rule">@source</span>`);
  expect(html).toContain(`<span class="syntax-at-rule">@teacss</span>`);
  expect(html).toContain(`<span class="syntax-key">&quot;teacss&quot;</span>`);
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
