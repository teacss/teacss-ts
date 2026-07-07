import { describe, expect, test } from "bun:test";
import { customToTheme } from "./customToTheme";
import type { EntryCustomBlock } from "./parseEntry";

const KEYS = ["paletteColors", "semanticColors", "spacing", "radius", "fontFamily", "shadow", "insetShadow"];

function base(declarations: EntryCustomBlock["declarations"]): EntryCustomBlock[] {
  return [{ mode: undefined, declarations }];
}

describe("customToTheme — base namespaces", () => {
  test("color -> nested paletteColors[name][step]", () => {
    const { theme, unknown } = customToTheme(base([{ property: "--color-brand-500", value: "#0f766e" }]), KEYS);
    expect(theme).toEqual({ paletteColors: { brand: { "500": "#0f766e" } } });
    expect(unknown).toEqual([]);
  });
  test("bare prefix → DEFAULT (--spacing)", () => {
    expect(customToTheme(base([{ property: "--spacing", value: "0.25rem" }]), KEYS).theme).toEqual({ spacing: { DEFAULT: "0.25rem" } });
  });
  test("semantic color -> semanticColors[role]", () => {
    expect(customToTheme(base([{ property: "--color-background", value: "#fff" }]), KEYS).theme).toEqual({ semanticColors: { background: "#fff" } });
  });
  test("1-level scale → flat key (--radius-1x)", () => {
    expect(customToTheme(base([{ property: "--radius-1x", value: "0.5rem" }]), KEYS).theme).toEqual({ radius: { "1x": "0.5rem" } });
  });
  test("multi-word kebab prefix → camelCase key (--font-family-sans)", () => {
    expect(customToTheme(base([{ property: "--font-family-sans", value: "Inter, sans-serif" }]), KEYS).theme).toEqual({ fontFamily: { sans: "Inter, sans-serif" } });
  });
  test("longest-prefix wins: --inset-shadow-1x → insetShadow, not shadow", () => {
    expect(customToTheme(base([{ property: "--inset-shadow-1x", value: "inset 0 1px #0001" }]), KEYS).theme).toEqual({ insetShadow: { "1x": "inset 0 1px #0001" } });
  });
});

describe("customToTheme — modes", () => {
  test("@custom dark -> theme.modes.dark.paletteColors[name][step]", () => {
    const blocks: EntryCustomBlock[] = [{ mode: "dark", declarations: [{ property: "--color-slate-500", value: "#94a3b8" }] }];
    expect(customToTheme(blocks, KEYS).theme).toEqual({ modes: { dark: { paletteColors: { slate: { "500": "#94a3b8" } } } } });
  });
  test("@custom dark semantic color -> theme.modes.dark.semanticColors[role]", () => {
    const blocks: EntryCustomBlock[] = [{ mode: "dark", declarations: [{ property: "--color-panel", value: "#111" }] }];
    expect(customToTheme(blocks, KEYS).theme).toEqual({ modes: { dark: { semanticColors: { panel: "#111" } } } });
  });
  test("base + dark merge into one patch", () => {
    const blocks: EntryCustomBlock[] = [
      { mode: undefined, declarations: [{ property: "--color-slate-500", value: "#64748b" }] },
      { mode: "dark", declarations: [{ property: "--color-slate-500", value: "#94a3b8" }] },
    ];
    expect(customToTheme(blocks, KEYS).theme).toEqual({
      paletteColors: { slate: { "500": "#64748b" } },
      modes: { dark: { paletteColors: { slate: { "500": "#94a3b8" } } } },
    });
  });
});

describe("customToTheme — unknown / illegal (decision 11)", () => {
  test("unknown prefix → unknown, not registered", () => {
    const { theme, unknown } = customToTheme(base([{ property: "--totally-random", value: "1" }]), KEYS);
    expect(theme).toEqual({});
    expect(unknown).toEqual(["--totally-random"]);
  });
  test("illegal color step (250) → unknown", () => {
    const { theme, unknown } = customToTheme(base([{ property: "--color-brand-250", value: "#fff" }]), KEYS);
    expect(theme).toEqual({});
    expect(unknown).toEqual(["--color-brand-250"]);
  });
  test("valid + unknown in one block: valid registers, unknown collected", () => {
    const { theme, unknown } = customToTheme(
      base([
        { property: "--color-brand-500", value: "#0f766e" },
        { property: "--nope-1", value: "x" },
      ]),
      KEYS,
    );
    expect(theme).toEqual({ paletteColors: { brand: { "500": "#0f766e" } } });
    expect(unknown).toEqual(["--nope-1"]);
  });
});
