import { describe, expect, test } from "bun:test";
import { createGenerator } from "./generator";
import type { Rule, Shortcut, VariantMatchedResult } from "./types";

const parent: VariantMatchedResult = ["swatch", "swatch", [], new Set()];

describe("ordinary rules require declaration ownership", () => {
  test("configResolved can complete an initial bare static rule by prefix or rename", async () => {
    for (const repair of ["prefix", "rename"] as const) {
      const generator = await createGenerator({
        rules: [["red", { color: "red" }]],
        configResolved(config) {
          expect(config.rules[0]).toBe(config.rulesStaticMap.red!);
          if (repair === "prefix") config.rules[0][2]!.prefix = "color:";
          else config.rules[0][0] = "color:red";
        },
      });
      expect((await generator.generate("color:red")).css).toContain("color:red;");
      expect((await generator.generate("red")).matched.size).toBe(0);
    }
  });

  test("validates static ownership only after all preset and user hooks finish", async () => {
    const stages: string[] = [];
    const generator = await createGenerator({
      presets: [
        {
          name: "temporary-name",
          rules: [["red", { color: "red" }]],
          async configResolved(config) {
            config.rules[0][0] = "temporary";
            await Promise.resolve();
            stages.push("preset");
          },
        },
      ],
      configResolved(config) {
        expect(config.rules[0][0]).toBe("temporary");
        config.rules[0][0] = "color:red";
        stages.push("user");
      },
    });
    expect(stages).toEqual(["preset", "user"]);
    expect((await generator.generate("color:red")).css).toContain("color:red;");
    expect(Object.keys(generator.config.rulesStaticMap)).toEqual(["color:red"]);
  });

  test("rejects bare effective static names with author guidance", async () => {
    for (const name of ["plain", "[x:y]", "bare@x:y"]) {
      await expect(createGenerator({ rules: [[name, { color: "red" }]] })).rejects.toThrow(TypeError);
      await expect(createGenerator({ rules: [[name, { color: "red" }]] })).rejects.toThrow(/shortcuts.*declaration/);
    }
    const generator = await createGenerator({ rules: [["red", { color: "red" }, { prefix: "color:" }]] });
    expect((await generator.generate("color:red")).css).toContain("color:red;");
    expect((await generator.generate("red")).matched.size).toBe(0);
  });

  test("checks post-hook, reload, prepared commit and live static mutations", async () => {
    const rules: Rule[] = [["color:red", { color: "red" }]];
    await expect(
      createGenerator({
        rules,
        configResolved: (config) => {
          config.rules = [...config.rules, ["plain", { color: "blue" }]];
        },
      }),
    ).rejects.toThrow(TypeError);
    const generator = await createGenerator({ rules });
    await expect(generator.setConfig({ rules: [["plain", { color: "blue" }]] })).rejects.toThrow(TypeError);
    expect((await generator.generate("color:red")).css).toContain("color:red;");
    const prepared = await generator.prepareConfig({ rules });
    prepared.config.rules[0][0] = "plain";
    expect(() => generator.commitConfig(prepared)).toThrow(TypeError);
    expect((await generator.generate("color:red")).css).toContain("color:red;");
    generator.config.rules[0][0] = "plain";
    await expect(generator.generate("color:red")).rejects.toThrow(TypeError);
  });

  test("never dispatches bare dynamic inputs, including async raw and internal handlers", async () => {
    let calls = 0;
    const generator = await createGenerator({
      rules: [
        [
          /.*/,
          async () => {
            calls++;
            return ".output{color:red}";
          },
          { internal: true },
        ],
      ],
    });
    const context = generator.makeContext("plain", parent);
    expect(await generator.parseUtil("plain", context, true)).toBeUndefined();
    expect(await generator.parseUtil("[x:y]", context, true)).toBeUndefined();
    expect(await generator.parseUtil("bare@x:y", context, true)).toBeUndefined();
    expect(calls).toBe(0);
    expect(await generator.parseUtil("color:red", context, true)).toBeDefined();
    expect(calls).toBe(1);
  });

  test("records original shape before preprocess and variants while preserving shortcut rewrites", async () => {
    const generator = await createGenerator({
      rules: [["tone:red", { color: "red" }]],
      shortcuts: { chip: "tone:red", "chip:base": "tone:red" },
      preprocess: (input) => ({ alias: "tone:red", button: "chip", colonAlias: "chip:base" })[input] ?? input,
      variants: [(input) => ({ rewrite: "tone:red", shortcut: "chip", "tone:bare": "bare", "chip@hover": "chip" })[input]],
    });
    expect((await generator.generate("alias rewrite tone:bare")).matched.size).toBe(0);
    expect((await generator.generate("button colonAlias shortcut chip@hover")).matched.size).toBe(4);
    expect(await generator.parseToken("alias", "tone:red")).toBeUndefined();
    expect((await generator.parseToken("tone:red", "-"))?.[0][1]).toBe(".\\-");
  });

  test("preserves parser declaration classification without adding value validation", async () => {
    const generator = await createGenerator({ rules: [[/.*/, () => ({ color: "red" })]] });
    expect((await generator.generate(new Set([":red", "p:", "p:!"]))).matched.size).toBe(3);
  });

  test("only real registered expansion grants prefix completion", async () => {
    const generator = await createGenerator({
      warn: false,
      rules: [
        ["red", { color: "red" }, { prefix: "color:" }],
        ["blue", { color: "blue" }, { prefix: "color:" }],
      ],
      shortcuts: [["swatch", "red", { prefix: "color:" }]],
    });
    const context = generator.makeContext("color:swatch", parent);
    expect((await generator.generate("color:swatch")).css).toContain("color:red;");
    expect(await generator.parseUtil("red", context, true, "color:")).toBeUndefined();
    expect(await generator.stringifyShortcuts(parent, context, ["red"], { prefix: "color:" }, ["color:"])).toEqual([]);
    const external: Shortcut[] = [["swatch", "red", { prefix: "color:" }]];
    const foreign = await generator.expandConfiguredExpansions("color:swatch", context, 5, external, "shortcut");
    expect(await generator.stringifyShortcuts(parent, context, foreign![0], foreign![1])).toEqual([]);
    const spoofed = await generator.expandConfiguredExpansions("swatch", context, 5, generator.config.shortcuts, "shortcut", undefined, "color:");
    expect(await generator.stringifyShortcuts(parent, context, spoofed![0], spoofed![1])).toEqual([]);
    const expanded = await generator.expandShortcut("color:swatch", context);
    expect((await generator.stringifyShortcuts(parent, context, expanded![0], expanded![1]))?.[0][2]).toBe("color:red;");
    expanded![0][0] = "blue";
    expect(await generator.stringifyShortcuts(parent, context, expanded![0], expanded![1])).toEqual([]);
    expect((await generator.stringifyShortcuts(parent, context, ["color:blue"]))?.[0][2]).toBe("color:blue;");
  });

  test("expansion provenance belongs to the unchanged registered config", async () => {
    const generator = await createGenerator({ warn: false, rules: [["red", { color: "red" }, { prefix: "color:" }]], shortcuts: [["swatch", "red", { prefix: "color:" }]] });
    const context = generator.makeContext("color:swatch", parent);
    const expanded = await generator.expandShortcut("color:swatch", context);
    generator.config.shortcuts.splice(0);
    expect(await generator.stringifyShortcuts(parent, context, expanded![0], expanded![1])).toEqual([]);
  });

  test("live shortcut removal cannot reuse a cached bare token", async () => {
    const generator = await createGenerator({ rules: [["color:red", { color: "red" }]], shortcuts: { chip: "color:red" } });
    expect((await generator.generate("chip")).matched.has("chip")).toBe(true);
    generator.config.shortcuts.splice(0);
    expect((await generator.generate("chip")).matched.has("chip")).toBe(false);
    generator.config.shortcuts.push(["chip", "color:red"]);
    expect((await generator.generate("chip")).matched.has("chip")).toBe(true);
  });

  test("renamed shortcut entries cannot reuse their previous cached ownership", async () => {
    const generator = await createGenerator({ rules: [["color:red", { color: "red" }]] });
    const shortcut: Shortcut = ["chip", "color:red"];
    generator.config.shortcuts.push(shortcut);
    expect((await generator.generate("chip")).matched.has("chip")).toBe(true);
    shortcut[0] = "badge";
    expect((await generator.generate("chip")).matched.has("chip")).toBe(false);
    expect((await generator.generate("badge")).matched.has("badge")).toBe(true);
  });

  test("external fallback leaves and inserted leaves cannot borrow a registered prefix", async () => {
    const generator = await createGenerator({ warn: false, rules: [["red", { color: "red" }, { prefix: "color:" }]], shortcuts: [["swatch", "red", { prefix: "color:" }]] });
    const context = generator.makeContext("color:swatch", parent);
    const replaced = await generator.expandConfiguredExpansions("color:swatch", context, 5, generator.config.shortcuts, "shortcut", async () => [["red"], undefined]);
    expect(await generator.stringifyShortcuts(parent, context, replaced![0], replaced![1])).toEqual([]);
    const expanded = await generator.expandShortcut("color:swatch", context);
    expanded![0].push("red");
    const result = await generator.stringifyShortcuts(parent, context, expanded![0], expanded![1]);
    expect(result?.map((utility) => utility[2])).toEqual(["color:red;"]);
    const other = await createGenerator({ warn: false, rules: [["red", { color: "red" }, { prefix: "color:" }]] });
    expect(await generator.stringifyShortcuts(parent, other.makeContext("color:swatch", parent), expanded![0], expanded![1])).toEqual([]);
  });

  test("dynamic shortcut decline and selected empty bodies preserve declaration fallback", async () => {
    for (const value of [undefined, "", [], [""], "  "]) {
      const generator = await createGenerator({ rules: [["tone:red", { color: "red" }]], shortcuts: [[/^tone:red$/, () => value]] });
      expect((await generator.generate("tone:red")).css).toContain("color:red;");
    }
    const generator = await createGenerator({ warn: false, rules: [["tone:red", { color: "red" }]], shortcuts: [[/^tone:red$/, () => "missing"]] });
    expect((await generator.generate("tone:red")).matched.size).toBe(0);
  });
});
