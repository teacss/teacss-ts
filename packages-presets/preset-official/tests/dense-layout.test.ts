import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { shortcuts as officialShortcuts, presetOfficial } from "../src";

// Dense layout profile (docs/specs/dense-layout-profile.md §5, §6).
const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>, presetOfficial()] });
const shortcuts = new Map<string, string[]>(officialShortcuts.flatMap((entry) => (typeof entry[0] === "string" && Array.isArray(entry[1]) ? [[entry[0], entry[1].filter((token): token is string => typeof token === "string")]] : [])));

describe("dense layout geometry", () => {
  it("defaults table cells to a 32px row: 20px leading and 6px block padding", () => {
    const table = shortcuts.get("table") ?? [];
    expect(table).toContain("font-size:2x");
    expect(table).toContain("line-height:2x");
    expect(table).toContain("p-y:1.5@[:where(&)_:is(th,td)]");
    expect(table).toContain("p-x:3@[:where(&)_:is(th,td)]");
    expect(table).toContain("font-size:1x@[:where(&)_thead_th]");
  });

  const pairs = [
    ["btn", "btn--compact"],
    ["input", "input--compact"],
    ["input-shell", "input-shell--compact"],
    ["select", "select--compact"],
    ["tab", "tab--compact"],
    ["pagination-link", "pagination-link--compact"],
  ] as const;

  for (const [base, modifier] of pairs) {
    it(`${modifier} overrides every geometry property ${base} sets, in every media bucket`, async () => {
      const { css } = await generator.generate(`${base} ${modifier}`, { preflights: false });
      const losers: string[] = [];
      css.split(/@media[^{]*\{/).forEach((bucket, index) => {
        const rules = [...bucket.matchAll(/\.([a-z-]+)\{([^}]*)\}/g)].map((match) => ({
          name: match[1],
          props: match[2]
            .split(";")
            .filter(Boolean)
            .map((declaration) => declaration.split(":")[0]),
          at: match.index ?? 0,
        }));
        for (const rule of rules.filter((candidate) => candidate.name === modifier)) {
          for (const prop of rule.props) if (rules.some((other) => other.name === base && other.at > rule.at && other.props.includes(prop))) losers.push(`${index}:${prop}`);
        }
      });
      expect(losers).toEqual([]);
      expect(css).toMatch(/(min-block-size|min-height|height):calc\(var\(--spacing\) \* 6\)/);
    });
  }

  it("groups Official radii into controls (2x), small parts (1x) and surfaces (4x)", () => {
    const radius = (name: string) => (shortcuts.get(name) ?? []).find((token) => /^rd:\dx$/.test(token));
    for (const name of ["control-base", "field-base", "select", "tab", "pagination-link", "otp-slot", "list-row"]) expect({ name, radius: radius(name) }).toEqual({ name, radius: "rd:2x" });
    for (const name of ["badge", "kbd", "tree-row", "listbox-option"]) expect({ name, radius: radius(name) }).toEqual({ name, radius: "rd:1x" });
    // Concentric: a 6px tab-list around 4px tabs inset by 2px.
    expect(radius("tab-list")).toBe("rd:3x");
    expect((shortcuts.get("tab-list") ?? []).includes("p:0.5")).toBe(true);
    // join's outer corners match the 4px controls it joins.
    expect((shortcuts.get("join") ?? []).filter((token) => /^rd-[se]:/.test(token) && !token.startsWith("rd-s:0") && !token.startsWith("rd-e:0")).every((token) => token.startsWith("rd-s:2x") || token.startsWith("rd-e:2x"))).toBe(true);
    for (const name of ["surface-card", "surface-panel", "surface-popup", "tab-content", "popover-content"]) expect({ name, radius: radius(name) }).toEqual({ name, radius: "rd:4x" });
  });

  it("pulls input-affix to the compact shell's 8px padding", async () => {
    const { css } = await generator.generate("input-shell input-shell--compact input-affix", { preflights: false });
    const at = (needle: string) => css.indexOf(needle);
    expect(css).toContain(":where(.input-shell--compact)>.input-affix:first-child{margin-inline-start:calc(var(--spacing) * -2);margin-inline-end:calc(var(--spacing) * 2);}");
    expect(css).toContain(":where(.input-shell--compact)>.input-affix:last-child{margin-inline-start:calc(var(--spacing) * 2);margin-inline-end:calc(var(--spacing) * -2);}");
    // Equal specificity (0,2,0); the compact rules must come later.
    expect(at(":where(.input-shell--compact)>.input-affix:first-child")).toBeGreaterThan(at("\n.input-affix:first-child{"));
  });

  it("scales every radius through the --T-radius-factor root knob", async () => {
    const full = await createGenerator<Theme>({ presets: [presetStandard({ preflight: true }) as unknown as Preset<Theme>, presetOfficial()] });
    const { css } = await full.generate("$T-radius-factor:0.5 btn");
    expect(css).toContain("--T-radius-factor:0.5;");
    expect(css).toContain("--radius-2x:calc(0.25rem * var(--T-radius-factor,1));");
    expect(css).not.toMatch(/var\(--radius-factor/);
  });
});
