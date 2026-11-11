import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { categories } from "../../../stories/standard/_vocab/categories";
import { presetStandard } from "../src";

// Every property prefix must accept both escape hatches — `[…]` and `$var` — so a
// stale keyword table can never make correct CSS unwritable. Composed engines
// whose value feeds a typed slot are consciously excluded below; adding a new
// prefix without a hatch (or an exclusion here) fails this sweep.
const EXCLUDED_COMPOSED_PREFIXES = new Set([
  // Gradient stop shorthands compose color + position into typed slots.
  ...["bg-g", "border-g", "mask-g"].flatMap((family) => [family, ...Array.from({ length: 9 }, (_, i) => `${family}-${i + 1}`)]),
  ...Array.from({ length: 9 }, (_, i) => `g-${i + 1}`),
  ...["linear", "radial", "conic"].flatMap((kind) => Array.from({ length: 9 }, (_, i) => `mask-g-${kind}-${i + 1}`)),
  // Multi-declaration utility bundles with no single property slot.
  "reset",
  "font-smoothing",
  // Composed engines: `span N` composition.
  "grid-column-span",
  "grid-row-span",
]);

// teacss-rs: `line-clamp:none` resets the clamp alone, while the bracket feeds the
// integer of the clamp bundle, so `[none]` stays unmatched on both engines.
const BARE_ONLY_BRACKETS = ["line-clamp:[none]"];

const BRACKET_PAYLOADS = ["[var(--x)]", "[a]", "[1px]", "[1s]", "[red]", "[45deg]", "[1]"];

const generator = await createGenerator({ presets: [presetStandard()] });

async function acceptsBracketPayload(prefix: string): Promise<boolean> {
  for (const payload of BRACKET_PAYLOADS) {
    const result = await generator.generate([`${prefix}:${payload}`], { preflights: false, minify: true });
    if (String(result.css ?? "").includes("{")) return true;
  }
  return false;
}

describe("escape hatch sweep", () => {
  it("every vocabulary prefix accepts bracket and variable values independently, or is a documented composed exclusion", async () => {
    const prefixes = new Set<string>();
    for (const groups of Object.values(categories)) {
      for (const group of groups) {
        if ("bare" in group && group.bare) continue;
        for (const prefix of ("prefixes" in group ? group.prefixes : undefined) ?? []) prefixes.add(prefix);
      }
    }
    expect(prefixes.size > 900).toEqual(true);

    const missing: string[] = [];
    const staleExclusions: string[] = [];
    for (const prefix of [...prefixes].sort()) {
      const bracket = await acceptsBracketPayload(prefix);
      const variable = (await generator.generate([`${prefix}:$x`], { preflights: false })).matched.has(`${prefix}:$x`);
      if (!EXCLUDED_COMPOSED_PREFIXES.has(prefix)) {
        if (!bracket) missing.push(`${prefix}:[]`);
        if (!variable) missing.push(`${prefix}:$x`);
      }
      if ((bracket || variable) && EXCLUDED_COMPOSED_PREFIXES.has(prefix)) staleExclusions.push(prefix);
    }

    expect(missing).toEqual([]);
    expect(staleExclusions).toEqual([]);
  }, 60_000);

  it("brackets are never narrower than the accepted bare spelling of the same value", async () => {
    const simpleValue = /^[a-z][a-z0-9-]*$/i;
    const narrower: string[] = [];
    for (const groups of Object.values(categories)) {
      for (const group of groups) {
        if (("bare" in group && group.bare) || !("prefixes" in group)) continue;
        for (const prefix of group.prefixes ?? []) {
          if (EXCLUDED_COMPOSED_PREFIXES.has(prefix)) continue;
          const sample = (group.values as readonly string[]).find((value) => simpleValue.test(value));
          if (sample == null) continue;
          const bare = await generator.generate([`${prefix}:${sample}`], { preflights: false, minify: true });
          if (!String(bare.css ?? "").includes("{")) continue;
          const bracket = await generator.generate([`${prefix}:[${sample}]`], { preflights: false, minify: true });
          if (!String(bracket.css ?? "").includes("{")) narrower.push(`${prefix}:[${sample}]`);
        }
      }
    }
    expect(narrower).toEqual(BARE_ONLY_BRACKETS);
  }, 60_000);

  it("no custom-property slot prefix matches a CSS-wide keyword", async () => {
    const slotGlobals: string[] = [];
    for (const groups of Object.values(categories)) {
      for (const group of groups) {
        if (("bare" in group && group.bare) || !("prefixes" in group)) continue;
        for (const prefix of group.prefixes ?? []) {
          const result = await generator.generate([`${prefix}:inherit`], { preflights: false, minify: true });
          if (/--T-[\w-]*:\s*inherit/.test(String(result.css ?? ""))) slotGlobals.push(`${prefix}:inherit`);
        }
      }
    }
    expect(slotGlobals).toEqual([]);
  }, 60_000);
});

describe("escape hatch direct rules", () => {
  const cases: ReadonlyArray<readonly [token: string, css: string]> = [
    ["position-vis:[anchors-visible]", ".position-vis\\:\\[anchors-visible\\]{position-visibility:anchors-visible;}"],
    ["box-sizing:[content-box]", ".box-sizing\\:\\[content-box\\]{box-sizing:content-box;}"],
    ["pos:[sticky]", ".pos\\:\\[sticky\\]{position:sticky;}"],
    ["float:[inline-start]", ".float\\:\\[inline-start\\]{float:inline-start;}"],
    ["clear:[both]", ".clear\\:\\[both\\]{clear:both;}"],
    ["vis:[collapse]", ".vis\\:\\[collapse\\]{visibility:collapse;}"],
    ["isolation:[isolate]", ".isolation\\:\\[isolate\\]{isolation:isolate;}"],
    ["flex-direction:[row-reverse]", ".flex-direction\\:\\[row-reverse\\]{flex-direction:row-reverse;}"],
    ["flex-wrap:[wrap-reverse]", ".flex-wrap\\:\\[wrap-reverse\\]{flex-wrap:wrap-reverse;}"],
    ["grid-auto-flow:[row_dense]", ".grid-auto-flow\\:\\[row_dense\\]{grid-auto-flow:row dense;}"],
    ["break-before:[avoid-page]", ".break-before\\:\\[avoid-page\\]{break-before:avoid-page;}"],
    ["break-after:[recto]", ".break-after\\:\\[recto\\]{break-after:recto;}"],
    ["break-inside:[avoid-column]", ".break-inside\\:\\[avoid-column\\]{break-inside:avoid-column;}"],
    ["box-decoration-break:[clone]", ".box-decoration-break\\:\\[clone\\]{box-decoration-break:clone;}"],
    ["pos:$mode", ".pos\\:\\$mode{position:var(--mode);}"],
  ];

  for (const [token, css] of cases) {
    it(`emits ${token}`, async () => {
      const result = await generator.generate([token], { preflights: false, minify: true });
      expect(String(result.css ?? "")).toEqual(css);
    });
  }

  it("still rejects malformed hatch values", async () => {
    for (const token of ["position-vis:[]", "position-vis:[a(b]", "box-sizing:[]"]) {
      const result = await generator.generate([token], { preflights: false, minify: true });
      expect(String(result.css ?? "")).toEqual("");
    }
  });
});
