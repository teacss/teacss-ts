import type { RuleContext } from "@teacss/core";
import { cssNamedColors, getOwn, h, toAsciiLowerCase } from "@teacss/rule-helpers";
import { isCssColorValue } from "@teacss/rule-helpers/css-value-syntax";
import { applyOpacity, isValidOpacityModifier, splitOpacity } from "@teacss/rule-helpers/value-resolvers";
import { DEFAULT_CONTRAST_STEP } from "../themes/roles";
import type { Theme } from "../types";

/**
 * Shared color grammar, reused by every color-valued rule (`text-color:`,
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
  // Stops fill custom-property slots, which reject CSS-wide keywords; the
  // full-surface spellings carry them.
  if (h.global(colorPart) != null) return undefined;
  const resolved = resolveColor(colorPart, theme);
  return resolved != null ? applyOpacity(resolved, opacity) : undefined;
}

/**
 * Resolve the color portion to a CSS value: arbitrary `[…]`, `$x` var, palette
 * var, `current`, or raw passthrough. Returns `undefined` for an invalid palette
 * reference — a value shaped `name-step` whose `name` is a known palette family
 * but whose `step` is absent (e.g. `red-20`), so the caller emits nothing rather
 * than bogus raw CSS like `color: red-20`.
 */
function resolveColor(color: string, theme: Theme, extraKeywords?: ReadonlySet<string>): string | undefined {
  // Arbitrary value `[…]`: strip brackets + expand `_`→space via the shared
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
    const colors = getOwn(theme as unknown as Record<string, Theme["colors"]>, "colors");
    const family = getOwn(colors, name);
    if (family != null && typeof family === "object") {
      const step = color.slice(dash + 1);
      if (getOwn(family as Record<string, unknown>, step) != null) return `var(--color-${name}-${step})`;
      // `000` is the text color on `800`/`850` solids; families that omit it default to white.
      return step === "000" ? `var(--color-${name}-000, ${DEFAULT_CONTRAST_STEP})` : undefined;
    }
  }
  // Raw CSS value: a complete standard <color> only — named or system keyword,
  // hex, or color function. A bare ident that is not a color (`10px`, `2x`, an
  // unregistered `brand-500`) emits nothing instead of an invalid declaration.
  if (extraKeywords?.has(color)) return color;
  return isCssColorValue(color) || h.global(color) != null ? color : undefined;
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
  if (cssNamedColors.has(toAsciiLowerCase(colorPart))) return true;
  const resolved = resolveColor(colorPart, theme);
  return typeof resolved === "string" && resolved.startsWith("var(--color-");
}

/**
 * Resolve a bare `value` as a color and assign it to `property`.
 */
export function applyColor(property: string, value: string, theme: Theme, extraKeywords?: ReadonlySet<string>): Record<string, string> | undefined {
  const [colorPart, opacity] = splitOpacity(value);
  if (opacity != null && !isValidOpacityModifier(opacity)) return undefined;
  // A CSS-wide keyword is not a <color>, so it cannot enter color-mix(); and
  // a `--T-*` slot owns one composed component, so CSS-wide keywords stay on
  // the full-surface spellings.
  if ((opacity != null || property.startsWith("--")) && h.global(colorPart) != null) return undefined;
  const resolved = resolveColor(colorPart, theme, extraKeywords);
  // Invalid palette reference (e.g. `red-20`) — emit no declaration.
  if (resolved == null) return undefined;
  // Neither can a keyword of the property (`auto`) or a CSS-wide keyword written in brackets.
  if (opacity != null && (h.global(resolved) != null || extraKeywords?.has(resolved))) return undefined;
  return { [property]: applyOpacity(resolved, opacity) };
}

/**
 * Adapt {@link applyColor} to a regex rule handler for any CSS color property.
 */
export function colorHandler(property: string, extraKeywords?: ReadonlySet<string>) {
  return ([, value]: RegExpMatchArray, { theme }: RuleContext<Theme>) => applyColor(property, value, theme, extraKeywords);
}
