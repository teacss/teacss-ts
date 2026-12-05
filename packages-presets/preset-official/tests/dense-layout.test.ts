import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { shortcuts as officialShortcuts, presetOfficial } from "../src";

// Dense layout profile (teacss-rs docs/specs/v20.1-dense-layout-profile.md §5, §6).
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

  // Density is context (teacss-rs docs/specs/v22.1-official-looks-modifiers-density.md §5):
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

  it("gives each Official role its radius step and derives nested corners (teacss-rs v37.1)", () => {
    // A component may take its radius from a composed surface.
    const radius = (name: string): string | undefined => {
      const tokens = shortcuts.get(name) ?? [];
      return (
        tokens.find((token) => /^rd:(?:0|\dx|\[[^\]]+\])$/.test(token)) ??
        tokens
          .filter((token) => token.startsWith("surface-"))
          .map(radius)
          .find(Boolean)
      );
    };
    const derived = "rd:[calc(var(--radius-4x)_-_var(--spacing)_-_1px)]";
    const roles: Record<string, string[]> = {
      "rd:1x": ["badge", "kbd", "checkbox", "link", "breadcrumb-link", "skeleton", "table-sort", "tree-row", "treegrid-toggle", "mockup-code-language"],
      "rd:3x": ["control-base", "field-base", "select", "file-input", "color-input", "otp", "otp-input", "otp-slot", "pagination-link", "calendar-day", "dock-item", "navbar-brand", "list-row", "list-media--icon", "list-media--image", "join-text", "surface-tooltip"],
      "rd:4x": ["surface-panel", "surface-menu", "surface-dialog", "tab-list", "tab-content", "modal", "collapse", "chat-bubble", "mockup-code", "popover-content"],
      "rd:6x": ["surface-fullscreen"],
      [derived]: ["menu-action", "listbox-option", "tab"],
    };
    for (const [expected, names] of Object.entries(roles)) for (const name of names) expect({ name, radius: radius(name) }).toEqual({ name, radius: expected });
    for (const outer of ["dropdown-panel", "listbox", "toolbar", "tab-list", "menu"]) expect({ outer, padding: (shortcuts.get(outer) ?? []).find((token) => /^p:\d/.test(token)) }).toEqual({ outer, padding: "p:1" });
    for (const parent of ["toolbar", "toolbar-group"]) expect(shortcuts.get(parent)).toContain(`${derived}@[&>*]`);
    expect(shortcuts.get("color-input")).toContain("rd:[calc(var(--radius-3x)_-_var(--spacing)_-_1px)]@[&::-webkit-color-swatch]");
    expect(shortcuts.get("color-input")).toContain("rd:[calc(var(--radius-3x)_-_var(--spacing)_-_1px)]@[&::-moz-color-swatch]");
    const joinRadii = [...(shortcuts.get("join") ?? []), ...(shortcuts.get("join--block") ?? [])].filter((token) => /^rd-/.test(token));
    expect(joinRadii.filter((token) => /^rd-[seun]:/.test(token)).every((token) => /^rd-[seun]:0@/.test(token))).toBe(true);
    expect(joinRadii.filter((token) => !/^rd-[seun]:/.test(token)).map((token) => token.split("@")[0])).toEqual(["rd-se:3x", "rd-es:3x"]);
  });

  it("pulls input-affix by the same inline padding the shell uses", async () => {
    const { css } = await generator.generate("input-affix", { preflights: false });
    const inset = "var(--teacss-official-control-p-inline,calc(var(--spacing) * 3))";
    expect(css).toContain(`.input-affix:first-child{margin-inline-start:calc(${inset} * -1);margin-inline-end:${inset};}`);
    expect(css).toContain(`.input-affix:last-child{margin-inline-start:${inset};margin-inline-end:calc(${inset} * -1);}`);
  });

  it("reads radii from the literal --radius-* scale, with no radius factor", async () => {
    const full = await createGenerator<Theme>({ presets: [presetStandard({ preflight: true }) as unknown as Preset<Theme>, presetOfficial()] });
    const { css } = await full.generate("btn menu-action");
    expect(css).toContain("--radius-3x:0.375rem;");
    expect(css).toContain("--radius-4x:0.5rem;");
    expect(css).toContain("border-radius:calc(var(--radius-4x) - var(--spacing) - 1px)");
    expect(css).not.toContain("radius-factor");
  });
});
