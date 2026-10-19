import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import MagicString from "magic-string";
import { transformDirectives } from "../../../packages-integrations/directives/src/transform";
import { presetStandard } from "../src";
import { createTester } from "./tester";
import { assertMatched, assertRule } from "./testers";

const layered = ':is(:root:where(html[data-css-surface="layered"]),:where(html[data-css-surface="layered"]) *)';
const hairline = ':is(:root:where(html:not([data-css-surface="layered"])),:where(html:not([data-css-surface="layered"])) *)';
const dark = ':is(:root:where(html[data-css-appearance="dark"]),:where(html[data-css-appearance="dark"]) *)';

describe("root surface conditions", () => {
  assertRule("opacity:20@surface-layered", `.opacity\\:20\\@surface-layered${layered}{opacity:20%;}`);
  assertRule("opacity:80@surface-hairline", `.opacity\\:80\\@surface-hairline${hairline}{opacity:80%;}`);
  assertRule("opacity:20@surface-layered@surface-layered", `.opacity\\:20\\@surface-layered\\@surface-layered${layered}{opacity:20%;}`);
  assertRule("opacity:20@surface-hairline@surface-layered", ".opacity\\:20\\@surface-hairline\\@surface-layered:not(*){opacity:20%;}");
  assertRule("opacity:20@dark@surface-layered", `.opacity\\:20\\@dark\\@surface-layered${dark}${layered}{opacity:20%;}`);
  assertRule("opacity:20@surface-layered@dark", `.opacity\\:20\\@surface-layered\\@dark${layered}${dark}{opacity:20%;}`);
  assertRule("opacity:20@surface-layered@[:where(&)]@::before", `:where(.opacity\\:20\\@surface-layered\\@\\[\\:where\\(\\&\\)\\]\\@\\:\\:before)${layered}::before{opacity:20%;}`);
  assertMatched("opacity:20@!surface-layered opacity:20@!surface-hairline opacity:20@surface-unknown", []);

  test("nested shortcuts deduplicate each root axis and reject only same-axis conflicts", async () => {
    const tester = await createTester(
      {
        presets: [presetStandard({ preflight: false })],
        shortcuts: {
          base: "opacity:20@surface-layered@dark",
          nested: "base@surface-layered",
          opposite: "base@surface-hairline",
          oppositeAppearance: "base@light",
        },
      },
      { generate: { minify: true } },
    );
    await tester.assertShortcut("nested@dark@surface-layered", `.nested\\@dark\\@surface-layered${dark}${layered}{opacity:20%;}`);
    await tester.assertShortcut("opposite", `.opposite:not(*)${dark}{opacity:20%;}`);
    await tester.assertShortcut("oppositeAppearance", `.oppositeAppearance${layered}:not(*){opacity:20%;}`);
    await tester.assertShortcut("nested@surface-hairline", "");
    await tester.assertShortcut("nested@light", "");
  });

  test("apply retains both axes, deduplicates repetitions, and rejects contradictory shortcuts", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      shortcuts: { base: "opacity:20@surface-layered@dark", nested: "base@surface-layered" },
    });
    const code = new MagicString(".direct{@apply opacity:20@dark@surface-layered@surface-layered;}.nested{@apply nested@dark;}");
    await transformDirectives(code, generator, {}, "surface.css");
    expect(code.toString()).toContain(`.direct${dark}${layered}{opacity:20%;}`);
    expect(code.toString()).toContain(`.nested${dark}${layered}{opacity:20%;}`);
    expect(code.toString()).not.toContain("@apply");
    for (const token of ["nested@surface-hairline", "nested@light"]) {
      await expect(transformDirectives(new MagicString(`.conflict{@apply ${token};}`), generator, {}, "surface.css")).rejects.toThrow(`no rule matched "${token}"`);
    }
  });
});
