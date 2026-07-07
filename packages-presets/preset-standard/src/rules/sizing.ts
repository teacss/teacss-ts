import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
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

function sizeProp(minmax: string, axis: "w" | "h"): string {
  return `${minmax}${SIZE_PROP[axis]}`;
}

export const sizing: Rule<Theme>[] = [
  ...makeStaticRules("min-intrinsic-sizing", constants.minIntrinsicSizingValues),
  ...makeStaticRules("interpolate-size", constants.interpolateSizeValues),
  [/^min-intrinsic-sizing:(.+)$/, ([, v]) => ({ "min-intrinsic-sizing": h.bracket.cssvar.global(v) }), { autocomplete: ["min-intrinsic-sizing:legacy", "min-intrinsic-sizing:zero-if-scroll", "min-intrinsic-sizing:[]"] }],
  [/^interpolate-size:(.+)$/, ([, v]) => ({ "interpolate-size": h.bracket.cssvar.global(v) }), { autocomplete: ["interpolate-size:numeric-only", "interpolate-size:allow-keywords"] }],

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
    /^(?:(min|max)-)?([xy])-size:(.+)$/,
    (([, mm, axis, s]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = resolveSize(theme, axis === "x" ? "w" : "h", s, mm === "max");
      if (v == null) return;
      return [[`${mm ? `${mm}-` : ""}${axis === "x" ? "inline" : "block"}-size`, v]];
    }) as never,
    { autocomplete: ["(x|y)-size:<num>", "(min|max)-(x|y)-size:<num>"] },
  ],
];
