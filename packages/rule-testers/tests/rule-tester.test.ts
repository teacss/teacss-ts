import { describe, expect, it } from "bun:test";
import { definePreset, LAYER_DYNAMIC, LAYER_IMPORTS, LAYER_PROPERTIES } from "@teacss/core";
import { assertCssEquals, createRecipeTestInput, createTester, normalizeCss } from "../src";

describe("rule tester", () => {
  it("can create a tester from a preset", async () => {
    const preset = definePreset({
      name: "test-preset",
      prefix: "tea-",
      rules: [["btn", { color: "red" }]],
    });

    const tester = await createTester(preset, {
      generate: {
        minify: true,
      },
    });

    await tester.assertRule("tea-btn", ".tea-btn{color:red;}");
    await tester.assertMatched("tea-btn btn", ["tea-btn"]);
  });

  it("can combine a preset with custom rules", async () => {
    const preset = definePreset({
      name: "preset-rules",
      rules: [["preset-rule", { color: "blue" }]],
    });

    const tester = await createTester(
      {
        rules: [["custom-rule", { color: "red" }]],
      },
      {
        preset,
        generate: {
          minify: true,
        },
      },
    );

    await tester.assertRule("preset-rule custom-rule", ".preset-rule{color:blue;}.custom-rule{color:red;}");
  });

  it("generates css for static and dynamic rules", async () => {
    const tester = await createTester(
      {
        rules: [
          ["sr:only", { position: "absolute", width: "1px" }],
          [/^m-(\d+)$/, ([, size]) => ({ margin: `${size}px` })],
        ],
      },
      {
        generate: {
          minify: true,
        },
      },
    );

    await tester.assertRule("sr:only m-4", ".sr\\:only{position:absolute;width:1px;}.m-4{margin:4px;}");
    await tester.assertMatched("sr:only unknown", ["sr:only"]);
  });

  it("can assert the full generated css", async () => {
    const tester = await createTester({
      config: {
        rules: [
          ["base", { color: "red" }],
          ["btn", { color: "blue" }, { layer: "components" }],
        ],
      },
      generate: {
        minify: true,
      },
    });

    await tester.assertCss("base btn", ".btn{color:blue;}.base{color:red;}");
  });

  it("can assert a single layer", async () => {
    const tester = await createTester({
      config: {
        rules: [["btn", { color: "red" }, { layer: "components" }]],
      },
      generate: {
        minify: true,
      },
    });

    await tester.assertLayer("btn", "components", ".btn{color:red;}");
  });

  it("can assert shortcuts in the configured shortcuts layer", async () => {
    const tester = await createTester({
      config: {
        rules: [["c:red", { color: "red" }]],
        shortcuts: {
          btn: "c:red",
        },
        shortcutsLayer: "utilities",
      },
      generate: {
        minify: true,
      },
    });

    expect(await tester.shortcut("btn")).toBe(".btn{color:red;}");
    await tester.assertShortcut("btn", ".btn{color:red;}");
  });

  it("can assert every core layer with a named helper", async () => {
    const tester = await createTester({
      config: {
        rules: [
          ["imported", { color: "red" }, { layer: LAYER_IMPORTS }],
          ["property", { color: "blue" }, { layer: LAYER_PROPERTIES }],
          ["dynamic-layer", { color: "green" }, { layer: LAYER_DYNAMIC }],
          ["default-layer", { color: "black" }],
          ["c:red", { color: "red" }],
        ],
        shortcuts: {
          btn: "c:red",
        },
        recipes: {
          card: "c:red",
        },
        preflights: [
          {
            getCSS: () => ".preflight{color:red;}",
          },
        ],
      },
      generate: {
        minify: true,
      },
    });

    expect(await tester.imports("imported")).toBe(".imported{color:red;}");
    expect(await tester.properties("property")).toBe(".property{color:blue;}");
    expect(await tester.preflights("", { preflights: true })).toBe(".preflight{color:red;}");
    expect(await tester.shortcuts("btn")).toBe(".btn{color:red;}");
    expect(await tester.recipes(createRecipeTestInput("card"))).toBe('[data-recipe="card"]{color:red;}');
    expect(await tester.dynamic("dynamic-layer")).toBe(".dynamic-layer{color:green;}");
    expect(await tester.default("default-layer")).toBe(".default-layer{color:black;}");

    await tester.assertImports("imported", ".imported{color:red;}");
    await tester.assertProperties("property", ".property{color:blue;}");
    await tester.assertPreflights("", ".preflight{color:red;}", { generate: { preflights: true } });
    await tester.assertShortcuts("btn", ".btn{color:red;}");
    await tester.assertRecipes(createRecipeTestInput("card"), '[data-recipe="card"]{color:red;}');
    await tester.assertDynamic("dynamic-layer", ".dynamic-layer{color:green;}");
    await tester.assertDefault("default-layer", ".default-layer{color:black;}");
  });

  it("can assert recipes by recipe name", async () => {
    const tester = await createTester({
      config: {
        rules: [["c:red", { color: "red" }]],
        recipes: {
          btn: "c:red",
        },
      },
      generate: {
        minify: true,
      },
    });

    expect(createRecipeTestInput("btn")).toBe('<div data-recipe="btn"></div>');
    expect(await tester.recipe("btn")).toBe('[data-recipe="btn"]{color:red;}');
    await tester.assertRecipe("btn", '[data-recipe="btn"]{color:red;}');
    await tester.assertLayer("btn", "recipes", "");
  });

  it("reports css assertion failures", () => {
    expect(() => assertCssEquals(".foo{color:red;}", ".foo{color:blue;}")).toThrow("CSS assertion failed");
  });

  it("normalizes line endings and outer whitespace", () => {
    expect(normalizeCss("\r\n.foo{color:red;}\r\n")).toEqual(".foo{color:red;}");
  });
});
