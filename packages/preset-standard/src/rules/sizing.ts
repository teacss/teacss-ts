import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import { h, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Sizing utilities (Master CSS / teasim "Sizing" group): `w:` `h:` plus the
 * `min-w:` / `max-w:` / `min-h:` / `max-h:` clamps and `size:` (sets both axes).
 *
 * Value resolution (mirrors teasim's getSizeValue):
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
// Logical sizes: `is` → inline-size, `bs` → block-size.
const LOGICAL_PROP = { is: "inline-size", bs: "block-size" } as const;

/** Build `min-`/`max-` prefixed property for an axis (e.g. min + h → min-height). */
function sizeProp(minmax: string, axis: "w" | "h"): string {
  return `${minmax}${SIZE_PROP[axis]}`;
}

export const sizing: Rule<Theme>[] = [
  // size: / size-min: / size-max: — both axes at once.
  [
    /^size(?:-(min|max))?:(.+)$/,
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
    { autocomplete: ["size:<num>", "size:$container", "size:(full|screen|fit|min|max|auto)", "size-(min|max):<num>"] },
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

  // logical sizes: is: → inline-size, bs: → block-size (+ min/max)
  [
    /^(?:(min|max)-)?(is|bs):(.+)$/,
    (([, mm, axis, s]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      // resolve via the inline (w) or block (h) screen axis
      const v = resolveSize(theme, axis === "is" ? "w" : "h", s, mm === "max");
      if (v == null) return;
      return [[`${mm ? `${mm}-` : ""}${LOGICAL_PROP[axis as "is" | "bs"]}`, v]];
    }) as never,
    { autocomplete: ["(is|bs):<num>", "(min|max)-(is|bs):<num>"] },
  ],
];
