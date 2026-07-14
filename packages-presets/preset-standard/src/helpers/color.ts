import type { RuleContext } from "@teacss/core";
import { cssNamedColors } from "@teacss/rule-helpers";
import type { Theme } from "../types";
import { h } from "./index";
import { isValidOpacityModifier } from "./opacity";

export { cssNamedColors };

/**
 * Shared color grammar (#13), reused by every color-valued rule (`text-color:`,
 * `bg-color:`, `accent:`, `caret:`, …): palette `name-NN`, arbitrary `[…]`, `$x` css-var,
 * `current` alias, raw passthrough, and a trailing `/NN` opacity compiled with
 * `color-mix(in oklab, …)`.
 */

/**
 * Resolve a gradient/mask stop's color portion (`<color>[/NN]`) → a CSS color with any opacity
 * applied, or `undefined` if it doesn't resolve to a color (so the caller treats it as a position).
 * Shared by the background-gradient and mask-gradient stop parsers.
 */
export function resolveStopColor(val: string, theme: Theme): string | undefined {
  const [colorPart, opacity] = splitOpacity(val);
  if (opacity != null && !isValidOpacityModifier(opacity)) return undefined;
  const resolved = resolveColor(colorPart, theme);
  return resolved != null ? applyOpacity(resolved, opacity) : undefined;
}

/** Apply an optional `/NN` opacity (number 0–100) to a color via `color-mix(in oklab, …)`; otherwise return the color unchanged. */
export function applyOpacity(color: string, opacity?: string): string {
  if (opacity != null && isValidOpacityModifier(opacity)) return `color-mix(in oklab, ${color} ${Number(opacity)}%, transparent)`;
  return color;
}

/** Split a color value on a depth-0 `/` into [color, opacity?]. */
export function splitOpacity(value: string): [color: string, opacity?: string] {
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

/**
 * Resolve the color portion to a CSS value: arbitrary `[…]`, `$x` var, palette
 * var, `current`, or raw passthrough. Returns `undefined` for an invalid palette
 * reference — a value shaped `name-step` whose `name` is a known palette family
 * but whose `step` is absent (e.g. `red-20`), so the caller emits nothing rather
 * than bogus raw CSS like `color: red-20`.
 */
export function resolveColor(color: string, theme: Theme): string | undefined {
  // arbitrary value `[…]` (#27): strip brackets + expand `_`→space via the shared
  // bracket handler, so space-separated color syntaxes work (`[oklch(0.7_0.1_200)]`
  // → `oklch(0.7 0.1 200)`, `[#fff]` → `#fff`, `[var(--x)]` → `var(--x)`).
  if (color.startsWith("[") && color.endsWith("]")) return h.bracket(color);

  // css-var shorthand: `$x` → `var(--x)`, `$x|fallback` → `var(--x, fallback)`.
  const cssVar = h.cssvar(color);
  if (cssVar != null) return cssVar;
  if (color.startsWith("$")) return;

  // `current` is the shorthand for the CSS `currentColor` keyword.
  if (color === "current") return "currentColor";

  // palette: name-step. When `name` is a known palette family, the step must
  // resolve — otherwise it's an invalid reference and we emit nothing.
  const dash = color.lastIndexOf("-");
  if (dash > 0) {
    const name = color.slice(0, dash);
    const family = theme.colors?.[name];
    if (family != null && typeof family === "object") {
      const step = color.slice(dash + 1);
      return (family as Record<string, unknown>)[step] != null ? `var(--color-${name}-${step})` : undefined;
    }
  }
  // raw CSS value (bare keyword, hex, function, currentColor, transparent, …)
  return color;
}

/**
 * Is `value` a *definite* color (not a bare/ambiguous ident)? Used by overloaded prefixes that
 * dispatch color-vs-other by format (e.g. `border:`): hex / color-function / `current` / a CSS
 * `<named-color>` / a resolved palette `name-NN` (optionally with a trailing `/NN` opacity). Non-color
 * idents (`stable`, `foobar`, …), `$x`, `[…]` and globals all return false.
 */
export function isDefiniteColor(value: string, theme: Theme): boolean {
  const [colorPart] = splitOpacity(value);
  if (colorPart[0] === "#" || colorPart.includes("(") || colorPart === "current") return true;
  if (cssNamedColors.has(colorPart.toLowerCase())) return true;
  const resolved = resolveColor(colorPart, theme);
  return typeof resolved === "string" && resolved.startsWith("var(--color-");
}

/**
 * Build a color-rule handler for any CSS property (`color`, `background-color`,
 * `accent-color`, …). Handles the shared color grammar plus a trailing `/NN`
 * opacity compiled with `color-mix(in oklab, …)`.
 */
export function colorHandler(property: string) {
  return ([, value]: RegExpMatchArray, { theme }: RuleContext<Theme>) => {
    const [colorPart, opacity] = splitOpacity(value);
    if (opacity != null && !isValidOpacityModifier(opacity)) return undefined;
    const resolved = resolveColor(colorPart, theme);
    // Invalid palette reference (e.g. `red-20`) — emit no declaration.
    if (resolved == null) return undefined;
    return { [property]: applyOpacity(resolved, opacity) };
  };
}

/**
 * Resolve a bare `value` as a color and assign it to `property`. A thin wrapper
 * over {@link colorHandler} for rules that already have a plain value (no regex
 * match), keeping the synthetic-match cast in one place.
 */
export function applyColor(property: string, value: string, theme: Theme): Record<string, string> | undefined {
  return colorHandler(property)(["", value] as unknown as RegExpMatchArray, { theme } as RuleContext<Theme>);
}
