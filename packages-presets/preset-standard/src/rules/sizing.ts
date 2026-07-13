import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import { h, resolveThemeVariable } from "../helpers";
import { isNegativeNumericLiteral, normalizedCssIdentifier, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

type SizeKind = "preferred" | "minimum" | "maximum";

function hasDefiniteNegativeComponent(value: string): boolean {
  return splitTopLevelWhitespace(value).some(isNegativeNumericLiteral);
}

function resolveSize(theme: Theme, axis: "w" | "h", value: string, kind: SizeKind): string | number | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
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
    case "a":
      return kind === "maximum" ? undefined : "auto";
    case "none":
      return kind === "maximum" ? "none" : undefined;
    case "full":
      return "100%";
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

  const themeVar = resolveThemeVariable(theme, "container", value) ?? resolveThemeVariable(theme, "spacing", value);
  if (themeVar != null) return themeVar;

  const n = h.number(value);
  if (n != null) return Number(n) < 0 ? undefined : `calc(var(--spacing) * ${n})`;

  const fraction = h.fraction(value);
  if (fraction != null) return typeof fraction === "string" && fraction.startsWith("-") ? undefined : fraction;
  return h.rem(value);
}

const SIZE_PROP = { w: "width", h: "height" } as const;
const LOGICAL_SIZE_PROP = { a: "inline-size", c: "block-size" } as const;

function sizeProp(minmax: string, axis: "w" | "h"): string {
  return `${minmax}${SIZE_PROP[axis]}`;
}

function logicalSizeProp(minmax: string, axis: "a" | "c"): string {
  return `${minmax}${LOGICAL_SIZE_PROP[axis]}`;
}

export const sizing: Rule<Theme>[] = [
  [
    /^(?:(min|max)-)?([wh]):(.+)$/,
    (([, mm, axis, s]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const kind: SizeKind = mm === "min" ? "minimum" : mm === "max" ? "maximum" : "preferred";
      const v = resolveSize(theme, axis as "w" | "h", s, kind);
      if (v == null) return;
      return [[sizeProp(mm ? `${mm}-` : "", axis as "w" | "h"), v]];
    }) as never,
    {
      autocomplete: ["(w|h):<num>", "(w|h):$container", "(w|h):(full|screen|fit|min|max|auto|stretch|contain)", "min-(w|h):<num>", "min-(w|h):$container", "min-(w|h):(full|screen|fit|min|max|auto|stretch|contain)", "max-(w|h):<num>", "max-(w|h):$container", "max-(w|h):(full|screen|fit|min|max|none|stretch|contain)"],
    },
  ],

  [
    /^(?:(min|max)-)?([ac])-size:(.+)$/,
    (([, mm, axis, s]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const logicalAxis = axis as "a" | "c";
      const kind: SizeKind = mm === "min" ? "minimum" : mm === "max" ? "maximum" : "preferred";
      const v = resolveSize(theme, logicalAxis === "a" ? "w" : "h", s, kind);
      if (v == null) return;
      return [[logicalSizeProp(mm ? `${mm}-` : "", logicalAxis), v]];
    }) as never,
    { autocomplete: ["(a|c)-size:<num>", "min-(a|c)-size:<num>", "max-(a|c)-size:<num>"] },
  ],
];
