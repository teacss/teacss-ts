import { describe, expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial, shortcuts } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>, presetOfficial()] });
const css = async (token: string) => (await generator.generate(token, { preflights: false, minify: true })).css;
const body = (name: string) => {
  const entry = shortcuts.find((shortcut) => shortcut[0] === name);
  if (!entry) throw new Error(`Missing ${name}`);
  return entry[1] as string[];
};

describe("chevron centering", () => {
  const shift = "translate(calc((2px - var(--spacing) * 2) / 4),calc((2px - var(--spacing) * 2) / 4))";
  for (const direction of ["up", "down", "left", "right"]) {
    test(`chevron-${direction} shifts its rotated mark in its own frame`, async () => {
      const output = await css(`chevron-${direction}`);
      expect(output).toContain(`transform:${shift};`);
      expect(output).toContain("rotate:");
    });
  }

  test("collapse-chevron inherits the centering through its open rotation", async () => {
    expect(await css("collapse-chevron")).toContain("transform:translate(calc((2px - var(--spacing) * 2) / 4)");
  });
});

describe("breadcrumb separator centering", () => {
  test("shifts toward the visual centre and mirrors in RTL", async () => {
    const output = await css("breadcrumb-item");
    expect(output).toContain("transform:translate(calc((1.5px - var(--spacing) * 1.5) / 4),calc((var(--spacing) * 1.5 - 1.5px) / 4));");
    expect(output).toMatch(/:where\(:dir\(rtl\)\)[^{]*\{[^}]*transform:translate\(calc\(\(var\(--spacing\) \* 1\.5 - 1\.5px\) \/ 4\),calc\(\(var\(--spacing\) \* 1\.5 - 1\.5px\) \/ 4\)\)/u);
  });
});

describe("popover placement", () => {
  const modifiers = shortcuts.map((shortcut) => shortcut[0]).filter((name): name is string => typeof name === "string" && name.startsWith("popover-content--"));

  test("covers all twelve placements", () => {
    expect(modifiers).toHaveLength(12);
  });

  for (const name of modifiers) {
    test(`${name} resolves against the popover itself with an axis-only margin`, async () => {
      const tokens = body(name);
      const area = tokens.find((token) => token.startsWith("position-area:"))!;
      for (const keyword of area.replace("position-area:", "").replace(/[[\]]/gu, "").split("_")) expect(keyword).toMatch(/^(?:span-)?self-(?:block|inline)-(?:start|end)$/u);
      const axis = name.startsWith("popover-content--block") ? "block" : "inline";
      const cross = axis === "block" ? "inline" : "block";
      const output = await css(`popover-content ${name}`);
      // The doubled class outranks the base `m:2` and the UA `[popover]` margin:auto.
      expect(output).toContain(`.popover-content.${name}{margin-${axis}:calc(var(--spacing) * 2);margin-${cross}:0;}`);
    });
  }

  test("the base keeps its unplaced margin", () => {
    expect(body("popover-content")).toContain("m:2");
  });
});

describe("physical sheet edges", () => {
  const physical = { s: "l", e: "r", u: "t", n: "b" } as const;
  // The logical edges slide with an inline look that mirrors in RTL; in LTR it
  // is the plain physical translate.
  const ltrLook = { "look-offscreen-inline-end": "translate-x:100%", "look-offscreen-inline-start": "translate-x:-100%" } as const;
  const expandLook = (token: string) => token.replace(/^look-offscreen-inline-(?:end|start)/u, (look) => ltrLook[look as keyof typeof ltrLook]);
  const toPhysical = (token: string) => expandLook(token).replace(/^(i|border|p)-([sneu])([:-])/u, (_match, prefix: string, edge: keyof typeof physical, rest: string) => `${prefix}-${physical[edge]}${rest}`);
  const pairs = [
    ["sheet--top", "sheet--block-start"],
    ["sheet--right", "sheet--inline-end"],
    ["sheet--bottom", "sheet--block-end"],
    ["sheet--left", "sheet--inline-start"],
  ] as const;

  for (const [edge, logical] of pairs) {
    test(`${edge} matches ${logical} in LTR horizontal text without mirroring`, () => {
      const expected = body(logical)
        .filter((token) => !token.includes(":dir(rtl)"))
        .map(toPhysical)
        .sort();
      expect([...body(edge)].sort()).toEqual(expected);
      expect(body(edge).some((token) => token.includes("dir(rtl)"))).toBe(false);
    });
  }
});
