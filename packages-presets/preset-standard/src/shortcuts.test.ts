import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";

/**
 * #18 Shortcuts — confirm TeaCSS shortcut behavior: a shortcut compiles to a
 * same-named class (merged styles), not inlined atomic utilities. Uses small
 * inline rules so the assertions don't depend on the preset's evolving ruleset.
 */
async function gen(config: Parameters<typeof createGenerator>[0]) {
  return createGenerator(config);
}

describe("shortcuts (#18)", () => {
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

  it("a utility with a condition inside a shortcut generates an extra rule (#18 + @ axis)", async () => {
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
