import { describe, expect, it } from "bun:test";
import { type ConditionResolver, createConditionVariant, createGenerator } from "../src";

/**
 * Confirm TeaCSS shortcut behavior: a shortcut compiles to a
 * same-named class (merged styles), not inlined atomic utilities. Uses small
 * inline rules so the assertions don't depend on the preset's evolving ruleset.
 */
async function gen(config: Parameters<typeof createGenerator>[0]) {
  return createGenerator(config);
}

describe("shortcut generation", () => {
  it("static shortcut compiles to a same-named class with merged styles", async () => {
    const g = await gen({
      rules: [
        ["text:red", { color: "red" }],
        [/^bg:(.+)$/, ([, c]) => ({ "background-color": c })],
      ],
      shortcuts: { btn: "text:red bg:blue" },
    });
    const css = (await g.generate("btn", { preflights: false, minify: true })).getLayer("shortcuts");
    expect(css).toBe(".btn{color:red;background-color:blue;}");
  });

  it("dynamic shortcut ([RegExp, fn]) expands via the match", async () => {
    const g = await gen({
      rules: [[/^bg:(.+)$/, ([, c]) => ({ "background-color": c })]],
      shortcuts: [[/^box-(.+)$/, ([, c]) => `bg:${c}`]],
    });
    const css = (await g.generate("box-teal", { preflights: false, minify: true })).getLayer("shortcuts");
    expect(css).toBe(".box-teal{background-color:teal;}");
  });

  it("a shortcut can reference another shortcut (recursive expansion)", async () => {
    const g = await gen({
      rules: [
        ["text:red", { color: "red" }],
        [/^bg:(.+)$/, ([, c]) => ({ "background-color": c })],
      ],
      shortcuts: { paintRed: "text:red", boxed: "paintRed bg:gray" },
    });
    const css = (await g.generate("boxed", { preflights: false, minify: true })).getLayer("shortcuts");
    expect(css).toBe(".boxed{color:red;background-color:gray;}");
  });

  it("keeps bracket-literal whitespace inside a shortcut utility", async () => {
    const g = await gen({
      rules: [[/^content:\[(.+)\]$/, ([, value]) => ({ content: value })]],
      shortcuts: { quote: 'content:["hello world"]' },
    });

    const css = (await g.generate("quote", { preflights: false, minify: true })).getLayer("shortcuts");

    expect(css).toEqual('.quote{content:"hello world";}');
  });

  it("a utility with a condition inside a shortcut generates an extra rule", async () => {
    // The condition rides the utility, producing a conditioned selector for the shortcut class.
    const g = await gen({
      rules: [["text:red", { color: "red" }]],
      variants: [
        {
          name: "hover",
          match: (m) => (m.endsWith("@hover") ? { matcher: m.slice(0, -"@hover".length), selector: (s) => `${s}:hover` } : undefined),
        },
      ],
      shortcuts: { btn: "text:red text:red@hover" },
    });
    const css = (await g.generate("btn", { preflights: false, minify: true })).getLayer("shortcuts");
    // The base `.btn` and the conditioned `.btn:hover` both get the style; identical
    // bodies are merged into one rule with two selectors.
    expect(css).toContain(".btn");
    expect(css).toContain(".btn:hover");
    expect(css).toContain("color:red");
  });

  const conditionResolvers: ConditionResolver[] = [
    (condition) => (condition.kind === "named" && condition.value === "hover" ? { suffix: ":hover" } : undefined),
    (condition) => (condition.kind === "named" && condition.value === "group-hover" ? { prefix: ".group:hover " } : undefined),
    (condition) => (condition.kind === "named" && condition.value === "in-focus" ? { prefix: ":where(:focus) " } : undefined),
    (condition) => (condition.kind === "named" && condition.value === "md" ? { parent: "@media (min-width: 60rem)" } : undefined),
    (condition) => (condition.kind === "named" && condition.value === "supports-grid" ? { parent: "@supports (display:grid)" } : undefined),
  ];

  it("composes an outer subject condition before an inner target condition", async () => {
    const g = await gen({
      rules: [["hide", { visibility: "hidden" }]],
      variants: [createConditionVariant(conditionResolvers)],
      shortcuts: { stack: "hide@>*" },
    });

    const css = (await g.generate("stack@hover", { preflights: false, minify: true })).getLayer("shortcuts");

    expect(css).toEqual(".stack\\@hover:hover > *{visibility:hidden;}");
  });

  it("composes condition roles across separate condition variant vocabularies", async () => {
    const g = await gen({
      rules: [["hide", { visibility: "hidden" }]],
      variants: [createConditionVariant([]), createConditionVariant(conditionResolvers)],
      shortcuts: { stack: "hide@>*" },
    });

    const css = (await g.generate("stack@hover", { preflights: false, minify: true })).getLayer("shortcuts");

    expect(css).toEqual(".stack\\@hover:hover > *{visibility:hidden;}");
  });

  it("composes outer and inner target conditions from the shortcut outward", async () => {
    const g = await gen({
      rules: [["hide", { visibility: "hidden" }]],
      variants: [createConditionVariant(conditionResolvers)],
      shortcuts: { stack: "hide@>span" },
    });

    const css = (await g.generate("stack@>button", { preflights: false, minify: true })).getLayer("shortcuts");

    expect(css).toEqual(".stack\\@\\>button > button > span{visibility:hidden;}");
  });

  it("composes recursive inline shortcut conditions from the shortcut outward", async () => {
    const g = await gen({
      variants: [createConditionVariant(conditionResolvers)],
      shortcuts: [
        ["leaf", [{ visibility: "hidden" }]],
        ["middle", "leaf@>span"],
        ["outer", "middle@>button"],
      ],
    });

    const css = (await g.generate("outer@hover", { preflights: false, minify: true })).getLayer("shortcuts");

    expect(css).toEqual(".outer\\@hover:hover > button > span{visibility:hidden;}");
  });

  it("keeps an outer relation outside an inner relation", async () => {
    const g = await gen({
      rules: [["hide", { visibility: "hidden" }]],
      variants: [createConditionVariant(conditionResolvers)],
      shortcuts: { stack: "hide@in-focus" },
    });

    const css = (await g.generate("stack@group-hover", { preflights: false, minify: true })).getLayer("shortcuts");

    expect(css).toEqual(".group:hover :where(:focus) .stack\\@group-hover{visibility:hidden;}");
  });

  it("keeps an outer at-rule outside an inner at-rule", async () => {
    const g = await gen({
      rules: [["hide", { visibility: "hidden" }]],
      variants: [createConditionVariant(conditionResolvers)],
      shortcuts: { stack: "hide@supports-grid" },
    });

    const css = (await g.generate("stack@md", { preflights: false, minify: true })).getLayer("shortcuts");

    expect(css).toEqual("@media (min-width: 60rem){@supports (display:grid){.stack\\@md{visibility:hidden;}}}");
  });

  it("shortcuts land in the shortcuts layer, not utilities", async () => {
    const g = await gen({
      rules: [["text:red", { color: "red" }]],
      shortcuts: { btn: "text:red" },
    });
    const res = await g.generate("btn", { preflights: false, minify: true });
    expect(res.getLayer("shortcuts")).toContain(".btn");
    expect(res.getLayer("utilities")).not.toContain(".btn");
  });
});
