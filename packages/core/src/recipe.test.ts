import { describe, expect, test } from "bun:test";
import { defineRecipe, normalizeRecipe, resolveConfig, resolveRecipes } from "./config";

describe("defineRecipe", () => {
  test("is an identity helper that preserves the input", () => {
    const recipe = defineRecipe({
      name: "button",
      part: { root: "inline-flex p:4" },
      variant: { size: { sm: { root: "h:8" } } },
    });

    expect(recipe).toEqual({
      name: "button",
      part: { root: "inline-flex p:4" },
      variant: { size: { sm: { root: "h:8" } } },
    });
  });
});

describe("normalizeRecipe — string shorthand → { root }", () => {
  test("single-part recipe: bare string `part` becomes { root }", () => {
    const normalized = normalizeRecipe({
      name: "badge",
      part: "inline-flex px:2 r:full text:xs",
    });

    expect(normalized.part).toEqual({ root: "inline-flex px:2 r:full text:xs" });
  });

  test("variant value: bare string becomes { root }", () => {
    const normalized = normalizeRecipe({
      name: "button",
      part: { root: "inline-flex" },
      variant: {
        tone: {
          primary: "bg:blue-06 c:white",
          neutral: { root: "bg:slate-03" },
        },
      },
    });

    expect(normalized.variant.tone.primary).toEqual({ root: "bg:blue-06 c:white" });
    expect(normalized.variant.tone.neutral).toEqual({ root: "bg:slate-03" });
  });

  test("compoundVariants `then`: bare string becomes { root }", () => {
    const normalized = normalizeRecipe({
      name: "button",
      part: { root: "inline-flex" },
      variant: { size: { sm: { root: "h:8" } }, tone: { primary: { root: "bg:blue-06" } } },
      compoundVariants: [{ when: { size: "sm", tone: "primary" }, then: "gap:1.5" }],
    });

    expect(normalized.compoundVariants[0]).toEqual({
      when: { size: "sm", tone: "primary" },
      then: { root: "gap:1.5" },
    });
  });

  test("token-array shorthand also becomes { root }", () => {
    const normalized = normalizeRecipe({
      name: "badge",
      part: ["inline-flex", { color: "red" }],
    });

    expect(normalized.part).toEqual({ root: ["inline-flex", { color: "red" }] });
  });
});

describe("normalizeRecipe — part inference", () => {
  test("part keys are inferred from the `part` map (multi-part)", () => {
    const normalized = normalizeRecipe({
      name: "button",
      part: { root: "inline-flex", icon: "size:4", label: "truncate" },
    });

    expect(Object.keys(normalized.part)).toEqual(["root", "icon", "label"]);
  });

  test("a variant may target multiple parts", () => {
    const normalized = normalizeRecipe({
      name: "tabs",
      part: { root: "flex", list: "flex" },
      variant: { orientation: { vertical: { root: "flex-col", list: "flex-col" } } },
    });

    expect(normalized.variant.orientation.vertical).toEqual({ root: "flex-col", list: "flex-col" });
  });
});

describe("normalizeRecipe — validation", () => {
  test("reserved variant group name `scope` throws", () => {
    expect(() =>
      normalizeRecipe({
        name: "button",
        part: { root: "inline-flex" },
        variant: { scope: { a: { root: "p:1" } } },
      }),
    ).toThrow(/reserved variant group name "scope"/);
  });

  test("reserved variant group names `part` and `state` throw", () => {
    expect(() => normalizeRecipe({ name: "x", part: { root: "" }, variant: { part: { a: "p:1" } } })).toThrow(/reserved variant group name "part"/);
    expect(() => normalizeRecipe({ name: "x", part: { root: "" }, variant: { state: { a: "p:1" } } })).toThrow(/reserved variant group name "state"/);
  });

  test("variant value referencing an unknown part throws", () => {
    expect(() =>
      normalizeRecipe({
        name: "button",
        part: { root: "inline-flex" },
        variant: { size: { sm: { icon: "size:3" } } },
      }),
    ).toThrow(/references unknown part "icon"/);
  });

  test("compoundVariants `then` referencing an unknown part throws", () => {
    expect(() =>
      normalizeRecipe({
        name: "button",
        part: { root: "inline-flex" },
        variant: { size: { sm: { root: "h:8" } } },
        compoundVariants: [{ when: { size: "sm" }, then: { icon: "size:3" } }],
      }),
    ).toThrow(/references unknown part "icon"/);
  });

  test("compoundVariants `when` referencing an unknown variant group throws", () => {
    expect(() =>
      normalizeRecipe({
        name: "button",
        part: { root: "inline-flex" },
        variant: { size: { sm: { root: "h:8" } } },
        compoundVariants: [{ when: { tone: "primary" }, then: "gap:1" }],
      }),
    ).toThrow(/references unknown variant group "tone"/);
  });

  test("compoundVariants `when` referencing an unknown variant value throws", () => {
    expect(() =>
      normalizeRecipe({
        name: "button",
        part: { root: "inline-flex" },
        variant: { size: { sm: { root: "h:8" } } },
        compoundVariants: [{ when: { size: "lg" }, then: "gap:1" }],
      }),
    ).toThrow(/unknown value "lg" for variant group "size"/);
  });

  test("missing name throws", () => {
    // @ts-expect-error name is required
    expect(() => normalizeRecipe({ part: { root: "" } })).toThrow(/missing a `name`/);
  });
});

describe("resolveConfig — recipes wiring", () => {
  test("normalizes recipes from config into ResolvedConfig.recipes", async () => {
    const config = await resolveConfig({
      recipes: [
        defineRecipe({
          name: "badge",
          part: "inline-flex px:2",
          variant: { tone: { red: "bg:red-03", green: { root: "bg:green-03" } } },
        }),
      ],
    });

    expect(config.recipes).toEqual([
      {
        name: "badge",
        part: { root: "inline-flex px:2" },
        variant: { tone: { red: { root: "bg:red-03" }, green: { root: "bg:green-03" } } },
        compoundVariants: [],
      },
    ]);
  });

  test("collects recipes from presets and user config", async () => {
    const config = await resolveConfig({
      presets: [{ name: "p", recipes: [{ name: "card", part: "p:4" }] }],
      recipes: [{ name: "button", part: "inline-flex" }],
    });

    expect(config.recipes.map((r) => r.name).sort()).toEqual(["button", "card"]);
  });

  test("empty config yields an empty recipes array", async () => {
    const config = await resolveConfig({});
    expect(config.recipes).toEqual([]);
  });
});

describe("resolveRecipes", () => {
  test("normalizes a list of definitions", () => {
    const normalized = resolveRecipes([
      { name: "a", part: "p:1" },
      { name: "b", part: { root: "p:2" } },
    ]);

    expect(normalized).toEqual([
      { name: "a", part: { root: "p:1" }, variant: {}, compoundVariants: [] },
      { name: "b", part: { root: "p:2" }, variant: {}, compoundVariants: [] },
    ]);
  });
});
