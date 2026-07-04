import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Introduce } from "./Introduce";

test("introduce guide teaches the README mental model", () => {
  const html = renderToStaticMarkup(<Introduce />);
  const text = html.replaceAll(/<[^>]*>/g, "");

  expect(text).toContain("Introduce TeaCSS");
  expect(text).toContain("LLM-friendly atomic CSS toolkit");
  expect(text).toContain("large language models");
  expect(text).toContain("Predictability over brevity");
  expect(text).toContain("Clarity over cleverness");
  expect(text).toContain("One model over exceptions");
  expect(text).toContain("skills add teacss/skills --skill teacss");
  expect(text).toContain("skills update teacss");
  expect(text).toContain("Restart Codex after installing the skill");
  expect(text).toContain("bun add teacss");
  expect(html).toContain(`<span class="syntax-property">bg-color</span><span class="syntax-value">:red-600</span><span class="syntax-condition">@hover</span>`);
  expect(html).toContain(`<span class="syntax-at-rule">@preset</span> <span class="syntax-string">&quot;@teacss/preset-standard&quot;</span>`);
  expect(text).toContain("virtual:teacss.css");
  expect(text).toContain("{p:4;text-color:white;bg-color:red-500}@hover");
});
