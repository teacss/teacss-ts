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
  test("palette color: bg-color:red-500 → var(--color-red-500)", async () => {
    expect(await css("bg-color:red-500")).toBe(".bg-color\\:red-500{background-color:var(--color-red-500);}");
  });
  test("opacity after color: bg-color:red-500/50 → color-mix", async () => {
    expect(await css("bg-color:red-500/50")).toBe(".bg-color\\:red-500\\/50{background-color:color-mix(in oklab, var(--color-red-500) 50%, transparent);}");
  });
  test("$ theme variable define: $size:2.5rem → --size", async () => {
    expect(await css("$size:2.5rem")).toBe(".\\$size\\:2\\.5rem{--size:2.5rem;}");
  });
});

// v00.32: palette steps renumbered 01–12 → 100…950 (hard cut, no compat aliases).
describe("v00.32 — color step renumbering", () => {
  // every new step resolves (the 12 canonical numbers, light ramp)
  for (const step of ["100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"]) {
    test(`new step bg-color:red-${step} → var(--color-red-${step})`, async () => {
      expect(await css(`bg-color:red-${step}`)).toBe(`.bg-color\\:red-${step}{background-color:var(--color-red-${step});}`);
    });
  }
  // hard cut: every old two-digit step now emits nothing (no alias)
  for (const old of ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"]) {
    test(`old step bg-color:red-${old} → empty (no compat)`, async () => {
      expect(await css(`bg-color:red-${old}`)).toBe("");
    });
  }
  // a number that isn't one of the 12 canonical steps is an invalid reference → empty
  test("non-step bg-color:red-250 → empty", async () => {
    expect(await css("bg-color:red-250")).toBe("");
  });
  test("non-step bg-color:red-1000 → empty", async () => {
    expect(await css("bg-color:red-1000")).toBe("");
  });
  // dark override aligns step-for-step (modes.ts renumbered too) — half-steps present
  test("half-steps exist: slate-150 / slate-850 resolve", async () => {
    expect(await css("bg-color:slate-150")).toBe(".bg-color\\:slate-150{background-color:var(--color-slate-150);}");
    expect(await css("bg-color:slate-850")).toBe(".bg-color\\:slate-850{background-color:var(--color-slate-850);}");
  });
});

describe("v0 — @ condition axis", () => {
  test("pseudo: text-color:red-500@hover", async () => {
    expect(await css("text-color:red-500@hover")).toBe(".text-color\\:red-500\\@hover:hover{color:var(--color-red-500);}");
  });
  test("breakpoint at-rule: p:4@md", async () => {
    expect(await css("p:4@md")).toBe("@media (min-width: 1024px){.p\\:4\\@md{padding:calc(var(--spacing) * 4);}}");
  });
  test("relational: text-color:red-500@group-hover", async () => {
    expect(await css("text-color:red-500@group-hover")).toBe(".group:hover .text-color\\:red-500\\@group-hover{color:var(--color-red-500);}");
  });
  test("NOT: text-color:red-500@!disabled", async () => {
    expect(await css("text-color:red-500@!disabled")).toBe(".text-color\\:red-500\\@\\!disabled:not(:disabled){color:var(--color-red-500);}");
  });
  // multiple at-rule parents nest (previously only the first survived)
  test("two media parents nest: p:4@os-dark@md", async () => {
    expect(await css("p:4@os-dark@md")).toBe("@media (prefers-color-scheme: dark){@media (min-width: 1024px){.p\\:4\\@os-dark\\@md{padding:calc(var(--spacing) * 4);}}}");
  });
  test("media + supports parents nest: p:4@md@supports(display:grid)", async () => {
    expect(await css("p:4@md@supports(display:grid)")).toBe("@media (min-width: 1024px){@supports (display:grid){.p\\:4\\@md\\@supports\\(display\\:grid\\){padding:calc(var(--spacing) * 4);}}}");
  });
  test("at-rule parents + pseudo suffix compose: p:4@supports(display:grid)@md@hover", async () => {
    expect(await css("p:4@supports(display:grid)@md@hover")).toBe("@supports (display:grid){@media (min-width: 1024px){.p\\:4\\@supports\\(display\\:grid\\)\\@md\\@hover:hover{padding:calc(var(--spacing) * 4);}}}");
  });
});

describe("v0 — grouping (#24)", () => {
  test("{p:4;text-color:red-500}@hover distributes @hover to each", async () => {
    const out = await css("{p:4;text-color:red-500}@hover");
    expect(out).toContain(".p\\:4\\@hover:hover{padding:calc(var(--spacing) * 4);}");
    expect(out).toContain(".text-color\\:red-500\\@hover:hover{color:var(--color-red-500);}");
  });
});

describe("v1 — shortcuts (#18)", () => {
  test("static shortcut compiles to a same-named class in the shortcuts layer", async () => {
    const gen = await createGenerator({ presets: [presetStandard()], shortcuts: { card: "p:4 bg-color:red-500" } });
    const res = await gen.generate("card", { preflights: false, minify: true });
    expect(res.getLayer("shortcuts")).toBe(".card{padding:calc(var(--spacing) * 4);background-color:var(--color-red-500);}");
  });
});

describe("v1 — recipes (#20–#23)", () => {
  const badge = [{ name: "badge", part: "p:4", variant: { tone: { red: "text-color:red-900" } } }];

  test("full-emit: base + variant blocks with :where selectors (no source tokens)", async () => {
    const out = await css("", badge);
    expect(out).toContain(':where([data-scope="badge"][data-part="root"]){padding:calc(var(--spacing) * 4);}');
    expect(out).toContain(':where([data-scope="badge"][data-part="root"][data-tone="red"]){color:var(--color-red-900);}');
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
      recipes: [{ name: "badge", part: "text-color:red-900" }],
    });
    const out = (await gen.generate("text-color:red-500", { preflights: false, minify: true })).css;
    // recipe block appears before the default-layer utility
    expect(out.indexOf("data-scope")).toBeLessThan(out.indexOf(".text-color\\:red-500"));
  });
});

describe("modes (#16)", () => {
  test("default palette in :root + .dark override (class trigger)", async () => {
    const gen = await createGenerator({ presets: [presetStandard()] });
    const pf = (await gen.generate("bg-color:slate-950", { preflights: true, minify: true })).getLayer("preflights") ?? "";
    expect(pf).toContain(":where(:root)");
    expect(pf).toContain(":where(.dark)");
    expect(pf).toContain("--color-slate-950:oklch(24.1% 0.01 249.517)");
  });
});
