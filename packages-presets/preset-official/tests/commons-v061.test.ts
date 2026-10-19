import { describe, expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial, shortcuts } from "../src";
import type { CustomShortcut } from "../src/types";

// The approved public contract, independent of the registered source arrays.
const expectedCommons = {
  "stack-row": ["d:flex", "flex-direction:row", "ali:center"],
  "stack-row-inline": ["d:inline-flex", "flex-direction:row", "ali:center"],
  "stack-column": ["d:flex", "flex-direction:column"],
  "center-flex": ["d:flex", "ali:center", "juc:center"],
  "center-flex-inline": ["d:inline-flex", "ali:center", "juc:center"],
  "center-grid": ["d:grid", "pli:center"],
  "fill-flex": ["flex:1", "min-inline-size:0", "min-block-size:0"],
  "fill-absolute": ["pos:absolute", "i:0"],
  "fill-fixed": ["pos:fixed", "i:0"],
  "scroll-x": ["min-w:0", "overflow-x:auto", "overscroll-behavior-x:contain"],
  "scroll-y": ["min-h:0", "overflow-y:auto", "overscroll-behavior-y:contain"],
  "scroll-inline": ["min-inline-size:0", "overflow-inline:auto", "overscroll-behavior-inline:contain"],
  "scroll-block": ["min-block-size:0", "overflow-block:auto", "overscroll-behavior-block:contain"],
  "media-cover": ["d:block", "size:100%", "object-fit:cover"],
  "media-contain": ["d:block", "size:100%", "object-fit:contain"],
  "media-fluid": ["d:block", "inline-size:100%", "block-size:auto"],
  "content-wrap": ["min-inline-size:0", "overflow-wrap:anywhere"],
  "content-inline-bounds": ["min-inline-size:0", "max-inline-size:100%"],
  "material-surface": ["bg-color:neutral-100", "border-width:1", "border-color:neutral-500", "border-color:transparent@surface-layered", "rd:4x"],
  "material-sunken": ["bg-color:neutral-150", "border-width:1", "border-color:transparent"],
  "material-tooltip": ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@dark", "shadow:2x", "rd:2x"],
  "material-menu": ["bg-color:neutral-100", "border-width:1", "border-color:neutral-500", "shadow:4x", "rd:4x"],
  "material-dialog": ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@dark", "shadow:5x", "rd:4x"],
  "material-fullscreen": ["bg-color:neutral-100", "border-width:1", "border-color:transparent", "border-color:neutral-500@dark", "shadow:6x", "rd:6x"],
};

const zero = "calc(var(--spacing)*0)";
const expectedDeclarations: Record<string, Record<string, string>> = {
  "stack-row": { display: "flex", "flex-direction": "row", "align-items": "center" },
  "stack-row-inline": { display: "inline-flex", "flex-direction": "row", "align-items": "center" },
  "stack-column": { display: "flex", "flex-direction": "column" },
  "center-flex": { display: "flex", "align-items": "center", "justify-content": "center" },
  "center-flex-inline": { display: "inline-flex", "align-items": "center", "justify-content": "center" },
  "center-grid": { display: "grid", "place-items": "center" },
  "fill-flex": { flex: "1 1 0%", "min-inline-size": zero, "min-block-size": zero },
  "fill-absolute": { position: "absolute", inset: "0" },
  "fill-fixed": { position: "fixed", inset: "0" },
  "scroll-x": { "min-width": zero, "overflow-x": "auto", "overscroll-behavior-x": "contain" },
  "scroll-y": { "min-height": zero, "overflow-y": "auto", "overscroll-behavior-y": "contain" },
  "scroll-inline": { "min-inline-size": zero, "overflow-inline": "auto", "overscroll-behavior-inline": "contain" },
  "scroll-block": { "min-block-size": zero, "overflow-block": "auto", "overscroll-behavior-block": "contain" },
  "media-cover": { display: "block", "inline-size": "100%", "block-size": "100%", "object-fit": "cover" },
  "media-contain": { display: "block", "inline-size": "100%", "block-size": "100%", "object-fit": "contain" },
  "media-fluid": { display: "block", "inline-size": "100%", "block-size": "auto" },
  "content-wrap": { "min-inline-size": zero, "overflow-wrap": "anywhere" },
  "content-inline-bounds": { "min-inline-size": zero, "max-inline-size": "100%" },
  "material-sunken": { "background-color": "var(--color-neutral-150)", "border-color": "transparent", "border-width": "1px" },
};

function declarationList(css: string): [string, string, boolean][] {
  const declarations: [string, string, boolean][] = [];
  walk(parse(css), {
    visit: "Rule",
    enter(rule) {
      rule.block.children.forEach((entry) => {
        if (entry.type === "Declaration") declarations.push([entry.property, generate(entry.value), !!entry.important]);
      });
    },
  });
  return declarations;
}

const extractedComponents: Record<string, (keyof typeof expectedCommons)[]> = {
  alert: ["material-surface"],
  "avatar-fallback": ["fill-absolute"],
  calendar: ["material-surface"],
  card: ["material-surface"],
  "card-overlay": ["fill-absolute"],
  "checkbox-indicator": ["fill-absolute"],
  "checkbox-indicator-mixed": ["fill-absolute"],
  "field-row": ["content-wrap"],
  dropzone: ["center-grid", "material-surface"],
  "dropzone-input": ["fill-absolute"],
  hero: ["center-grid"],
  "hero-content": ["content-wrap"],
  "hero-decoration": ["fill-absolute"],
  "list-content": ["content-wrap"],
  "mockup-code": ["material-sunken"],
  "mockup-code-title": ["content-wrap"],
  modal: ["material-dialog", "fill-fixed"],
  "stat-group": ["material-surface"],
  "step-content": ["content-wrap"],
  "timeline-box": ["material-surface"],
  toolbar: ["material-sunken"],
  "tree-label": ["content-wrap"],
};

const names = Object.keys(expectedCommons);
const source = new Map(shortcuts.map(([name, body]) => [name, body]));

function expandExtractedLeaves(entries: CustomShortcut[]): CustomShortcut[] {
  return entries.map((entry) => {
    const [name, body, meta] = entry;
    if (typeof name !== "string" || !(name in extractedComponents) || !Array.isArray(body)) return entry;
    return [name, body.flatMap((token) => (typeof token === "string" && token in expectedCommons ? expectedCommons[token as keyof typeof expectedCommons] : [token])), meta];
  });
}

describe("0.6.1 Official commons contract", () => {
  test("registers precisely the approved leaves and resolves every dependency", async () => {
    expect(names).toHaveLength(24);
    const generator = await createGenerator({ presets: [presetStandard()] });
    for (const [name, leaves] of Object.entries(expectedCommons)) {
      expect(source.get(name)).toEqual(leaves);
      const { matched, css } = await generator.generate(leaves.join(" "), { preflights: false });
      expect(matched).toEqual(new Set(leaves));
      expect(css.length).toBeGreaterThan(0);
    }
    expect((await generator.generate(names.join(" "), { preflights: false })).matched).toEqual(new Set());
  });

  test("generates the complete CSS for every public composition", async () => {
    const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
    for (const [name, expected] of Object.entries(expectedDeclarations)) {
      const { css } = await generator.generate(name, { preflights: false });
      expect(declarationList(css).sort()).toEqual(
        Object.entries(expected)
          .map(([property, value]): [string, string, boolean] => [property, value, false])
          .sort(),
      );
    }
    for (const name of ["material-menu", "material-dialog"]) {
      const { css } = await generator.generate(name, { preflights: false });
      const actual = Object.fromEntries(declarationList(css).map(([property, value]) => [property, value]));
      expect(Object.keys(actual).sort()).toEqual(["background-color", "border-color", "border-width", "border-radius", "--T-shadow", "box-shadow"].sort());
      expect(actual["border-width"]).toBe("1px");
      expect(actual["border-radius"]).toBe("var(--radius-4x)");
      expect(actual["background-color"]).toBe("var(--color-neutral-100)");
      expect(actual["border-color"]).toBe("var(--color-neutral-500)");
      expect(actual["--T-shadow"]).toContain("var(--T-shadow-color,");
      for (const slot of ["--T-inset-shadow", "--T-inset-shadow-outline-shadow", "--T-shadow-outline-shadow", "--T-shadow"]) expect(actual["box-shadow"]).toContain(`var(${slot},`);
      expect(css).toContain('@property --T-shadow{syntax:"*";inherits:false;}');
      expect(css).toContain('@property --T-shadow-color{syntax:"*";inherits:false;}');
    }
  });

  test("keeps nested inline modes to one display declaration with outer conditions and importance", async () => {
    for (const name of ["stack-row-inline", "center-flex-inline"]) {
      const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()], shortcuts: [["wrapper", [name]]] });
      for (const token of [`${name}!@md@hover`, "wrapper!@md@hover"]) {
        const { css } = await generator.generate(token, { preflights: false });
        expect(declarationList(css).filter(([property]) => property === "display")).toEqual([["display", "inline-flex", true]]);
        expect(declarationList(css).every(([, , important]) => important)).toBe(true);
        expect(css).toContain("@media (min-width: 1024px)");
        expect(css).toContain(":hover");
      }
    }
  });

  test("renames text truncation and Stat description without changing their declarations", async () => {
    const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
    const truncated = await generator.generate("text-truncate", { preflights: false });
    expect(declarationList(truncated.css).sort()).toEqual([
      ["overflow", "hidden", false],
      ["text-overflow", "ellipsis", false],
      ["white-space", "nowrap", false],
    ]);
    const description = await generator.generate("stat-description!@md", { preflights: false });
    const title = await generator.generate("stat-title!@md", { preflights: false });
    expect(description.css.replaceAll("stat-description", "stat-title")).toBe(title.css);
  });

  test("does not register removed or withdrawn names", async () => {
    const removed = ["hstack", "vstack", "centered", "inline-hstack", "inline-centered", "hstack-wrap", "hstack-between", "grid-centered", "truncate", "stat-desc"];
    const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
    for (const name of removed) expect(source.has(name)).toBe(false);
    const result = await generator.generate(removed.join(" "), { preflights: false });
    expect(result.matched).toEqual(new Set());
    expect(result.css).toBe("");
  });

  test("reuses only complete equivalent fragments in existing components", () => {
    for (const [name, fragments] of Object.entries(extractedComponents)) {
      for (const fragment of fragments) expect(source.get(name)).toContain(fragment);
    }
    expect(source.get("avatar-image")).toContain("w:100%");
    expect(source.get("avatar-image")).toContain("h:100%");
    expect(source.get("avatar-image")).not.toContain("media-cover");
    expect(source.get("site-main")).not.toContain("fill-flex");
    expect(source.get("step-row")).not.toContain("center-grid");
  });

  for (const preflight of [true, "on-demand", false] as const) {
    for (const outputToCssLayers of [false, true]) {
      test(`preserves all declarations and nested component scopes (preflight=${preflight}, layers=${outputToCssLayers})`, async () => {
        const actualPreset = presetOfficial();
        const expectedPreset = { ...actualPreset, shortcuts: expandExtractedLeaves(shortcuts) };
        const wrappers = Object.keys(extractedComponents).map((name): CustomShortcut => [`wrapped-${name}`, [name]]);
        const create = (official: Preset<Theme>) => createGenerator<Theme>({ presets: [presetStandard({ preflight }) as unknown as Preset<Theme>, official], shortcuts: wrappers, outputToCssLayers });
        const [actual, expected] = await Promise.all([create(actualPreset), create(expectedPreset)]);
        const candidates = [...Object.keys(extractedComponents), ...Object.keys(extractedComponents).map((name) => `wrapped-${name}`)];
        const input = candidates.flatMap((name) => [name, `${name}!`, `${name}@md`, `${name}!@md@hover`, `${name}@[:where(&)>.owned]`]).join(" ");
        expect((await actual.generate(input)).css).toBe((await expected.generate(input)).css);
      });
    }
  }
});
