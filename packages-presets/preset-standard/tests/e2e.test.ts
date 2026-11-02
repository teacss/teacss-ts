import { describe, expect, test } from "bun:test";
import { createGenerator, diagnoseUnmatchedToken } from "@teacss/core";
import { presetStandard } from "../src/index";
import { themeRegion } from "./theme-css";

/**
 * End-to-end coverage of the current contract through the real preset.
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

// Only canonical palette steps 100…950 are accepted; two-digit steps are rejected.
describe("canonical color palette steps", () => {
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
    expect(await css("text-color:red-500@group-hover")).toBe("[data-css-group]:hover .text-color\\:red-500\\@group-hover{color:var(--color-red-500);}");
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

describe("condition grouping", () => {
  test("{p:4;text-color:red-500}@hover distributes @hover to each", async () => {
    const out = await css("{p:4;text-color:red-500}@hover");
    expect(out).toContain(".p\\:4\\@hover:hover{padding:calc(var(--spacing) * 4);}");
    expect(out).toContain(".text-color\\:red-500\\@hover:hover{color:var(--color-red-500);}");
  });
});

describe("preset `containers` option", () => {
  async function cssWith(input: string, containers?: Record<string, string>) {
    const gen = await createGenerator({ presets: [presetStandard({ containers })] });
    return (await gen.generate(input, { preflights: false, minify: true })).css;
  }

  test("default scale without the option: @container-sm -> 24rem", async () => {
    expect(await cssWith("d:flex@container-sm")).toBe("@container (min-width: 24rem){.d\\:flex\\@container-sm{display:flex;}}");
  });

  test("option overrides a default size: @container-sm -> 30rem", async () => {
    expect(await cssWith("d:flex@container-sm", { sm: "30rem" })).toBe("@container (min-width: 30rem){.d\\:flex\\@container-sm{display:flex;}}");
  });

  test("unnamed defaults survive the merge: @container-md stays 28rem", async () => {
    expect(await cssWith("d:flex@container-md", { sm: "30rem" })).toBe("@container (min-width: 28rem){.d\\:flex\\@container-md{display:flex;}}");
  });

  test("a custom name resolves for min and max forms", async () => {
    expect(await cssWith("d:flex@container-card", { card: "20rem" })).toBe("@container (min-width: 20rem){.d\\:flex\\@container-card{display:flex;}}");
    expect(await cssWith("d:flex@container-max-card", { card: "20rem" })).toBe("@container (max-width: 20rem){.d\\:flex\\@container-max-card{display:flex;}}");
  });

  test("an unconfigured name stays unmatched", async () => {
    expect(await cssWith("d:flex@container-card")).toBe("");
  });
});

describe("shortcut generation", () => {
  test("static shortcut compiles to a same-named class in the shortcuts layer", async () => {
    const gen = await createGenerator({ presets: [presetStandard()], shortcuts: { card: "p:4 bg-color:red-500" } });
    const res = await gen.generate("card", { preflights: false, minify: true });
    expect(res.getLayer("shortcuts")).toBe(".card{padding:calc(var(--spacing) * 4);background-color:var(--color-red-500);}");
  });
});

describe("color mode preflights", () => {
  test("default and dark palettes use root data-css-appearance selectors", async () => {
    const gen = await createGenerator({ presets: [presetStandard()] });
    const pf = (await gen.generate("bg-color:slate-950", { preflights: true, minify: true })).getLayer("preflights") ?? "";
    expect(themeRegion(pf, "html").body).toContain("--color-slate-950:oklch(24.1% 0.01 249.517)");
    expect(themeRegion(pf, 'html[data-css-appearance="dark"]').body).toContain("--color-slate-950:oklch(0.949 0.003 264.572)");
  });
});

describe("unmatched diagnostics against the real vocabulary", () => {
  // Core's own test for this contract builds an 8-rule toy generator, where no
  // short word has a neighbour. Standard declares ~1000 prefixes, which is the
  // condition the contract is actually about.
  const noise = [
    "word:word",
    "fix:later",
    "use:action",
    "type:string",
    "name:value",
    "state:open",
    "role:button",
    "lang:en",
    "let:item",
    "bind:value",
    "v-on:click",
    "xlink:href",
    "slot:content",
    "aria:label",
    "top:left",
    "min:max",
    "from:to",
    "src:image",
    "dir:ltr",
    "key:val",
    "id:main",
    "ref:node",
    "class:active",
    "style:none",
    "href:link",
    "rel:next",
    "for:input",
    "tag:div",
    "url:path",
    "node:fs",
    "bun:test",
    "todo:fixme",
    "step:one",
  ];

  test("unrelated word:word source text is never reported", async () => {
    const gen = await createGenerator({ presets: [presetStandard()], unmatched: "warn", warn: false });
    const result = await gen.generate(noise, { preflights: false });

    expect(result.diagnostics.unmatched.map((entry) => entry.token)).toEqual([]);
  });

  test("`unmatched: error` does not throw on that text", async () => {
    // The docs recommend this mode for CI, so a false positive fails a build.
    const gen = await createGenerator({ presets: [presetStandard()], unmatched: "error", warn: false });
    expect((await gen.generate(noise, { preflights: false })).css).toEqual("");
  });

  test("a real near-miss is still reported", async () => {
    const gen = await createGenerator({ presets: [presetStandard()], unmatched: "warn", warn: false });
    const result = await gen.generate(["ali:centr", "letter-spacng:1x"], { preflights: false });
    const byToken = new Map(result.diagnostics.unmatched.map((entry) => [entry.token, entry.suggestions]));

    expect(byToken.get("ali:centr")?.[0]).toEqual("ali:center");
    expect(byToken.get("letter-spacng:1x")?.[0]).toEqual("letter-spacing:1x");
  });

  test("direction prefixes are known", async () => {
    const tokens = ["p:4@hovr", "p:foo", "m-t:zz", "i-inline:zz", "scroll-m-x:zz", "overflow-clip-m-b:zz"];
    const gen = await createGenerator({ presets: [presetStandard()], unmatched: "warn", warn: false });
    const result = await gen.generate(tokens, { preflights: false });

    expect(result.diagnostics.unmatched.map((entry) => entry.token)).toEqual(tokens);
  });

  test("suggestions compile with the written importance and conditions", async () => {
    const gen = await createGenerator({ presets: [presetStandard()], unmatched: "warn", warn: false });
    // A whole-source scan also reads inline `style` attributes, so a CSS property name a prefix sets stays unreported.
    const result = await gen.generate(["d:flx@hover", "ali:centr!@md", "overscroll:zzz", "display:flex", "border-radius:4", "position:absolute", "width:10"], { preflights: false });

    expect(result.diagnostics.unmatched).toEqual([
      { token: "d:flx@hover", suggestions: ["d:flex@hover", "d:flow@hover"] },
      { token: "ali:centr!@md", suggestions: ["ali:center!@md"] },
      { token: "overscroll:zzz", suggestions: [] },
    ]);
    for (const { suggestions } of result.diagnostics.unmatched) {
      for (const suggestion of suggestions) expect([...(await gen.generate([suggestion], { preflights: false })).matched]).toEqual([suggestion]);
    }
  });

  test("a CSS property name in a class value suggests the prefix that sets it", async () => {
    const gen = await createGenerator({ presets: [presetStandard()] });
    const propertyPrefixes = await gen.propertyPrefixes();
    const cases: [string, string[]][] = [
      ["display:flex", ["d:flex"]],
      ["display:block@md", ["d:block@md"]],
      ["padding:4px", ["p:4px"]],
      ["border-radius:4", ["rd:4"]],
      ["position:absolute", ["pos:absolute"]],
      ["height:10", ["h:10"]],
      ["width:10", ["w:10"]],
      ["margin-top:4", ["m-t:4"]],
      ["padding-left:4", ["p-l:4"]],
      ["grid-template-rows:3", ["grid-rows:3"]],
      ["color:red-500", ["text-color:red-500"]],
    ];
    for (const [token, suggestions] of cases) {
      const compiled = new Set<string>();
      for (const suggestion of diagnoseUnmatchedToken(token, gen.config, { confirmedIntent: true, propertyPrefixes }) ?? []) {
        if ((await gen.generate([suggestion], { preflights: false })).matched.size) compiled.add(suggestion);
      }
      expect([...compiled].slice(0, 3)).toEqual(suggestions);
    }
  });
});
