import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import MagicString from "magic-string";
import { transformDirectives } from "../../../packages-integrations/directives/src/transform";
import { presetStandard } from "../src";
import { createTester } from "./tester";
import { assertMatched, assertRule } from "./testers";

const dark = ':is(:root:where(html[data-css-appearance="dark"]),:where(html[data-css-appearance="dark"]) *)';

describe("root mode conditions", () => {
  assertRule("opacity:20@dark@dark", `.opacity\\:20\\@dark\\@dark${dark}{opacity:20%;}`);
  assertRule("opacity:20@dark@light", ".opacity\\:20\\@dark\\@light:not(*){opacity:20%;}");
  assertRule("opacity:20@dark@[:where(&)]@::before", `:where(.opacity\\:20\\@dark\\@\\[\\:where\\(\\&\\)\\]\\@\\:\\:before)${dark}::before{opacity:20%;}`);
  // The surface style switch is gone; its two names are unknown conditions.
  assertMatched("opacity:20@surface-layered opacity:20@surface-hairline", []);

  test("nested shortcuts deduplicate the mode and reject the opposite one", async () => {
    const tester = await createTester(
      {
        presets: [presetStandard({ preflight: false })],
        shortcuts: { base: "opacity:20@dark", nested: "base@dark", opposite: "base@light" },
      },
      { generate: { minify: true } },
    );
    await tester.assertShortcut("nested@dark", `.nested\\@dark${dark}{opacity:20%;}`);
    await tester.assertShortcut("opposite", `.opposite:not(*){opacity:20%;}`);
    await tester.assertShortcut("nested@light", "");
  });

  test("apply deduplicates repetitions and rejects contradictory shortcuts", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      shortcuts: { base: "opacity:20@dark", nested: "base@dark" },
    });
    const code = new MagicString(".direct{@apply opacity:20@dark@dark;}.nested{@apply nested@dark;}");
    await transformDirectives(code, generator, {}, "mode.css");
    expect(code.toString()).toContain(`.direct${dark}{opacity:20%;}`);
    expect(code.toString()).toContain(`.nested${dark}{opacity:20%;}`);
    expect(code.toString()).not.toContain("@apply");
    await expect(transformDirectives(new MagicString(".conflict{@apply nested@light;}"), generator, {}, "mode.css")).rejects.toThrow('no rule matched "nested@light"');
  });
});
