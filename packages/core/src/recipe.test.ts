import { describe, expect, test } from "bun:test";
import { normalizeRecipe } from "./config";
import { createGenerator } from "./generator";
import { expandRecipeBlocks, recipeBlockSelector } from "./recipe";

const button = normalizeRecipe({
  name: "button",
  part: { root: "inline-flex p:4", icon: "size:4", label: "" },
  variant: {
    size: { sm: { root: "h:8", icon: "size:3" }, md: { root: "h:10" } },
    tone: { primary: "bg:blue-06", neutral: { root: "bg:slate-03" } },
  },
  compoundVariants: [{ when: { size: "sm", tone: "primary" }, then: "gap:1.5" }],
});

describe("expandRecipeBlocks (#20)", () => {
  const blocks = expandRecipeBlocks(button);

  test("base: one block per non-empty part (empty 'label' skipped)", () => {
    const base = blocks.filter((b) => b.stage === "base");
    expect(base.map((b) => b.part)).toEqual(["root", "icon"]);
    expect(base.every((b) => b.attrs === undefined)).toBe(true);
  });

  test("variant: one block per (group, value, part)", () => {
    const variant = blocks.filter((b) => b.stage === "variant");
    expect(variant.map((b) => `${b.part}:${JSON.stringify(b.attrs)}`)).toEqual([
      'root:{"size":"sm"}',
      'icon:{"size":"sm"}',
      'root:{"size":"md"}',
      'root:{"tone":"primary"}',
      'root:{"tone":"neutral"}',
    ]);
  });

  test("compound: only the explicitly-listed combination", () => {
    const compound = blocks.filter((b) => b.stage === "compound");
    expect(compound).toHaveLength(1);
    expect(compound[0]).toMatchObject({ part: "root", attrs: { size: "sm", tone: "primary" }, tokens: "gap:1.5" });
  });

  test("stage order via sort: base < variant < compound", () => {
    const base = blocks.filter((b) => b.stage === "base").map((b) => b.sort);
    const variant = blocks.filter((b) => b.stage === "variant").map((b) => b.sort);
    const compound = blocks.filter((b) => b.stage === "compound").map((b) => b.sort);
    expect(Math.max(...base)).toBeLessThan(Math.min(...variant));
    expect(Math.max(...variant)).toBeLessThan(Math.min(...compound));
  });

  test("all blocks land in the recipes layer", () => {
    expect(blocks.every((b) => b.layer === "recipes")).toBe(true);
  });
});

describe("recipeBlockSelector (#21)", () => {
  const blocks = expandRecipeBlocks(button);
  const find = (stage: string, part: string, attrsJson?: string) => blocks.find((b) => b.stage === stage && b.part === part && JSON.stringify(b.attrs ?? null) === (attrsJson ?? "null"))!;

  test("base → :where([data-scope][data-part])", () => {
    expect(recipeBlockSelector(find("base", "root"))).toBe(':where([data-scope="button"][data-part="root"])');
  });

  test("variant → adds a single data-* attr", () => {
    expect(recipeBlockSelector(find("variant", "root", '{"size":"md"}'))).toBe(':where([data-scope="button"][data-part="root"][data-size="md"])');
  });

  test("compound → adds multiple data-* attrs", () => {
    expect(recipeBlockSelector(find("compound", "root", '{"size":"sm","tone":"primary"}'))).toBe(':where([data-scope="button"][data-part="root"][data-size="sm"][data-tone="primary"])');
  });
});

describe("single-part badge (string shorthand)", () => {
  const badge = normalizeRecipe({ name: "badge", part: "inline-flex px:2", variant: { tone: { red: "bg:red-03" } } });
  const blocks = expandRecipeBlocks(badge);
  test("root base + tone variant", () => {
    expect(blocks.map((b) => `${b.stage}:${b.part}`)).toEqual(["base:root", "variant:root"]);
  });
});

describe("recipe generator emit (#20–#23)", () => {
  const baseRules = [
    ["c:red", { color: "red" }],
    [/^bg:(.+)$/, ([, c]: string[]) => ({ "background-color": c })],
    [/^p:(.+)$/, ([, v]: string[]) => ({ padding: v })],
  ] as any;

  test("full-emit: recipe CSS appears with no source tokens", async () => {
    const gen = await createGenerator({
      rules: baseRules,
      recipes: [{ name: "button", part: { root: "p:4" }, variant: { tone: { primary: "bg:blue" } } }],
    });
    const css = (await gen.generate("", { preflights: false, minify: true })).getLayer("recipes");
    expect(css).toContain(':where([data-scope="button"][data-part="root"]){padding:4;}');
    expect(css).toContain(':where([data-scope="button"][data-part="root"][data-tone="primary"]){background-color:blue;}');
  });

  test("stage order (#22): compound emitted after the variant it overrides", async () => {
    const gen = await createGenerator({
      rules: baseRules,
      recipes: [
        {
          name: "button",
          part: { root: "" },
          variant: { tone: { primary: "bg:blue" } },
          compoundVariants: [{ when: { tone: "primary" }, then: "bg:navy" }],
        },
      ],
    });
    const css = (await gen.generate("", { preflights: false, minify: true })).getLayer("recipes") ?? "";
    expect(css.indexOf("background-color:blue")).toBeLessThan(css.indexOf("background-color:navy"));
  });

  test("recipes land in the recipes layer (-5), below default", async () => {
    const gen = await createGenerator({
      rules: baseRules,
      recipes: [{ name: "button", part: { root: "p:4" } }],
    });
    const res = await gen.generate("c:red", { preflights: false, minify: true });
    // recipes layer present and separate from default
    expect(res.getLayer("recipes")).toContain("data-scope");
    expect(res.getLayer("default")).toContain(".c\\:red");
    // full css emits recipes before default (cascade: default wins)
    expect(res.css.indexOf("data-scope")).toBeLessThan(res.css.indexOf(".c\\:red"));
  });

  test("override contract (#23): :where() is specificity 0 so a utility wins", async () => {
    const gen = await createGenerator({
      rules: baseRules,
      recipes: [{ name: "button", part: { root: "c:red" } }],
    });
    const res = await gen.generate("", { preflights: false, minify: true });
    // recipe selector is wrapped in :where() (zero specificity)
    expect(res.getLayer("recipes")).toContain(":where(");
  });

  test("recipeSelector hook (#21): custom selector overrides the default", async () => {
    const gen = await createGenerator({
      rules: baseRules,
      recipes: [{ name: "button", part: { root: "p:4" } }],
      recipeSelector: ({ scope, part }) => `.${scope}-${part}`,
    });
    const css = (await gen.generate("", { preflights: false, minify: true })).getLayer("recipes");
    expect(css).toContain(".button-root{padding:4;}");
    expect(css).not.toContain(":where(");
  });
});
