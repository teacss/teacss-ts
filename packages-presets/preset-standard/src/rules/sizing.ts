import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import { h } from "@teacss/rule-helpers";
import { hasDefiniteNegativeComponent, normalizedCssIdentifier, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import { resolveStandardThemeVariable } from "../helpers";
import type { Theme } from "../types";

type SizeKind = "preferred" | "minimum" | "maximum";

function resolveSize(theme: Theme, axis: "w" | "h", value: string, kind: SizeKind): string | number | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    // Sizing properties are single-value; shorthand-style lists are invalid.
    if (splitTopLevelWhitespace(arbitrary).length !== 1) return;
    if (hasDefiniteNegativeComponent(arbitrary)) return;
    const keyword = normalizedCssIdentifier(arbitrary.trim());
    if (keyword === "auto") return kind === "maximum" ? undefined : arbitrary;
    if (keyword === "none") return kind === "maximum" ? arbitrary : undefined;
    return arbitrary;
  }
  if (value.startsWith("-")) return;

  switch (value) {
    case "fit":
    case "max":
    case "min":
      return `${value}-content`;
    case "screen":
      return axis === "w" ? "100vw" : "100vh";
    case "stretch":
      return "stretch";
    case "contain":
      return "contain";
    case "auto":
      return kind === "maximum" ? undefined : "auto";
    case "none":
      return kind === "maximum" ? "none" : undefined;
    case "px":
      return "1px";
    case "dvw":
    case "lvw":
    case "svw":
      return `100${value}`;
    case "dvh":
    case "lvh":
    case "svh":
      return `100${value}`;
  }

  const escaped = h.cssvar.global(value);
  if (escaped != null) return escaped;

  const themeVar = resolveStandardThemeVariable(theme, "container", value) ?? resolveStandardThemeVariable(theme, "spacing", value);
  if (themeVar != null) return themeVar;

  const n = h.number(value);
  if (n != null) return Number(n) < 0 ? undefined : `calc(var(--spacing) * ${n})`;

  const fraction = h.fraction(value);
  if (fraction != null) return typeof fraction === "string" && fraction.startsWith("-") ? undefined : fraction;
  return h.rem(value);
}

const SIZE_PROP = { w: "width", h: "height" } as const;

function sizeProp(minmax: string, axis: "w" | "h"): string {
  return `${minmax}${SIZE_PROP[axis]}`;
}

/** Theme completions follow the same reserved-keyword and size-kind checks as rules. */
export function sizingThemeAutocomplete(theme: Theme): string[] {
  const keys = new Set([...Object.keys(theme.container ?? {}), ...Object.keys(theme.spacing ?? {})]);
  const suggestions: string[] = [];
  for (const [prefix, kind] of [
    ["", "preferred"],
    ["min-", "minimum"],
    ["max-", "maximum"],
  ] as const) {
    for (const key of keys) {
      if (!key || key.startsWith("_") || key === "DEFAULT") continue;
      if (resolveSize(theme, "w", key, kind) == null || resolveSize(theme, "h", key, kind) == null) continue;
      for (const family of ["dimensions", "size", "w", "h", "inline-size", "block-size"]) suggestions.push(`${prefix}${family}:${key}`);
    }
  }
  return suggestions;
}

export const sizing: Rule<Theme>[] = [
  [
    /^(?:(min|max)-)?(dimensions|size):(.+)$/,
    ([, mm, family, value]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const kind: SizeKind = mm === "min" ? "minimum" : mm === "max" ? "maximum" : "preferred";
      const logical = family === "size";
      const first = logical && value === "screen" ? "100vi" : resolveSize(theme, "w", value, kind);
      const second = logical && value === "screen" ? "100vb" : resolveSize(theme, "h", value, kind);
      if (first == null || second == null) return;
      const prefix = mm ? `${mm}-` : "";
      return logical
        ? [
            [`${prefix}inline-size`, first],
            [`${prefix}block-size`, second],
          ]
        : [
            [`${prefix}width`, first],
            [`${prefix}height`, second],
          ];
    },
    {
      autocomplete: [
        "dimensions:<num>",
        "dimensions:(screen|fit|min|max|auto|stretch|contain)",
        "min-dimensions:<num>",
        "min-dimensions:(screen|fit|min|max|auto|stretch|contain)",
        "max-dimensions:<num>",
        "max-dimensions:(screen|fit|min|max|none|stretch|contain)",
        "size:<num>",
        "size:(screen|fit|min|max|auto|stretch|contain)",
        "min-size:<num>",
        "min-size:(screen|fit|min|max|auto|stretch|contain)",
        "max-size:<num>",
        "max-size:(screen|fit|min|max|none|stretch|contain)",
      ],
    },
  ],
  [
    /^(?:(min|max)-)?([wh]):(.+)$/,
    ([, mm, axis, s]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const kind: SizeKind = mm === "min" ? "minimum" : mm === "max" ? "maximum" : "preferred";
      const v = resolveSize(theme, axis as "w" | "h", s, kind);
      if (v == null) return;
      return [[sizeProp(mm ? `${mm}-` : "", axis as "w" | "h"), v]];
    },
    {
      autocomplete: ["(w|h):<num>", "(w|h):(screen|fit|min|max|auto|stretch|contain)", "min-(w|h):<num>", "min-(w|h):(screen|fit|min|max|auto|stretch|contain)", "max-(w|h):<num>", "max-(w|h):(screen|fit|min|max|none|stretch|contain)"],
    },
  ],

  [
    /^(?:(min|max)-)?(inline|block)-size:(.+)$/,
    ([, mm, axis, s]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const logicalAxis = axis as "inline" | "block";
      const kind: SizeKind = mm === "min" ? "minimum" : mm === "max" ? "maximum" : "preferred";
      const v = s === "screen" ? (logicalAxis === "inline" ? "100vi" : "100vb") : resolveSize(theme, logicalAxis === "inline" ? "w" : "h", s, kind);
      if (v == null) return;
      return [[`${mm ? `${mm}-` : ""}${logicalAxis}-size`, v]];
    },
    { autocomplete: ["(inline|block)-size:<num>", "min-(inline|block)-size:<num>", "max-(inline|block)-size:<num>"] },
  ],
];
