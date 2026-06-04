import type { RuleContext } from "@teacss/core";
import { isArbitrary } from "@teacss/core";
import type { Theme } from "../types";
import { h } from "./index";

/**
 * Shared color grammar (#13), reused by every color-valued rule (`c:`, `bg:`,
 * `accent:`, `caret:`, …): palette `name-NN`, arbitrary `[…]`, `$x` css-var,
 * `current` alias, raw passthrough, and a trailing `/NN` opacity compiled with
 * `color-mix(in oklab, …)`.
 */

/**
 * CSS Color 4 `<named-color>` set (+ `transparent`), the single source of truth for recognizing a
 * bare keyword as a color. Case-insensitive — compare against `value.toLowerCase()`.
 */
export const cssNamedColors: ReadonlySet<string> = new Set([
  "transparent",
  "aliceblue",
  "antiquewhite",
  "aqua",
  "aquamarine",
  "azure",
  "beige",
  "bisque",
  "black",
  "blanchedalmond",
  "blue",
  "blueviolet",
  "brown",
  "burlywood",
  "cadetblue",
  "chartreuse",
  "chocolate",
  "coral",
  "cornflowerblue",
  "cornsilk",
  "crimson",
  "cyan",
  "darkblue",
  "darkcyan",
  "darkgoldenrod",
  "darkgray",
  "darkgreen",
  "darkgrey",
  "darkkhaki",
  "darkmagenta",
  "darkolivegreen",
  "darkorange",
  "darkorchid",
  "darkred",
  "darksalmon",
  "darkseagreen",
  "darkslateblue",
  "darkslategray",
  "darkslategrey",
  "darkturquoise",
  "darkviolet",
  "deeppink",
  "deepskyblue",
  "dimgray",
  "dimgrey",
  "dodgerblue",
  "firebrick",
  "floralwhite",
  "forestgreen",
  "fuchsia",
  "gainsboro",
  "ghostwhite",
  "gold",
  "goldenrod",
  "gray",
  "green",
  "greenyellow",
  "grey",
  "honeydew",
  "hotpink",
  "indianred",
  "indigo",
  "ivory",
  "khaki",
  "lavender",
  "lavenderblush",
  "lawngreen",
  "lemonchiffon",
  "lightblue",
  "lightcoral",
  "lightcyan",
  "lightgoldenrodyellow",
  "lightgray",
  "lightgreen",
  "lightgrey",
  "lightpink",
  "lightsalmon",
  "lightseagreen",
  "lightskyblue",
  "lightslategray",
  "lightslategrey",
  "lightsteelblue",
  "lightyellow",
  "lime",
  "limegreen",
  "linen",
  "magenta",
  "maroon",
  "mediumaquamarine",
  "mediumblue",
  "mediumorchid",
  "mediumpurple",
  "mediumseagreen",
  "mediumslateblue",
  "mediumspringgreen",
  "mediumturquoise",
  "mediumvioletred",
  "midnightblue",
  "mintcream",
  "mistyrose",
  "moccasin",
  "navajowhite",
  "navy",
  "oldlace",
  "olive",
  "olivedrab",
  "orange",
  "orangered",
  "orchid",
  "palegoldenrod",
  "palegreen",
  "paleturquoise",
  "palevioletred",
  "papayawhip",
  "peachpuff",
  "peru",
  "pink",
  "plum",
  "powderblue",
  "purple",
  "rebeccapurple",
  "red",
  "rosybrown",
  "royalblue",
  "saddlebrown",
  "salmon",
  "sandybrown",
  "seagreen",
  "seashell",
  "sienna",
  "silver",
  "skyblue",
  "slateblue",
  "slategray",
  "slategrey",
  "snow",
  "springgreen",
  "steelblue",
  "tan",
  "teal",
  "thistle",
  "tomato",
  "turquoise",
  "violet",
  "wheat",
  "white",
  "whitesmoke",
  "yellow",
  "yellowgreen",
]);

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
  if (isArbitrary(color)) return h.bracket(color);

  // css-var shorthand: `$x` → `var(--x)`, `$x,fallback` → `var(--x, fallback)`.
  const cssVar = h.cssvar(color);
  if (cssVar != null) return cssVar;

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
 * dispatch color-vs-other by format (e.g. `scrollbar:`): hex / color-function / `current` / a CSS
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
    const resolved = resolveColor(colorPart, theme);
    // Invalid palette reference (e.g. `red-20`) — emit no declaration.
    if (resolved == null) return undefined;

    // Opacity only applies when `/NN` is a number 0–100.
    if (opacity != null && /^\d{1,3}$/.test(opacity)) {
      const pct = Math.min(100, Number(opacity));
      return { [property]: `color-mix(in oklab, ${resolved} ${pct}%, transparent)` };
    }
    return { [property]: resolved };
  };
}
