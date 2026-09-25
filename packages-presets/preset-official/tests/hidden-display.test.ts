import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { splitTopLevelCommas } from "@teacss/rule-helpers/css-syntax";
import { generate, parse, walk } from "css-tree";
import { presetOfficial, shortcuts } from "../src";
import { elementDisplay } from "../src/display";

const presets = () => [presetStandard() as unknown as Preset<Theme>, presetOfficial()];

function displayRules(css: string) {
  const rules: string[] = [];
  walk(parse(css), {
    visit: "Rule",
    enter(rule) {
      rule.block.children.forEach((node) => {
        if (node.type === "Declaration" && node.property === "display") rules.push(...splitTopLevelCommas(generate(rule.prelude)).map((selector) => `${selector}{display:${generate(node.value)}}`));
      });
    },
  });
  return rules;
}

describe("Official native hidden display", () => {
  it("guards the actual element after outer target conditions", async () => {
    const generator = await createGenerator<Theme>({ presets: presets() });
    expect(displayRules((await generator.generate("hstack hstack@>span", { preflights: false })).css)).toEqual([":is(.hstack):where(:not([hidden])){display:flex}", ":is(.hstack\\@\\>span>span):where(:not([hidden])){display:flex}"]);
  });

  it("does not force hidden until-found to display none", async () => {
    const generator = await createGenerator<Theme>({ presets: presets() });
    const rules = displayRules((await generator.generate("btn avatar-group--ring", { preflights: false })).css);
    expect(rules.some((rule) => rule.includes("[hidden]") && rule.endsWith("{display:none}"))).toBe(false);
    expect(rules).toContain(":is(.btn):where(:not([hidden])){display:inline-flex}");
  });

  it("guards authored child targets and preserves outer pseudo-elements", async () => {
    const generator = await createGenerator<Theme>({
      presets: presets(),
      shortcuts: { children: [elementDisplay("flex", "@>button")], nested: "children" },
    });
    expect(displayRules((await generator.generate("nested", { preflights: false })).css)).toEqual([":is(.nested>button):where(:not([hidden])){display:flex}"]);
    expect(displayRules((await generator.generate("hstack@::before", { preflights: false })).css)).toEqual([".hstack\\@\\:\\:before::before{display:flex}"]);
  });

  it("retains Standard display ordering and explicit application utilities", async () => {
    const generator = await createGenerator<Theme>({
      presets: presets(),
      shortcuts: { first: ["hstack", "d:none"], last: ["d:none", "hstack"] },
    });
    for (const name of ["first", "last"]) {
      expect(displayRules((await generator.generate(name, { preflights: false })).css)).toEqual([`:is(.${name}):where(:not([hidden])){display:flex}`, `.${name}{display:none}`]);
    }
    expect(displayRules((await generator.generate("hstack d:block", { preflights: false })).css)).toEqual([":is(.hstack):where(:not([hidden])){display:flex}", ".d\\:block{display:block}"]);
  });

  it("keeps each extension selector branch separate, including prefix and escaped spaces", async () => {
    const branches = [".plain/*tail*/", '#strong:is(.a,.b)[title="a,b"]', String.raw`.escaped\ `, String.raw`.hex\20 `];
    const generator = await createGenerator<Theme>({
      presets: presets(),
      variants: [
        (matcher) =>
          matcher.startsWith("list-")
            ? {
                matcher: matcher.slice(5),
                handle(input, next) {
                  return next({ ...input, prefix: `${branches[0]},`, selector: branches.slice(1).join(",") });
                },
              }
            : undefined,
      ],
    });
    const { css } = await generator.generate("list-hstack", { preflights: false });
    expect(css).toContain(branches.map((branch) => `:is( ${branch} ):where(:not([hidden]))`).join(","));
  });

  it("keeps responsive, language, mode and relationship conditions around the real target", async () => {
    const generator = await createGenerator<Theme>({ presets: presets() });
    const { css, matched } = await generator.generate("hstack@md@lang-zh-CN@dark@group-hover@>span", { preflights: false });
    expect(matched.size).toBe(1);
    expect(css).toContain("@media");
    expect(css).toContain('data-css-mode="dark"');
    expect(css).toContain('lang="zh-cn" i');
    expect(css).toContain("[data-css-group]:hover");
    expect(displayRules(css)[0]).toMatch(/>span\):where\(:not\(\[hidden\]\)\)\{display:flex\}$/);
  });

  it("retains scope placeholders and configured preset prefixes", async () => {
    const official = presetOfficial();
    const generator = await createGenerator<Theme>({
      presets: [presetStandard() as unknown as Preset<Theme>, { ...official, prefix: "tea-" }],
      variants: [(matcher) => (matcher.startsWith("scope-") ? { matcher: matcher.slice(6), selector: (selector) => `$$ ${selector}` } : undefined)],
    });
    const { css } = await generator.generate("scope-tea-hstack@>span", { preflights: false, scope: ".app" });
    expect(css).toContain(":is( .app .scope-tea-hstack\\@\\>span > span ):where(:not([hidden]))");
    expect(css).not.toContain("$$");
  });

  it("scopes relationships inside the display wrapper so outside owners cannot match", async () => {
    const generator = await createGenerator<Theme>({ presets: presets() });
    const { css } = await generator.generate("hstack@group-hover", { preflights: false, scope: "#app" });
    expect(css).toContain(":is( #app [data-css-group]:hover .hstack\\@group-hover ):where(:not([hidden]))");
    expect(css).not.toContain("#app :is(");
  });

  it("guards every registered element display while leaving existing pseudo-element display unchanged", async () => {
    const generator = await createGenerator<Theme>({ presets: presets() });
    const names = shortcuts.map(([name]) => name).filter((name): name is string => typeof name === "string");
    const { css } = await generator.generate(names, { preflights: false });
    let count = 0;
    walk(parse(css), {
      visit: "Rule",
      enter(rule) {
        if (!rule.block.children.some((node) => node.type === "Declaration" && node.property === "display")) return;
        if (rule.prelude.type !== "SelectorList") throw new Error("Expected a selector list");
        rule.prelude.children.forEach((selector) => {
          let pseudo = false;
          walk(selector, {
            visit: "PseudoElementSelector",
            enter() {
              pseudo = true;
            },
          });
          const text = generate(selector);
          if (pseudo) expect(text).not.toContain(":where(:not([hidden]))");
          else {
            expect(text).toEndWith(":where(:not([hidden]))");
            count++;
          }
        });
      },
    });
    expect(count).toBeGreaterThan(150);
  });
});
