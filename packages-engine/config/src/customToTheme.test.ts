import { describe, expect, test } from "bun:test";
import { customToTheme, scaleThemeKeys } from "./customToTheme";
import type { EntryCustomBlock } from "./parseEntry";

const KEYS = ["colors", "semanticColors", "spacing", "radius", "fontFamily", "shadow", "insetShadow"];

function base(declarations: EntryCustomBlock["declarations"]): EntryCustomBlock[] {
  return [{ mode: undefined, declarations }];
}

describe("customToTheme — base namespaces", () => {
  test("color -> nested colors[name][step]", () => {
    const { theme, unknown } = customToTheme(base([{ property: "--color-brand-500", value: "#0f766e" }]), KEYS);
    expect(theme).toEqual({ colors: { brand: { "500": "#0f766e" } } });
    expect(unknown).toEqual([]);
  });
  test("000 (text on solids) is a color step", () => {
    const { theme, unknown } = customToTheme(base([{ property: "--color-brand-000", value: "#111" }]), KEYS);
    expect(theme).toEqual({ colors: { brand: { "000": "#111" } } });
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
  test("multi-word kebab prefix → camelCase key (--inset-shadow-1x)", () => {
    expect(customToTheme(base([{ property: "--inset-shadow-1x", value: "inset 0 1px #0001" }]), KEYS).theme).toEqual({ insetShadow: { "1x": "inset 0 1px #0001" } });
  });
});

describe("customToTheme — modes", () => {
  test("@custom dark -> theme.modes.dark.colors[name][step]", () => {
    const blocks: EntryCustomBlock[] = [{ mode: "dark", declarations: [{ property: "--color-slate-500", value: "#94a3b8" }] }];
    expect(customToTheme(blocks, KEYS).theme).toEqual({ modes: { dark: { colors: { slate: { "500": "#94a3b8" } } } } });
  });
  test("@custom dark semantic color -> theme.modes.dark.semanticColors[role]", () => {
    const blocks: EntryCustomBlock[] = [{ mode: "dark", declarations: [{ property: "--color-foreground", value: "#111" }] }];
    expect(customToTheme(blocks, KEYS).theme).toEqual({ modes: { dark: { semanticColors: { foreground: "#111" } } } });
  });
  test("base + dark merge into one patch", () => {
    const blocks: EntryCustomBlock[] = [
      { mode: undefined, declarations: [{ property: "--color-slate-500", value: "#64748b" }] },
      { mode: "dark", declarations: [{ property: "--color-slate-500", value: "#94a3b8" }] },
    ];
    expect(customToTheme(blocks, KEYS).theme).toEqual({
      colors: { slate: { "500": "#64748b" } },
      modes: { dark: { colors: { slate: { "500": "#94a3b8" } } } },
    });
  });

  test("prototype-shaped mode and color names remain own theme keys", () => {
    const colorStepDescriptor = Object.getOwnPropertyDescriptor(Object.prototype, "500");
    const semanticDescriptor = Object.getOwnPropertyDescriptor(Object.prototype, "semanticColors");
    let theme: Record<string, any>;
    let pollutedColorStep = false;
    let pollutedSemantic = false;

    try {
      delete (Object.prototype as any)["500"];
      delete (Object.prototype as any).semanticColors;
      theme = customToTheme(
        [
          { mode: undefined, declarations: [{ property: "--color-__proto__-500", value: "#123456" }] },
          { mode: "__proto__", declarations: [{ property: "--color-surface", value: "#111" }] },
        ],
        KEYS,
      ).theme;
      pollutedColorStep = Object.hasOwn(Object.prototype, "500");
      pollutedSemantic = Object.hasOwn(Object.prototype, "semanticColors");
    } finally {
      if (colorStepDescriptor) Object.defineProperty(Object.prototype, "500", colorStepDescriptor);
      else delete (Object.prototype as any)["500"];
      if (semanticDescriptor) Object.defineProperty(Object.prototype, "semanticColors", semanticDescriptor);
      else delete (Object.prototype as any).semanticColors;
    }

    expect(pollutedColorStep).toEqual(false);
    expect(pollutedSemantic).toEqual(false);
    expect(Object.hasOwn(theme!, "colors")).toEqual(true);
    expect(Object.hasOwn(theme!.colors, "__proto__")).toEqual(true);
    expect(Reflect.get(theme!.colors, "__proto__")).toEqual({ "500": "#123456" });
    expect(Object.hasOwn(theme!.modes, "__proto__")).toEqual(true);
    expect(Reflect.get(theme!.modes, "__proto__")).toEqual({ semanticColors: { surface: "#111" } });
  });
});

describe("scaleThemeKeys", () => {
  test("drops the rolePalettes record even when empty", () => {
    const theme = { spacing: { "1x": "4px" }, rolePalettes: {} };
    expect(scaleThemeKeys(theme)).toEqual(["spacing"]);
  });

  test("keeps flat scales and the two-level colors scale", () => {
    const theme = { colors: { red: { "500": "#f00" } }, spacing: { "1x": "4px" }, shadow: { px: ["0 1px red"] }, fontWeight: { "1x": 100 } };
    expect(scaleThemeKeys(theme).sort()).toEqual(["colors", "fontWeight", "shadow", "spacing"]);
  });

  test("drops structural records, which `@custom` cannot address", () => {
    // `--animation-keyframes` used to classify as known: it reported nothing,
    // emitted nothing, and replaced the keyframe registry with a string.
    const theme = { spacing: { "1x": "4px" }, animation: { keyframes: { spin: { from: { rotate: "0deg" } } }, durations: { spin: "1s" } } };
    expect(scaleThemeKeys(theme)).toEqual(["spacing"]);
  });

  test("drops the mode bookkeeping keys and non-objects", () => {
    const theme = { spacing: { "1x": "4px" }, modes: { dark: {} }, defaultMode: "light", preflights: null };
    expect(scaleThemeKeys(theme)).toEqual(["spacing"]);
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
    expect(theme).toEqual({ colors: { brand: { "500": "#0f766e" } } });
    expect(unknown).toEqual(["--nope-1"]);
  });

  test("a mode block changes colors only: other scales are reported and generate nothing", () => {
    const { theme, unknown } = customToTheme(
      [
        {
          mode: "dark",
          declarations: [
            { property: "--spacing-x", value: "8.25px" },
            { property: "--color-brand-500", value: "#000" },
            { property: "--color-background", value: "#111" },
          ],
        },
      ],
      KEYS,
    );
    expect(theme).toEqual({ modes: { dark: { colors: { brand: { "500": "#000" } }, semanticColors: { background: "#111" } } } });
    expect(unknown).toEqual(["--spacing-x"]);
  });
});
