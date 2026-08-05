import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { categories } from "../../../stories/_vocab/categories";
import { presetStandard } from "../src";

// Every property prefix must accept the escape hatch — `[…]` or `$var` — so a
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
  "sr",
  "font-smoothing",
  // Composed engines: child-selector CSS variable, `span N` composition.
  "divide-style",
  "grid-column-span",
  "grid-row-span",
]);

const HATCH_PAYLOADS = ["[a]", "[1px]", "[1s]", "[red]", "[45deg]", "[1]", "$x"];

const generator = await createGenerator({ presets: [presetStandard()] });

async function acceptsAnyHatchPayload(prefix: string): Promise<boolean> {
  for (const payload of HATCH_PAYLOADS) {
    const result = await generator.generate([`${prefix}:${payload}`], { preflights: false, minify: true });
    if (String(result.css ?? "").includes("{")) return true;
  }
  return false;
}

describe("escape hatch sweep", () => {
  it("every vocabulary prefix accepts a bracket or variable value, or is a documented composed exclusion", async () => {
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
      const hatch = await acceptsAnyHatchPayload(prefix);
      if (!hatch && !EXCLUDED_COMPOSED_PREFIXES.has(prefix)) missing.push(prefix);
      if (hatch && EXCLUDED_COMPOSED_PREFIXES.has(prefix)) staleExclusions.push(prefix);
    }

    expect(missing).toEqual([]);
    expect(staleExclusions).toEqual([]);
  }, 60_000);
});

describe("escape hatch direct rules", () => {
  const cases: ReadonlyArray<readonly [token: string, css: string]> = [
    ["position-vis:[anchors-visible]", ".position-vis\\:\\[anchors-visible\\]{position-visibility:anchors-visible;}"],
    ["box-sizing:[content-box]", ".box-sizing\\:\\[content-box\\]{box-sizing:content-box;}"],
    ["position:[sticky]", ".position\\:\\[sticky\\]{position:sticky;}"],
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
    ["position:$mode", ".position\\:\\$mode{position:var(--mode);}"],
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
