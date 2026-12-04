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
  const toPhysical = (token: string) => token.replace(/^(i|border|p)-([sneu])([:-])/u, (_match, prefix: string, edge: keyof typeof physical, rest: string) => `${prefix}-${physical[edge]}${rest}`);
  const pairs = [
    ["sheet--top", "sheet--block-start"],
    ["sheet--right", "sheet--inline-end"],
    ["sheet--bottom", "sheet--block-end"],
    ["sheet--left", "sheet--inline-start"],
  ] as const;

  for (const [edge, logical] of pairs) {
    test(`${edge} takes the placement of ${logical} in LTR horizontal text without mirroring`, () => {
      const placement = (name: string) => body(name).filter((token) => /^(i|border|p|rd)[-:]/u.test(token));
      expect(placement(edge).sort()).toEqual(placement(logical).map(toPhysical).sort());
      expect(body(edge).some((token) => token.includes("dir(rtl)"))).toBe(false);
    });
  }
});

describe("teacss-rs #638 surfaces and layering", () => {
  const declaration = (rules: string, property: string) => new RegExp(`[{;]${property}:([^;}]+)`, "u").exec(rules)?.[1];
  const plainRule = (output: string, name: string) => [...output.matchAll(new RegExp(`(?:^|\\})\\.${name}\\{([^}]*)\\}`, "gu"))].map((match) => match[1]).join(";");

  test("a sticky modal footer paints the dialog surface", async () => {
    const footer = plainRule(await css("modal-footer"), "modal-footer");
    const surface = plainRule(await css("surface-dialog"), "surface-dialog");
    expect(declaration(`{${footer}`, "position")).toBe("sticky");
    expect(declaration(`{${surface}`, "background-color")).toBeString();
    expect(declaration(`{${footer}`, "background-color")).toBe(declaration(`{${surface}`, "background-color"));
  });

  test("step-group scrolls inside its container", async () => {
    const group = `{${plainRule(await css("step-group"), "step-group")}`;
    expect(declaration(group, "overflow-x")).toBe("auto");
    expect(declaration(group, "max-width")).toBe("100%");
  });

  test("skeleton keeps a static fill under reduced motion", async () => {
    const reduced = /@media \(prefers-reduced-motion: reduce\)\{([^@]*)\}/u.exec(await css("skeleton"))?.[1] ?? "";
    expect(declaration(reduced, "animation")).toBe("none !important");
    expect(declaration(reduced, "background-color")).toEndWith("!important");
  });

  const zIndexes = (name: string) =>
    body(name)
      .filter((token) => token.startsWith("z-index:"))
      .map((token) => Number(token.slice("z-index:".length).split("@")[0]));
  const inFlowParts = ["avatar", "avatar-image", "indicator-item", "step-marker", "floating-label", "filter", "join", "join-separator", "dropzone-input", "mockup-phone-camera"];

  test("pinned table cells paint above the layered components a cell can hold", () => {
    const columns = zIndexes("table--pin-cols");
    const rows = zIndexes("table--pin-rows");
    expect([columns.length, rows.length]).toEqual([2, 2]);
    for (const name of inFlowParts) {
      const layers = zIndexes(name);
      expect({ name, layers: layers.length > 0 }).toEqual({ name, layers: true });
      for (const layer of layers) expect({ name, layer, below: columns.every((pin) => pin > layer) }).toEqual({ name, layer, below: true });
    }
    for (const column of columns) expect(rows.every((row) => row > column)).toBe(true);
  });

  test("sticky and fixed bars paint above in-flow layers and below overlays", () => {
    const inFlow = Math.max(...[...inFlowParts, "table--pin-rows", "table--pin-cols"].flatMap((name) => zIndexes(name)));
    const footer = zIndexes("modal-footer");
    expect(footer).toHaveLength(1);
    expect(footer[0]).toBeGreaterThanOrEqual(inFlow);
    const dock = zIndexes("dock");
    expect(dock).toEqual(zIndexes("fab"));
    expect(dock[0]).toBeGreaterThan(inFlow);
    for (const overlay of ["dropdown-content", "toast", "tooltip-content"]) {
      const layers = zIndexes(overlay);
      expect({ overlay, layers: layers.length > 0 }).toEqual({ overlay, layers: true });
      for (const layer of layers) expect({ overlay, layer, above: layer > (dock[0] ?? 0) }).toEqual({ overlay, layer, above: true });
    }
  });
});
