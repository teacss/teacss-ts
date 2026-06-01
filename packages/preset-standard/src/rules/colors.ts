import type { Rule, RuleContext } from "@teacss/core";
import { isArbitrary, normalizeArbitraryValue } from "@teacss/core";
import { h } from "../helpers";
import type { Theme } from "../types";

/**
 * Color rules (#13) — palette + `/` opacity.
 *
 * - Palette color `name-NN` (NN = `01`–`12`) → `var(--color-name-NN)` when the
 *   theme defines `colors[name][NN]` (#15 emits the variable).
 * - A bare color (`red`, `transparent`, `#fff`, `rgb(...)`) is a raw CSS value,
 *   passed through unchanged (proposal-v0 §值 2). `current` is the shorthand for
 *   the CSS `currentColor` keyword.
 * - A trailing `/NN` (0–100) after a color = opacity, compiled with `color-mix`
 *   (visually equivalent to an alpha; implementation is free per spec). `/` inside
 *   `()` (e.g. `rgb(0 0 0 / .5)`) is NOT an opacity split (it's a literal region).
 *
 * `c:` → `color`, `bg:` → `background-color`.
 */

const SCALE_RE = /^(\d{2})$/;

/** Split a color value on a depth-0 `/` into [color, opacity?]. */
function splitOpacity(value: string): [color: string, opacity?: string] {
  let depth = 0;
  for (let i = value.length - 1; i >= 0; i--) {
    const ch = value[i];
    if (ch === ")" || ch === "]") depth++;
    else if (ch === "(" || ch === "[") depth--;
    else if (ch === "/" && depth === 0) {
      return [value.slice(0, i), value.slice(i + 1)];
    }
  }
  return [value];
}

/** Resolve the color portion to a CSS value: arbitrary `[…]`, palette var, or raw passthrough. */
function resolveColor(color: string, theme: Theme): string {
  // arbitrary value `[…]` (#27): strip brackets + expand `_`→space (e.g. `[#fff]`
  // → `#fff`, `[var(--x)]` → `var(--x)`), the same normalization spacing uses.
  if (isArbitrary(color)) return normalizeArbitraryValue(color);

  // css-var shorthand: `$x` → `var(--x)`, `$x,fallback` → `var(--x, fallback)`.
  const cssVar = h.cssvar(color);
  if (cssVar != null) return cssVar;

  // `current` is the shorthand for the CSS `currentColor` keyword.
  if (color === "current") return "currentColor";

  // palette: name-NN
  const dash = color.lastIndexOf("-");
  if (dash > 0) {
    const name = color.slice(0, dash);
    const step = color.slice(dash + 1);
    if (SCALE_RE.test(step) && theme.colors?.[name]?.[step] != null) {
      return `var(--color-${name}-${step})`;
    }
  }
  // raw CSS value (bare keyword, hex, function, currentColor, transparent, …)
  return color;
}

/**
 * Build a color-rule handler for any CSS property (`color`, `background-color`,
 * `accent-color`, …). Handles the shared color grammar: palette `name-NN`,
 * arbitrary `[…]`, `$x` css-var, `current` alias, raw passthrough, and a
 * trailing `/NN` opacity compiled with `color-mix`.
 */
export function colorHandler(property: string) {
  return ([, value]: RegExpMatchArray, { theme }: RuleContext<Theme>) => {
    const [colorPart, opacity] = splitOpacity(value);
    const resolved = resolveColor(colorPart, theme);

    // Opacity only applies when `/NN` is a number 0–100.
    if (opacity != null && /^\d{1,3}$/.test(opacity)) {
      const pct = Math.min(100, Number(opacity));
      return { [property]: `color-mix(in oklab, ${resolved} ${pct}%, transparent)` };
    }
    return { [property]: resolved };
  };
}

export const colorRules: Rule<Theme>[] = [
  [/^c:([^-].*)$/, colorHandler("color"), { autocomplete: ["c:$colors", "c:<color>"] }],
  [/^bg:([^-].*)$/, colorHandler("background-color"), { autocomplete: ["bg:$colors", "bg:<color>"] }],
];
