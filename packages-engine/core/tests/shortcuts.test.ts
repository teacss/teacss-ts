import { describe, expect, it, spyOn } from "bun:test";
import { type ConditionResolver, createConditionVariant, createGenerator, type ExpansionValue, type RuleContext } from "../src";

/**
 * Confirm TeaCSS shortcut behavior: a shortcut compiles to a
 * same-named class (merged styles), not inlined atomic utilities. Uses small
 * inline rules so the assertions don't depend on the preset's evolving ruleset.
 */
async function gen(config: Parameters<typeof createGenerator>[0]) {
  return createGenerator(config);
}

describe("shortcut generation", () => {
  it("does not expand inherited shortcut members exposed by an earlier result getter", async () => {
    const values = ["own:test", "removed"];
    Object.setPrototypeOf(values, Object.assign([], { 1: "inherited:test" }));
    Object.defineProperty(values, "0", {
      get() {
        Reflect.deleteProperty(values, "1");
        return "own:test";
      },
    });
    const generator = await gen({
      rules: [
        ["own:test", { color: "red" }],
        ["inherited:test", { color: "blue" }],
      ],
      shortcuts: [[/^probe$/, () => values]],
    });

    expect((await generator.generate("probe", { minify: true })).css).toEqual(".probe{color:red;}");
  });

  it("reads each shortcut result slot once before separating tokens and inline declarations", async () => {
    let reads = 0;
    const values: ExpansionValue[] = ["own:test"];
    Object.defineProperty(values, "0", {
      get() {
        return ++reads === 1 ? "own:test" : { color: "blue" };
      },
    });
    const generator = await gen({ rules: [["own:test", { color: "red" }]], shortcuts: [[/^probe$/, () => values]] });

    expect((await generator.generate("probe", { minify: true })).css).toEqual(".probe{color:red;}");
    expect(reads).toEqual(1);
  });

  it("refreshes direct expansion when a completed generation context is reused", async () => {
    let savedContext!: RuleContext;
    const owner = await gen({});
    const prepared = await owner.prepareConfig({
      rules: [["paint:test", { color: "red" }]],
      shortcuts: [
        ["old", "paint:test"],
        [
          /^capture$/,
          (_match, context) => {
            savedContext = context;
            return "paint:test";
          },
        ],
      ],
    });
    const g = prepared.generator;
    expect((await g.generate("capture", { minify: true, preflights: false })).css).toEqual(".capture{color:red;}");

    prepared.config.shortcuts.find(([name]) => name === "old")![0] = "new";

    expect(await g.expandShortcut("old", savedContext)).toEqual(undefined);
    expect((await g.expandShortcut("new", savedContext))?.[0]).toEqual(["paint:test"]);
  });

  it("refreshes direct expansion when a failed generation context is reused", async () => {
    let savedContext!: RuleContext;
    const failure = new Error("shortcut failed");
    const owner = await gen({});
    const prepared = await owner.prepareConfig({
      shortcuts: [
        ["old", "paint"],
        [
          /^capture$/,
          (_match, context) => {
            savedContext = context;
            throw failure;
          },
        ],
      ],
    });
    const g = prepared.generator;
    let rejected: unknown;
    try {
      await g.generate("capture");
    } catch (error) {
      rejected = error;
    }
    expect(rejected).toEqual(failure);

    prepared.config.shortcuts.find(([name]) => name === "old")![0] = "new";

    expect(await g.expandShortcut("old", savedContext)).toEqual(undefined);
    expect((await g.expandShortcut("new", savedContext))?.[0]).toEqual(["paint"]);
  });

  it("refreshes direct utility parsing when a completed generation context is reused", async () => {
    let savedContext!: RuleContext;
    const owner = await gen({});
    const prepared = await owner.prepareConfig({
      rules: [["paint:test", { color: "red" }]],
      shortcuts: [
        [
          /^capture$/,
          (_match, context) => {
            savedContext = context;
            return "paint:test";
          },
        ],
      ],
    });
    const g = prepared.generator;
    expect((await g.generate("capture", { minify: true, preflights: false })).css).toEqual(".capture{color:red;}");

    prepared.config.rules[0][0] = "new-paint:test";

    expect(await g.parseUtil("paint:test", savedContext)).toEqual(undefined);
    expect((await g.parseUtil("new-paint:test", savedContext))?.length).toEqual(1);
  });

  it("uses renamed entries from an external expansion list without a config reload", async () => {
    const g = await createGenerator({}, { engine: "ts" });
    const context = g.makeContext("old", ["old", "old", [], new Set()]);
    const entries: typeof g.config.shortcuts = [["old", "paint"]];
    expect((await g.expandConfiguredExpansions("old", context, 5, entries, "shortcut"))?.[0]).toEqual(["paint"]);

    entries[0][0] = "new";

    expect(await g.expandConfiguredExpansions("old", context, 5, entries, "shortcut")).toEqual(undefined);
    expect((await g.expandConfiguredExpansions("new", context, 5, entries, "shortcut"))?.[0]).toEqual(["paint"]);
    expect(g.config.shortcuts).toEqual([]);
  });

  it("uses edited prefixes from an external expansion list without a config reload", async () => {
    const g = await createGenerator({}, { engine: "ts" });
    const context = g.makeContext("x-combo", ["x-combo", "x-combo", [], new Set()]);
    const prefixes = ["x-"];
    const entries: typeof g.config.shortcuts = [["combo", "paint", { prefix: prefixes }]];
    expect((await g.expandConfiguredExpansions("x-combo", context, 5, entries, "shortcut"))?.[0]).toEqual(["paint"]);

    prefixes[0] = "y-";

    expect(await g.expandConfiguredExpansions("x-combo", context, 5, entries, "shortcut")).toEqual(undefined);
    expect((await g.expandConfiguredExpansions("y-combo", context, 5, entries, "shortcut"))?.[0]).toEqual(["paint"]);
    expect(g.config.shortcuts).toEqual([]);
  });

  it("uses a replacement dynamic matcher from an external expansion list", async () => {
    const g = await createGenerator({}, { engine: "ts" });
    const context = g.makeContext("old", ["old", "old", [], new Set()]);
    const entries: typeof g.config.shortcuts = [["old", "paint"]];
    expect((await g.expandConfiguredExpansions("old", context, 5, entries, "shortcut"))?.[0]).toEqual(["paint"]);

    entries[0][0] = /^next:(.+)$/;
    entries[0][1] = ([, value]: RegExpMatchArray) => `tone:${value}`;

    expect(await g.expandConfiguredExpansions("old", context, 5, entries, "shortcut")).toEqual(undefined);
    expect((await g.expandConfiguredExpansions("next:red", context, 5, entries, "shortcut"))?.[0]).toEqual(["tone:red"]);
  });

  it("refreshes direct expansion after a prepared shortcut is renamed in place", async () => {
    const owner = await createGenerator({}, { engine: "ts" });
    const prepared = await owner.prepareConfig({ shortcuts: [["old", "paint"]] });
    const g = prepared.generator;
    const context = g.makeContext("old", ["old", "old", [], new Set()]);
    expect((await g.expandShortcut("old", context))?.[0]).toEqual(["paint"]);

    prepared.config.shortcuts[0][0] = "new";

    expect(await g.expandShortcut("old", context)).toEqual(undefined);
    expect((await g.expandShortcut("new", context))?.[0]).toEqual(["paint"]);
  });

  it("refreshes direct expansion after a prepared shortcut prefix array is edited", async () => {
    const owner = await gen({});
    const prepared = await owner.prepareConfig({ shortcuts: [["combo", "paint", { prefix: ["x-"] }]] });
    const g = prepared.generator;
    const context = g.makeContext("x-combo", ["x-combo", "x-combo", [], new Set()]);
    expect((await g.expandShortcut("x-combo", context))?.[0]).toEqual(["paint"]);

    (prepared.config.shortcuts[0][2]!.prefix as string[])[0] = "y-";

    expect(await g.expandShortcut("x-combo", context)).toEqual(undefined);
    expect((await g.expandShortcut("y-combo", context))?.[0]).toEqual(["paint"]);
  });

  it("reindexes a prepared shortcut that changes from a static name to a dynamic matcher", async () => {
    const owner = await createGenerator({}, { engine: "ts" });
    const prepared = await owner.prepareConfig({ shortcuts: [["old", "paint"]] });
    const g = prepared.generator;
    const entries = prepared.config.shortcuts;
    const context = g.makeContext("old", ["old", "old", [], new Set()]);
    expect((await g.expandConfiguredExpansions("old", context, 5, entries, "shortcut"))?.[0]).toEqual(["paint"]);

    entries[0][0] = /^next:(.+)$/;
    entries[0][1] = ([, value]: RegExpMatchArray) => `tone:${value}`;

    expect(await g.expandConfiguredExpansions("old", context, 5, entries, "shortcut")).toEqual(undefined);
    expect((await g.expandConfiguredExpansions("next:red", context, 5, entries, "shortcut"))?.[0]).toEqual(["tone:red"]);
  });

  it("ignores shortcut prefixes inherited from Object.prototype", async () => {
    const g = await gen({
      rules: [["paint:test", { color: "red" }]],
      shortcuts: [
        ["static", "paint:test", {}],
        [/^dynamic$/, () => "paint:test", {}],
      ],
    });
    const previous = Object.getOwnPropertyDescriptor(Object.prototype, "prefix");
    Object.defineProperty(Object.prototype, "prefix", { configurable: true, writable: true, value: "injected-" });
    let staticCSS: string;
    let dynamicCSS: string;
    try {
      staticCSS = (await g.generate("static", { preflights: false, minify: true })).css;
      dynamicCSS = (await g.generate("dynamic", { preflights: false, minify: true })).css;
    } finally {
      if (previous) Object.defineProperty(Object.prototype, "prefix", previous);
      else delete (Object.prototype as { prefix?: unknown }).prefix;
    }

    expect(staticCSS).toEqual(".static{color:red;}");
    expect(dynamicCSS).toEqual(".dynamic{color:red;}");
  });

  it("retains explicit metadata prototype prefixes in prepared shortcut entries", async () => {
    class Prefix {
      get prefix() {
        return "x-";
      }
    }
    const g = await gen({});
    const prepared = await g.prepareConfig({ rules: [["paint:test", { color: "red" }]] });
    prepared.config.shortcuts.push(["static", "paint:test", new Prefix()], [/^dynamic$/, () => "paint:test", new Prefix()]);
    g.commitConfig(prepared);

    expect((await g.generate("x-static", { preflights: false, minify: true })).css).toEqual(".x-static{color:red;}");
    expect((await g.generate("x-dynamic", { preflights: false, minify: true })).css).toEqual(".x-dynamic{color:red;}");
  });

  it("keeps nested group conditions consistent in scanned and explicit token input", async () => {
    const g = await gen({
      rules: [
        ["p:4", { padding: "4px" }],
        ["m:2", { margin: "2px" }],
      ],
      variants: [createConditionVariant([])],
    });
    const explicit = await g.generate(new Set(["{{p:4;m:2}}@.active"]), { preflights: false, minify: true });
    const scanned = await g.generate('<div class="{{p:4;m:2}}@.active"></div>', { preflights: false, minify: true });
    expect(explicit.matched).toEqual(new Set(["p:4@.active", "m:2@.active"]));
    expect(scanned.css).toEqual(explicit.css);
    expect(scanned.matched).toEqual(explicit.matched);
  });

  it("retains a preset prefix while expanding grouped shortcut members", async () => {
    const g = await gen({
      variants: [createConditionVariant([])],
      presets: [{ name: "grouped", prefix: "x-", rules: [["p:4", { padding: "4px" }]], shortcuts: { combo: "{p:4}@.active" } }],
    });
    expect((await g.generate("x-combo", { preflights: false, minify: true })).css).toEqual(".x-combo.active{padding:4px;}");
  });

  it("expands suffix groups in static shortcut bodies", async () => {
    const g = await gen({
      rules: [
        ["p:4", { padding: "4px" }],
        ["m:2", { margin: "2px" }],
      ],
      variants: [createConditionVariant([])],
      shortcuts: { combo: "{p:4;m:2}@.active" },
    });
    const result = await g.generate("combo", { preflights: false, minify: true });
    expect(result.getLayer("shortcuts")).toEqual(".combo.active{padding:4px;margin:2px;}");
    expect(result.getLayer("utilities")).toEqual("");
  });

  it("expands groups returned by dynamic shortcuts alongside inline declarations", async () => {
    const g = await gen({
      rules: [
        ["p:4", { padding: "4px" }],
        ["m:2", { margin: "2px" }],
      ],
      shortcuts: [[/^combo:(.+)$/, ([, color]) => ["{p:4;m:2}", { color }]]],
    });
    expect((await g.generate("combo:red", { preflights: false, minify: true })).css).toEqual(".combo\\:red{padding:4px;margin:2px;color:red;}");
  });

  it("expands nested groups and recursive shortcut members", async () => {
    const g = await gen({
      rules: [
        ["p:4", { padding: "4px" }],
        ["m:2", { margin: "2px" }],
        ["d:block", { display: "block" }],
      ],
      variants: [createConditionVariant([])],
      shortcuts: { inner: "{p:4;m:2}", outer: "{{inner;d:block}}@.active" },
    });
    expect((await g.generate("outer", { preflights: false, minify: true })).css).toEqual(".outer.active{padding:4px;margin:2px;display:block;}");
  });

  it("preserves arbitrary-value braces inside grouped shortcut bodies", async () => {
    const g = await gen({
      rules: [
        ['content:["{a;b}"]', { content: '"{a;b}"' }],
        ["p:4", { padding: "4px" }],
      ],
      shortcuts: { quoted: '{content:["{a;b}"];p:4}' },
    });
    expect((await g.generate("quoted", { preflights: false, minify: true })).css).toEqual('.quoted{content:"{a;b}";padding:4px;}');
  });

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

  it("does not expand shortcuts when the depth limit is non-positive", async () => {
    const g = await gen({
      rules: [["base:test", { color: "red" }]],
      shortcuts: { combo: "base:test" },
    });
    const parent = (await g.matchVariants("combo"))[0];
    const context = g.makeContext("combo", parent);

    expect(await g.expandShortcut("combo", context, 0)).toEqual(undefined);
    expect(await g.expandShortcut("combo", context, -1)).toEqual(undefined);
  });

  it("a prefixed shortcut expands prefixed static and dynamic rules", async () => {
    const g = await gen({
      warn: false,
      presets: [
        {
          name: "prefixed",
          prefix: "x-",
          rules: [
            ["base:test", { color: "red" }],
            [/^space:(.+)$/, ([, value]) => ({ padding: value })],
          ],
          shortcuts: { combo: "base:test space:4px" },
        },
      ],
    });

    const result = await g.generate(["x-combo"], { minify: true, preflights: false });

    expect(result.css).toEqual(".x-combo{color:red;padding:4px;}");
    expect(result.getLayer("shortcuts")).toEqual(".x-combo{color:red;padding:4px;}");
    expect(result.getLayer("utilities")).toEqual("");
  });

  it("a prefixed shortcut can recursively expand a sibling shortcut", async () => {
    const g = await gen({
      warn: false,
      presets: [
        {
          name: "prefixed",
          prefix: "x-",
          rules: [["base:test", { color: "red" }]],
          shortcuts: { inner: "base:test", outer: "inner" },
        },
      ],
    });

    const result = await g.generate(["x-outer"], { minify: true, preflights: false });

    expect(result.css).toEqual(".x-outer{color:red;}");
  });

  it("tries every overlapping prefix for static and dynamic shortcuts", async () => {
    const g = await gen({
      rules: [["base:test", { color: "red" }]],
      shortcuts: [
        ["static", "base:test", { prefix: ["x", "xy"] }],
        [/^dynamic$/, () => "base:test", { prefix: ["x", "xy"] }],
      ],
    });

    const result = await g.generate(["xystatic", "xydynamic"], { minify: true, preflights: false });

    expect(result.matched).toEqual(new Set(["xystatic", "xydynamic"]));
    expect(result.css).toContain(".xystatic");
    expect(result.css).toContain(".xydynamic");
  });

  it("uses the prefix that matched an overlapping prefixed shortcut", async () => {
    const g = await gen({
      rules: [
        ["base:test", { color: "red" }, { prefix: "x" }],
        ["base:test", { color: "blue" }, { prefix: "xy" }],
      ],
      shortcuts: [["combo", "base:test", { prefix: ["x", "xy"] }]],
    });

    const result = await g.generate(["xcombo", "xycombo"], { minify: true, preflights: false });

    expect(result.css).toEqual(".xcombo{color:red;}.xycombo{color:blue;}");

    const parent = (await g.matchVariants("xcombo"))[0];
    const context = g.makeContext("xcombo", parent);
    const expanded = await g.expandShortcut("xcombo", context);
    const stringified = expanded && (await g.stringifyShortcuts(parent, context, expanded[0], expanded[1]));

    expect(stringified?.map((item) => item[2])).toEqual(["color:red;"]);
  });

  it("hides shortcut contexts when details are disabled", async () => {
    const g = await gen({
      details: false,
      rules: [["base:test", { color: "red" }]],
      shortcuts: { combo: "base:test" },
    });

    const parsed = await g.parseToken("combo");

    expect(parsed?.[0][5]).toEqual(undefined);
  });

  it("preserves mixed structured and raw output order inside a shortcut", async () => {
    const g = await gen({
      rules: [[/^multi:test$/, () => [{ color: "red" }, ".combo{color:blue;}"]]],
      shortcuts: [["combo", "multi:test", { layer: "utilities" }]],
    });

    const result = await g.generate(["combo"], { minify: true, preflights: false });

    expect(result.css).toEqual(".combo{color:red;}.combo{color:blue;}");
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

  it("keeps dollar sequences literal when re-attaching a condition to a nested expansion", async () => {
    const g = await gen({
      rules: [[/^content:\[(.*)\]$/, ([, c]) => ({ content: c })]],
      variants: [
        {
          name: "hover",
          match: (m) => (m.endsWith("@hover") ? { matcher: m.slice(0, -"@hover".length), selector: (s) => `${s}:hover` } : undefined),
        },
      ],
      shortcuts: { price: "price-base@hover", "price-base": "content:['$$9.99']" },
    });
    const css = (await g.generate("price", { preflights: false, minify: true })).getLayer("shortcuts");
    expect(css).toEqual(".price:hover{content:'$$9.99';}");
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
      rules: [["hide:test", { visibility: "hidden" }]],
      variants: [createConditionVariant(conditionResolvers)],
      shortcuts: { stack: "hide:test@>*" },
    });

    const css = (await g.generate("stack@hover", { preflights: false, minify: true })).getLayer("shortcuts");

    expect(css).toEqual(".stack\\@hover:hover > *{visibility:hidden;}");
  });

  it("composes condition roles across separate condition variant vocabularies", async () => {
    const g = await gen({
      rules: [["hide:test", { visibility: "hidden" }]],
      variants: [createConditionVariant([]), createConditionVariant(conditionResolvers)],
      shortcuts: { stack: "hide:test@>*" },
    });

    const css = (await g.generate("stack@hover", { preflights: false, minify: true })).getLayer("shortcuts");

    expect(css).toEqual(".stack\\@hover:hover > *{visibility:hidden;}");
  });

  it("composes outer and inner target conditions from the shortcut outward", async () => {
    const g = await gen({
      rules: [["hide:test", { visibility: "hidden" }]],
      variants: [createConditionVariant(conditionResolvers)],
      shortcuts: { stack: "hide:test@>span" },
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
      rules: [["hide:test", { visibility: "hidden" }]],
      variants: [createConditionVariant(conditionResolvers)],
      shortcuts: { stack: "hide:test@in-focus" },
    });

    const css = (await g.generate("stack@group-hover", { preflights: false, minify: true })).getLayer("shortcuts");

    expect(css).toEqual(".group:hover :where(:focus) .stack\\@group-hover{visibility:hidden;}");
  });

  it("keeps an outer at-rule outside an inner at-rule", async () => {
    const g = await gen({
      rules: [["hide:test", { visibility: "hidden" }]],
      variants: [createConditionVariant(conditionResolvers)],
      shortcuts: { stack: "hide:test@supports-grid" },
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

describe("shortcut expansion leaf cap", () => {
  const rules: Parameters<typeof createGenerator>[0] = { rules: [[/^leaf:(\d+)$/, ([, n]) => ({ "--leaf": n })]] };
  /** A uniform tree: `fanOut` members per shortcut, `levels` shortcut levels, distinct leaves. */
  function tree(fanOut: number, levels: number) {
    const shortcuts: Record<string, string> = {};
    let next = 0;
    const build = (name: string, level: number) => {
      const members: string[] = [];
      for (let index = 0; index < fanOut; index++) {
        if (level === levels - 1) members.push(`leaf:${next++}`);
        else {
          members.push(`${name}-${index}`);
          build(`${name}-${index}`, level + 1);
        }
      }
      shortcuts[name] = members.join(" ");
    };
    build("root", 0);
    return shortcuts;
  }
  const leaves = async (shortcuts: Record<string, string>) => {
    const g = await createGenerator({ ...rules, shortcuts }, { engine: "ts" });
    return (await g.expandShortcut("root", g.makeContext("root", ["root", "root", [], new Set()])))?.[0].length;
  };

  it("counts duplicates once within a body and once per branch across bodies", async () => {
    expect(await leaves({ root: "leaf:1 leaf:1 leaf:2" })).toBe(2);
    expect(await leaves({ root: "a b", a: "leaf:1 leaf:2", b: "leaf:1 leaf:2" })).toBe(4);
    expect(await leaves({ root: "a b c", a: "d e", b: "d e", c: "d e", d: "leaf:1 leaf:2", e: "leaf:3" })).toBe(9);
  });

  it("expands exactly 10,000 leaves and generates their CSS", async () => {
    expect(await leaves(tree(10, 4))).toBe(10_000);
    const g = await createGenerator({ ...rules, shortcuts: tree(10, 4) }, { engine: "ts" });
    const result = await g.generate(["root"], { preflights: false });
    expect(result.matched.has("root")).toBe(true);
    expect(result.css).toContain("--leaf:9999");
  });

  it("indexes the shortcut list once per token, however many members it expands", async () => {
    const g = await createGenerator({ ...rules, shortcuts: tree(10, 3) }, { engine: "ts" });
    // A per-member rescan made a token's cost grow with the number of shortcut definitions.
    const indexing = spyOn(g as unknown as { getExpansionIndex: () => unknown }, "getExpansionIndex");
    try {
      const result = await g.generate(["root"], { preflights: false });
      expect(result.matched.has("root")).toBe(true);
      expect(indexing.mock.calls.length).toBe(1);
    } finally {
      indexing.mockRestore();
    }
  });

  it("matches nothing and warns once when a token would expand past 10,000 leaves", async () => {
    const shortcuts = { ...tree(10, 4), over: "root leaf:99999" };
    const g = await createGenerator({ ...rules, shortcuts }, { engine: "ts" });
    const warning = spyOn(console, "warn").mockImplementation(() => {});
    try {
      const started = performance.now();
      const result = await g.generate(["over"], { preflights: false });
      expect(result.css).toBe("");
      expect(result.matched.has("over")).toBe(false);
      expect(warning.mock.calls.filter(([, message]) => String(message).includes('shortcut "over" expands to more than 10000 members (repeats included) and matches nothing'))).toHaveLength(1);
      expect(await g.expandShortcut("over", g.makeContext("over", ["over", "over", [], new Set()]))).toBeUndefined();
      expect(performance.now() - started).toBeLessThan(5_000);
    } finally {
      warning.mockRestore();
    }
  });
});
