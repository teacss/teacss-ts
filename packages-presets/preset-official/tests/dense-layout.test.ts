import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { shortcuts as officialShortcuts, presetOfficial } from "../src";

// Dense layout profile (teacss-rs notes/specs/v20.1-dense-layout-profile.md §5, §6).
const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>, presetOfficial()] });
const shortcuts = new Map<string, string[]>(officialShortcuts.flatMap((entry) => (typeof entry[0] === "string" && Array.isArray(entry[1]) ? [[entry[0], entry[1].filter((token): token is string => typeof token === "string")]] : [])));

describe("dense layout geometry", () => {
  it("floors table cells at a 32px row plus its line, with 4px block padding", () => {
    const table = shortcuts.get("table") ?? [];
    expect(table).toContain("font-size:2x");
    expect(table).toContain("line-height:2x");
    expect(table).toContain("p-y:1@[:where(&)_:is(th,td)]");
    expect(table).toContain("h:[calc(var(--spacing)*8_+_1px)]@[:where(&)_:is(th,td)]");
    expect(table).toContain("p-x:3@[:where(&)_:is(th,td)]");
    expect(table).toContain("font-size:1x@[:where(&)_thead_th]");
  });

  // Density is context (teacss-rs notes/specs/v22.1-official-looks-modifiers-density.md §5):
  // every density-sensitive declaration of a control reads a control property,
  // so a `compact` ancestor or the control itself switches all of them.
  // Gap is density-driven on btn only: the shell and tab gaps never changed when compact.
  const densityProperties = /^(?:min-block-size|min-height|height|min-width|padding-inline|padding-block|padding-inline-start|padding-left|padding-right|padding-top|padding-bottom|font-size|line-height)$/u;
  for (const control of ["btn", "input", "input-shell", "select", "tab", "pagination-link"]) {
    it(`${control} reads every density-sensitive declaration from the control properties, in every media bucket`, async () => {
      const { css } = await generator.generate(control, { preflights: false });
      const literal: string[] = [];
      for (const rule of css.matchAll(new RegExp(`\\.${control}\\{([^}]*)\\}`, "gu"))) {
        for (const declaration of (rule[1] ?? "").split(";").filter(Boolean)) {
          const [property, ...value] = declaration.split(":");
          if (densityProperties.test(property ?? "") && !value.join(":").includes("var(--teacss-official-control-")) literal.push(declaration);
        }
      }
      expect(literal).toEqual([]);
      expect(css).toMatch(/(?:min-block-size|min-height|height):var\(--teacss-official-control-size,calc\(var\(--spacing\) \* 9\)\)/u);
    });
  }

  // teacss-rs #632: `textarea` keeps its own 20-unit minimum.
  for (const control of ["field-base", "input-shell--grid", "file-input"]) {
    it(`${control} sizes its text controls from the control properties`, () => {
      const literal = (shortcuts.get(control) ?? []).filter((token) => !token.includes("textarea") && ((token.startsWith("min-block-size:") && !token.includes("--teacss-official-control-size")) || (token.startsWith("p-block:") && !token.includes("--teacss-official-control-p-block"))));
      expect(literal).toEqual([]);
    });
  }

  it("narrows the button gap with density", async () => {
    const { css } = await generator.generate("btn", { preflights: false });
    expect(css).toContain("gap:var(--teacss-official-control-gap,calc(var(--spacing) * 2))");
  });

  it("sets 24px controls with 14/20 text through the compact context", async () => {
    const { css } = await generator.generate("compact", { preflights: false, minify: true });
    expect(css).toBe(
      ".compact{--teacss-official-control-size:calc(var(--spacing) * 6);--teacss-official-control-p-inline:calc(var(--spacing) * 2);--teacss-official-control-p-block:0px;--teacss-official-control-gap:calc(var(--spacing) * 1.5);--teacss-official-control-font-size:var(--font-size-2x);--teacss-official-control-line-height:var(--line-height-2x);}",
    );
  });

  it("groups Official radii into controls (2x), small parts (1x) and surfaces (4x)", () => {
    // A component may take its radius from a composed surface.
    const radius = (name: string): string | undefined => {
      const tokens = shortcuts.get(name) ?? [];
      return (
        tokens.find((token) => /^rd:\dx$/.test(token)) ??
        tokens
          .filter((token) => token.startsWith("material-"))
          .map(radius)
          .find(Boolean)
      );
    };
    for (const name of ["control-base", "field-base", "select", "tab", "dock-item", "pagination-link", "otp-slot", "list-row"]) expect({ name, radius: radius(name) }).toEqual({ name, radius: "rd:2x" });
    for (const name of ["badge", "kbd", "tree-row"]) expect({ name, radius: radius(name) }).toEqual({ name, radius: "rd:1x" });
    // Popup rows sit in an 8px panel with 4px padding, so they are 4px controls (v10 R2, R3).
    for (const name of ["menu-action", "listbox-option"]) expect({ name, radius: radius(name) }).toEqual({ name, radius: "rd:2x" });
    for (const [outer, inner] of [
      ["dropdown-panel", "menu-action"],
      ["listbox", "listbox-option"],
      ["toolbar", "control-base"],
    ]) {
      expect({ outer, padding: (shortcuts.get(outer) ?? []).find((token) => /^p:\d/.test(token)) }).toEqual({ outer, padding: "p:1" });
      expect({ inner, radius: radius(inner) }).toEqual({ inner, radius: "rd:2x" });
    }
    // The tab-list inset holds an edge tab's 4px focus ring, so it is 4px
    // rather than the 2px a concentric 6px corner around 4px tabs would ask for.
    expect(radius("tab-list")).toBe("rd:3x");
    expect((shortcuts.get("tab-list") ?? []).includes("p:1")).toBe(true);
    // join's outer corners match the 4px controls it joins.
    expect((shortcuts.get("join") ?? []).filter((token) => /^rd-[se]:/.test(token) && !token.startsWith("rd-s:0") && !token.startsWith("rd-e:0")).every((token) => token.startsWith("rd-s:2x") || token.startsWith("rd-e:2x"))).toBe(true);
    for (const name of ["material-surface", "material-menu", "tab-content", "popover-content"]) expect({ name, radius: radius(name) }).toEqual({ name, radius: "rd:4x" });
  });

  it("pulls input-affix by the same inline padding the shell uses", async () => {
    const { css } = await generator.generate("input-affix", { preflights: false });
    const inset = "var(--teacss-official-control-p-inline,calc(var(--spacing) * 3))";
    expect(css).toContain(`.input-affix:first-child{margin-inline-start:calc(${inset} * -1);margin-inline-end:${inset};}`);
    expect(css).toContain(`.input-affix:last-child{margin-inline-start:${inset};margin-inline-end:calc(${inset} * -1);}`);
  });

  it("scales every radius through the --T-radius-factor root knob", async () => {
    const full = await createGenerator<Theme>({ presets: [presetStandard({ preflight: true }) as unknown as Preset<Theme>, presetOfficial()] });
    const { css } = await full.generate("$T-radius-factor:0.5 btn");
    expect(css).toContain("--T-radius-factor:0.5;");
    expect(css).toContain("--radius-2x:calc(0.25rem * var(--T-radius-factor,1));");
    expect(css).not.toMatch(/var\(--radius-factor/);
  });
});
