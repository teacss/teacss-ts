import { describe, expect, test } from "bun:test";
import { createGenerator } from "./generator";

export const add = (a: number, b: number): number => a + b;

test("add sums two numbers from the core package", () => {
  expect(add(2, 2)).toBe(4);
});

describe("recipes", () => {
  test("empty recipes do not affect normal utility output", async () => {
    const generator = await createGenerator({
      rules: [["c:red", { color: "red" }]],
    });

    const result = await generator.generate("c:red", { minify: true, preflights: false });

    expect(result.getLayer()).toBe(".c\\:red{color:red;}");
    expect(result.getLayer("recipes")).toBe("");
  });

  test("static recipes expand from data-recipe tokens in the recipes layer", async () => {
    const rules = [["c:red", { color: "red" }]] as any;
    const shortcutsGenerator = await createGenerator({ rules, shortcuts: { button: "c:red" } });
    const recipesGenerator = await createGenerator({ rules, recipes: { button: "c:red" } });

    const shortcuts = await shortcutsGenerator.generate("button", { minify: true, preflights: false });
    const recipes = await recipesGenerator.generate('<div data-recipe="button"></div>', { minify: true, preflights: false });

    expect(shortcuts.getLayer("shortcuts")).toBe(".button{color:red;}");
    expect(recipes.getLayer("recipes")).toBe('[data-recipe="button"]{color:red;}');
  });

  test("recipes do not expand from class tokens", async () => {
    const generator = await createGenerator({
      rules: [["c:red", { color: "red" }]],
      recipes: { button: "c:red" },
    });

    const result = await generator.generate('<div class="button"></div>', { minify: true, preflights: false });

    expect(result.getLayer("recipes")).toBe("");
  });

  test("data-recipe tokens do not expand shortcuts directly", async () => {
    const generator = await createGenerator({
      rules: [["c:red", { color: "red" }]],
      shortcuts: { button: "c:red" },
    });

    const result = await generator.generate('<div data-recipe="button"></div>', { minify: true, preflights: false });

    expect(result.getLayer("shortcuts")).toBe("");
  });

  test("dynamic recipes expand like dynamic shortcuts", async () => {
    const generator = await createGenerator({
      rules: [[/^c:(.+)$/, ([, color]) => ({ color })]],
      recipes: [[/^button-(.+)$/, ([, color]) => `c:${color}`]],
    });

    const result = await generator.generate('<div data-recipe="button-blue"></div>', { minify: true, preflights: false });

    expect(result.getLayer("recipes")).toBe('[data-recipe="button-blue"]{color:blue;}');
  });

  test("recipes can use a selector configured by presets", async () => {
    const generator = await createGenerator({
      presets: [
        {
          name: "recipes-selector",
          recipeSelector: (selector) => `[data-anatomy~="${selector}"]`,
        },
      ],
      rules: [["image:auto", { "image-rendering": "auto" }]],
      recipes: { button: "image:auto" },
    });

    const result = await generator.generate('<div data-recipe="button"></div>', { minify: true, preflights: false });

    expect(result.getLayer("recipes")).toBe('[data-anatomy~="button"]{image-rendering:auto;}');
  });

  test("recipes can reuse existing shortcuts", async () => {
    const generator = await createGenerator({
      rules: [["c:red", { color: "red" }]],
      shortcuts: { paintRed: "c:red" },
      recipes: { button: "paintRed" },
    });

    const result = await generator.generate('<div data-recipe="button"></div>', { minify: true, preflights: false });

    expect(result.getLayer("recipes")).toBe('[data-recipe="button"]{color:red;}');
  });

  test("recipes use the configured recipes layer", async () => {
    const generator = await createGenerator({
      rules: [["c:red", { color: "red" }]],
      recipes: { button: "c:red" },
      recipesLayer: "components",
    });

    const result = await generator.generate('<div data-recipe="button"></div>', { minify: true, preflights: false });

    expect(result.getLayer("components")).toBe('[data-recipe="button"]{color:red;}');
    expect(result.getLayer("recipes")).toBe("");
  });

  test("recipes keep the recipes layer when metadata omits layer", async () => {
    const generator = await createGenerator({
      rules: [["c:red", { color: "red" }]],
      recipes: [["button", "c:red", { prefix: "x-" }]],
    });

    const result = await generator.generate('<div data-recipe="x-button"></div>', { minify: true, preflights: false });

    expect(result.getLayer("recipes")).toBe('[data-recipe="x-button"]{color:red;}');
    expect(result.getLayer()).toBe("");
  });

  test("recipes respect explicit metadata layer", async () => {
    const generator = await createGenerator({
      rules: [["c:red", { color: "red" }]],
      recipes: [["button", "c:red", { layer: "components" }]],
    });

    const result = await generator.generate('<div data-recipe="button"></div>', { minify: true, preflights: false });

    expect(result.getLayer("components")).toBe('[data-recipe="button"]{color:red;}');
    expect(result.getLayer("recipes")).toBe("");
  });

  test("recipes use recipe wording for unmatched utility warnings", async () => {
    const warn = console.warn;
    const warnings: unknown[][] = [];
    console.warn = (...args: unknown[]) => {
      warnings.push(args);
    };

    try {
      const generator = await createGenerator({
        recipes: { button: "missing:utility" },
      });

      await generator.generate('<div data-recipe="button"></div>', { minify: true, preflights: false });
    } finally {
      console.warn = warn;
    }

    expect(warnings).toContainEqual(["[Teacss]", 'unmatched utility "missing:utility" in recipe "button"']);
  });
});
