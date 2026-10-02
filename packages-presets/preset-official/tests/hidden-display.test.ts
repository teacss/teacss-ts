import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial } from "../src";

const generatorPromise = createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

function displayRules(css: string) {
  const rules: string[] = [];
  walk(parse(css), {
    visit: "Rule",
    enter(rule) {
      rule.block.children.forEach((node) => {
        if (node.type === "Declaration" && node.property === "display") rules.push(`${generate(rule.prelude)}{display:${generate(node.value)}${node.important ? "!important" : ""}}`);
      });
    },
  });
  return rules;
}

describe("Official display and Standard hidden reset", () => {
  for (const preflight of [true, "on-demand", false] as const) {
    it(`keeps overlay content's hiding dependency in Standard (${preflight})`, async () => {
      const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight }) as unknown as Preset<Theme>, presetOfficial()] });
      const rules = displayRules((await generator.generate("overlay-content")).css);
      expect(rules).toContain(".overlay-content{display:flex}");
      expect(rules.some((rule) => rule.includes("[hidden]") && rule.endsWith("display:none!important}"))).toBe(preflight !== false);
      expect(rules.filter((rule) => rule.startsWith(".overlay-content"))).toHaveLength(1);
    });
  }

  it("uses ordinary display rules for roots, child targets and pseudo-elements", async () => {
    const generator = await generatorPromise;
    for (const [input, selector] of [
      ["stack-row", ".stack-row"],
      ["stack-row@>span", ".stack-row\\@\\>span>span"],
      ["stack-row@::before", ".stack-row\\@\\:\\:before::before"],
    ]) {
      expect(displayRules((await generator.generate(input, { preflights: false })).css)).toEqual([`${selector}{display:flex}`]);
    }
  });

  it("includes the shared important hidden reset when preflights are enabled", async () => {
    const generator = await generatorPromise;
    const rules = displayRules((await generator.generate("stack-row d:block")).css);
    expect(rules).toContain(':where([hidden]:not([hidden="until-found"i])){display:none!important}');
    expect(rules).toContain(':where([hidden="until-found"i]){display:revert!important}');
    expect(rules).toContain(".stack-row{display:flex}");
    expect(rules).toContain(".d\\:block{display:block}");
  });

  it("leaves hidden protection to the application when preflights are disabled", async () => {
    const generator = await generatorPromise;
    const { css } = await generator.generate("stack-row btn avatar-group--ring dropdown-panel--floating", { preflights: false });
    expect(displayRules(css).every((rule) => !rule.includes("[hidden]"))).toBe(true);
    expect(displayRules(css)).toContain(".stack-row{display:flex}");
    expect(displayRules(css)).toContain(".btn{display:inline-flex}");
  });

  it("retains conditions and scope on the ordinary display selector", async () => {
    const generator = await generatorPromise;
    const { css, matched } = await generator.generate("stack-row@md@lang-zh-CN@dark@group-hover@>span", { preflights: false, scope: "#app" });
    expect(matched.size).toBe(1);
    expect(css).toContain("@media");
    expect(css).toContain('data-css-appearance="dark"');
    expect(css).toContain('lang="zh-cn" i');
    expect(css).toContain("#app [data-css-group]:hover");
    expect(displayRules(css)[0]).toEndWith(">span{display:flex}");
  });
});
