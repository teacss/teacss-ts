import { describe, expect, it } from "bun:test";
import { camelToKebab, resolveThemeVariable } from "@teacss/rule-helpers/value-resolvers";

describe("resolveThemeVariable", () => {
  it("converts camel-case group names to CSS variable segments", () => {
    expect(camelToKebab("fontFamily")).toEqual("font-family");
    expect(camelToKebab("spacing")).toEqual("spacing");
  });

  it("resolves theme variable references with fast string and array keys", () => {
    const theme = {
      spacing: {
        "1x": "0.25rem",
        "inset-sm": "1rem",
      },
      preflightBase: {
        "--ignored": 1,
      },
    };

    expect(resolveThemeVariable(theme, "spacing", "1x")).toEqual("var(--spacing-1x)");
    expect(resolveThemeVariable(theme, "spacing", ["inset", "sm"])).toEqual("var(--spacing-inset-sm)");
  });

  it("only passes through raw theme values when the caller configures the keys", () => {
    const theme = {
      spacing: {
        auto: "auto",
        DEFAULT: ["0.5rem", "1rem"] as const,
      },
    };

    expect(resolveThemeVariable(theme, "spacing", "auto")).toEqual("var(--spacing-auto)");
    expect(resolveThemeVariable(theme, "spacing", "DEFAULT", undefined, new Set(["auto", "DEFAULT"]))).toEqual("0.5rem 1rem");
  });

  it("allows overriding the emitted css variable prefix", () => {
    const theme = {
      spacing: {
        "1x": "0.25rem",
      },
    };

    expect(resolveThemeVariable(theme, "spacing", "1x", "theme")).toEqual("var(--theme-1x)");
  });

  it("derives camel-case prefixes only for emitted variable references", () => {
    const theme = {
      lineHeight: {
        compact: "1.25",
      },
    };

    expect(resolveThemeVariable(theme, "lineHeight", "compact")).toEqual("var(--line-height-compact)");
    expect(resolveThemeVariable(theme, "lineHeight", "missing")).toEqual(undefined);
    expect(resolveThemeVariable<typeof theme, "lineHeight">(undefined, "lineHeight", "compact")).toEqual(undefined);
  });

  it("does not resolve inherited or Object prototype keys", () => {
    const inheritedSpacing = Object.create({ inherited: "1rem" }) as Record<string, string>;
    const inheritedTheme = Object.create({ spacing: { inherited: "2rem" } }) as { spacing: Record<string, string> };

    expect(resolveThemeVariable({ spacing: inheritedSpacing }, "spacing", "inherited")).toEqual(undefined);
    expect(resolveThemeVariable(inheritedTheme, "spacing", "inherited")).toEqual(undefined);
    expect(resolveThemeVariable({ spacing: {} }, "spacing", "constructor")).toEqual(undefined);
    expect(resolveThemeVariable({ spacing: {} }, "spacing", "toString")).toEqual(undefined);
    expect(resolveThemeVariable({ spacing: {} }, "spacing", "__proto__")).toEqual(undefined);
    expect(resolveThemeVariable({ spacing: { constructor: "1rem" } }, "spacing", "constructor")).toEqual("var(--spacing-constructor)");
  });
});
