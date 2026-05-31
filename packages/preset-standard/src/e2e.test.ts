import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "./index";

/**
 * #26 — end-to-end suite locking the v0 + v1 contract through the real preset.
 * Exercises the full pipeline (extract → group → variants/@ axis → rules →
 * layers) so a regression anywhere surfaces here.
 */

async function css(input: string) {
  const gen = await createGenerator({ presets: [presetStandard()] });
  return (await gen.generate(input, { preflights: false, minify: true })).css;
}

describe("v0 — utilities & values", () => {
  test("scale: p:4 → calc(var(--spacing) * 4)", async () => {
    expect(await css("p:4")).toBe(".p\\:4{padding:calc(var(--spacing) * 4);}");
  });
  test("value-side negative: m:-4", async () => {
    expect(await css("m:-4")).toBe(".m\\:-4{margin:calc(var(--spacing) * -4);}");
  });
  test("palette color: bg:red-06 → var(--color-red-06)", async () => {
    expect(await css("bg:red-06")).toBe(".bg\\:red-06{background-color:var(--color-red-06);}");
  });
  test("opacity after color: bg:red-06/50 → color-mix", async () => {
    expect(await css("bg:red-06/50")).toBe(".bg\\:red-06\\/50{background-color:color-mix(in srgb, var(--color-red-06) 50%, transparent);}");
  });
  test("$ theme variable define: $size:2.5rem → --size", async () => {
    expect(await css("$size:2.5rem")).toBe(".\\$size\\:2\\.5rem{--size:2.5rem;}");
  });
});

describe("v0 — @ condition axis", () => {
  test("pseudo: c:red-06@hover", async () => {
    expect(await css("c:red-06@hover")).toBe(".c\\:red-06\\@hover:hover{color:var(--color-red-06);}");
  });
  test("breakpoint at-rule: p:4@md", async () => {
    expect(await css("p:4@md")).toBe("@media (min-width: 48rem){.p\\:4\\@md{padding:calc(var(--spacing) * 4);}}");
  });
  test("relational: c:red-06@group-hover", async () => {
    expect(await css("c:red-06@group-hover")).toBe(".group:hover .c\\:red-06\\@group-hover{color:var(--color-red-06);}");
  });
  test("NOT: c:red-06@!disabled", async () => {
    expect(await css("c:red-06@!disabled")).toBe(".c\\:red-06\\@\\!disabled:not(:disabled){color:var(--color-red-06);}");
  });
});

describe("v0 — grouping (#24)", () => {
  test("{p:4;c:red-06}@hover distributes @hover to each", async () => {
    const out = await css("{p:4;c:red-06}@hover");
    expect(out).toContain(".p\\:4\\@hover:hover{padding:calc(var(--spacing) * 4);}");
    expect(out).toContain(".c\\:red-06\\@hover:hover{color:var(--color-red-06);}");
  });
});

describe("v1 — shortcuts (#18)", () => {
  test("static shortcut compiles to a same-named class in the shortcuts layer", async () => {
    const gen = await createGenerator({ presets: [presetStandard()], shortcuts: { card: "p:4 bg:red-06" } });
    const res = await gen.generate("card", { preflights: false, minify: true });
    expect(res.getLayer("shortcuts")).toBe(".card{padding:calc(var(--spacing) * 4);background-color:var(--color-red-06);}");
  });
});

describe("modes (#16)", () => {
  test("default palette in :root + .dark override (class trigger)", async () => {
    const gen = await createGenerator({ presets: [presetStandard()] });
    const pf = (await gen.generate("bg:slate-12", { preflights: true, minify: true })).getLayer("preflights") ?? "";
    expect(pf).toContain(":where(:root)");
    expect(pf).toContain(":where(.dark)");
    expect(pf).toContain("--color-slate-12:#11181c");
  });
});
