import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import { h, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

function resolveSize(theme: Theme, axis: "w" | "h", value: string, allowNone = false): string | number | undefined {
  const themeVar = resolveThemeVariable(theme, "container", value) ?? resolveThemeVariable(theme, "spacing", value);
  if (themeVar != null) return themeVar;

  switch (value) {
    case "fit":
    case "max":
    case "min":
      return `${value}-content`;
    case "screen":
      return axis === "w" ? "100vw" : "100vh";
    case "stretch":
      return "stretch";
  }

  const n = h.number(value);
  if (n != null) return `calc(var(--spacing) * ${n})`;

  if (value === "none") return allowNone ? "none" : undefined;

  return h.bracket.cssvar.global.auto.fraction.rem(value);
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
      const v = resolveSize(theme, axis as "w" | "h", s, mm === "max");
      if (v == null) return;
      return [[sizeProp(mm ? `${mm}-` : "", axis as "w" | "h"), v]];
    }) as never,
    {
      autocomplete: ["(w|h):<num>", "(w|h):$container", "(w|h):(full|screen|fit|min|max|auto|stretch)", "(min|max)-(w|h):<num>", "(min|max)-(w|h):$container", "(min|max)-(w|h):(full|screen|fit|min|max|auto)"],
    },
  ],

  [
    /^(?:(min|max)-)?([ac])-size:(.+)$/,
    (([, mm, axis, s]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const logicalAxis = axis as "a" | "c";
      const v = resolveSize(theme, logicalAxis === "a" ? "w" : "h", s, mm === "max");
      if (v == null) return;
      return [[logicalSizeProp(mm ? `${mm}-` : "", logicalAxis), v]];
    }) as never,
    { autocomplete: ["(a|c)-size:<num>", "(min|max)-(a|c)-size:<num>"] },
  ],
];
