import { describe, expect, test } from "bun:test";
import { createGenerator, type RecipeDefinition } from "@teacss/core";
import { presetStandard } from "./index";

/**
 * #26 — end-to-end suite locking the v0 + v1 contract through the real preset.
 * Exercises the full pipeline (extract → group → variants/@ axis → rules →
 * layers) so a regression anywhere surfaces here.
 */

async function css(input: string, recipes?: RecipeDefinition[]) {
  const gen = await createGenerator({ presets: [presetStandard()], ...(recipes ? { recipes } : {}) });
  return (await gen.generate(input, { preflights: false, minify: true })).css;
}

describe("v0 — utilities & values", () => {
  test("scale: p:4 → calc(var(--spacing) * 4)", async () => {
    expect(await css("p:4")).toBe(".p\\:4{padding:calc(var(--spacing) * 4);}");
  });
  test("value-side negative: m:-4", async () => {
    expect(await css("m:-4")).toBe(".m\\:-4{margin:calc(var(--spacing) * -4);}");
  });
  test("palette color: bg-color:red-06 → var(--color-red-06)", async () => {
    expect(await css("bg-color:red-06")).toBe(".bg-color\\:red-06{background-color:var(--color-red-06);}");
  });
  test("opacity after color: bg-color:red-06/50 → color-mix", async () => {
    expect(await css("bg-color:red-06/50")).toBe(".bg-color\\:red-06\\/50{background-color:color-mix(in oklab, var(--color-red-06) 50%, transparent);}");
  });
  test("$ theme variable define: $size:2.5rem → --size", async () => {
    expect(await css("$size:2.5rem")).toBe(".\\$size\\:2\\.5rem{--size:2.5rem;}");
  });
});

describe("v0 — @ condition axis", () => {
  test("pseudo: text-color:red-06@hover", async () => {
    expect(await css("text-color:red-06@hover")).toBe(".text-color\\:red-06\\@hover:hover{color:var(--color-red-06);}");
  });
  test("breakpoint at-rule: p:4@md", async () => {
    expect(await css("p:4@md")).toBe("@media (min-width: 48rem){.p\\:4\\@md{padding:calc(var(--spacing) * 4);}}");
  });
  test("relational: text-color:red-06@group-hover", async () => {
    expect(await css("text-color:red-06@group-hover")).toBe(".group:hover .text-color\\:red-06\\@group-hover{color:var(--color-red-06);}");
  });
  test("NOT: text-color:red-06@!disabled", async () => {
    expect(await css("text-color:red-06@!disabled")).toBe(".text-color\\:red-06\\@\\!disabled:not(:disabled){color:var(--color-red-06);}");
  });
});

describe("v0 — grouping (#24)", () => {
  test("{p:4;text-color:red-06}@hover distributes @hover to each", async () => {
    const out = await css("{p:4;text-color:red-06}@hover");
    expect(out).toContain(".p\\:4\\@hover:hover{padding:calc(var(--spacing) * 4);}");
    expect(out).toContain(".text-color\\:red-06\\@hover:hover{color:var(--color-red-06);}");
  });
});

describe("v1 — shortcuts (#18)", () => {
  test("static shortcut compiles to a same-named class in the shortcuts layer", async () => {
    const gen = await createGenerator({ presets: [presetStandard()], shortcuts: { card: "p:4 bg-color:red-06" } });
    const res = await gen.generate("card", { preflights: false, minify: true });
    expect(res.getLayer("shortcuts")).toBe(".card{padding:calc(var(--spacing) * 4);background-color:var(--color-red-06);}");
  });
});

describe("v1 — recipes (#20–#23)", () => {
  const badge = [{ name: "badge", part: "p:4", variant: { tone: { red: "text-color:red-11" } } }];

  test("full-emit: base + variant blocks with :where selectors (no source tokens)", async () => {
    const out = await css("", badge);
    expect(out).toContain(':where([data-scope="badge"][data-part="root"]){padding:calc(var(--spacing) * 4);}');
    expect(out).toContain(':where([data-scope="badge"][data-part="root"][data-tone="red"]){color:var(--color-red-11);}');
  });

  test("recipe selectors are :where() (specificity 0 — override contract #23)", async () => {
    const out = await css("", badge);
    expect(out).toContain(":where(");
  });
});

describe("v1 — layer cascade (#17/#23)", () => {
  test("recipes (-5) emit before default (0); utility can override a recipe default", async () => {
    const gen = await createGenerator({
      presets: [presetStandard()],
      recipes: [{ name: "badge", part: "text-color:red-11" }],
    });
    const out = (await gen.generate("text-color:red-06", { preflights: false, minify: true })).css;
    // recipe block appears before the default-layer utility
    expect(out.indexOf("data-scope")).toBeLessThan(out.indexOf(".text-color\\:red-06"));
  });
});

describe("modes (#16)", () => {
  test("default palette in :root + .dark override (class trigger)", async () => {
    const gen = await createGenerator({ presets: [presetStandard()] });
    const pf = (await gen.generate("bg-color:slate-12", { preflights: true, minify: true })).getLayer("preflights") ?? "";
    expect(pf).toContain(":where(:root)");
    expect(pf).toContain(":where(.dark)");
    expect(pf).toContain("--color-slate-12:oklch(24.1% 0.01 249.517)");
  });
});
