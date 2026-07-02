import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Sizing utilities: `w:` `h:` plus the
 * `min-w:` / `max-w:` / `min-h:` / `max-h:` clamps and `square:` (sets both axes equal).
 *
 * Value resolution:
 * 1. container key `1c`–`9c` → `var(--container-Nc)`
 * 2. spacing named key `1x`–`9x` → `var(--spacing-Nx)`
 * 3. keywords: `fit`/`max`/`min` → `*-content`, `screen` → `100vw`/`100vh`, `stretch`
 * 4. number → `calc(var(--spacing) * N)`
 * 5. fallback chain: arbitrary `[…]`, `$x`, global, `auto`, `none`, fraction,
 *    `full`/px/viewport units (dvw/svh/…) via the value handler.
 */
function resolveSize(theme: Theme, axis: "w" | "h", value: string, allowNone = false): string | number | undefined {
  // container / spacing theme vars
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

  // bare number → spacing scale
  const n = h.number(value);
  if (n != null) return `calc(var(--spacing) * ${n})`;

  // `none` is only valid on max-* (removes the upper limit); for width/min-*/height
  // `none` is invalid CSS, so emit nothing.
  if (value === "none") return allowNone ? "none" : undefined;

  // arbitrary / css-var / global / auto / fraction / full / px / viewport units
  return h.bracket.cssvar.global.auto.fraction.rem(value);
}

const SIZE_PROP = { w: "width", h: "height" } as const;

/** Build `min-`/`max-` prefixed property for an axis (e.g. min + h → min-height). */
function sizeProp(minmax: string, axis: "w" | "h"): string {
  return `${minmax}${SIZE_PROP[axis]}`;
}

export const sizing: Rule<Theme>[] = [
  ...makeStaticRules("min-intrinsic-sizing", constants.minIntrinsicSizingValues),
  [/^min-intrinsic-sizing:(.+)$/, ([, v]) => ({ "min-intrinsic-sizing": h.bracket.cssvar.global(v) }), { autocomplete: ["min-intrinsic-sizing:legacy", "min-intrinsic-sizing:zero-if-scroll", "min-intrinsic-sizing:[]"] }],
  ...makeStaticRules("interpolate-size", constants.interpolateSizeValues),
  [/^interpolate-size:(.+)$/, ([, v]) => ({ "interpolate-size": h.bracket.cssvar.global(v) }), { autocomplete: ["interpolate-size:numeric-only", "interpolate-size:allow-keywords"] }],

  // square: / min-square: / max-square: — both axes at once (equal width + height).
  [
    /^(?:(min|max)-)?square:(.+)$/,
    (([, mm, s]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const allowNone = mm === "max";
      const v = resolveSize(theme, "w", s, allowNone);
      if (v == null) return;
      const prefix = mm ? `${mm}-` : "";
      return [
        [sizeProp(prefix, "w"), v],
        [sizeProp(prefix, "h"), resolveSize(theme, "h", s, allowNone) ?? v],
      ];
    }) as never,
    { autocomplete: ["square:<num>", "square:$container", "square:(full|screen|fit|min|max|auto)", "(min|max)-square:<num>"] },
  ],

  // w: / h: / min-w: / max-w: / min-h: / max-h:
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

  // logical sizes: inline-size / block-size (full W3C names, no shorthand — the
  // short `inline:`/`block:` were dropped to avoid the display/`block` double
  // meaning and keep the property name maximally predictable). (+ min/max)
  [
    /^(?:(min|max)-)?(inline|block)-size:(.+)$/,
    (([, mm, axis, s]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      // resolve via the inline (w) or block (h) screen axis
      const v = resolveSize(theme, axis === "inline" ? "w" : "h", s, mm === "max");
      if (v == null) return;
      return [[`${mm ? `${mm}-` : ""}${axis}-size`, v]];
    }) as never,
    { autocomplete: ["(inline|block)-size:<num>", "(min|max)-(inline|block)-size:<num>"] },
  ],
];
