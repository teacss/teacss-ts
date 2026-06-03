import type { CSSValueInput, Rule, RuleContext } from "@teacss/core";
import { defineProperty, h, positionMap, resolveColor } from "../helpers";
import type { Theme } from "../types";

/**
 * Background gradient engine (teasim "Background gradients"): `bg-linear/radial/
 * conic` set up the gradient with a `--T-gradient-stops` chain; `bg-from/via/to`
 * set the color stops and positions. Mirrors teasim's `--ts-gradient-*` var
 * system with the `--T-` prefix.
 */

// Shared @property declarations (emitted with every gradient rule).
const gradientProps: CSSValueInput[] = [
  defineProperty("--T-gradient-position"),
  defineProperty("--T-gradient-from", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-gradient-via", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-gradient-to", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-gradient-stops"),
  defineProperty("--T-gradient-via-stops"),
  defineProperty("--T-gradient-from-position", { syntax: "<length-percentage>", initialValue: "0%" }),
  defineProperty("--T-gradient-via-position", { syntax: "<length-percentage>", initialValue: "50%" }),
  defineProperty("--T-gradient-to-position", { syntax: "<length-percentage>", initialValue: "100%" }),
];

const STOPS = "var(--T-gradient-via-stops, var(--T-gradient-position), var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-to) var(--T-gradient-to-position))";
const VIA_STOPS = "var(--T-gradient-position), var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-via) var(--T-gradient-via-position), var(--T-gradient-to) var(--T-gradient-to-position)";

/** `/oklch` etc → interpolation method; default `in oklab`. */
function resolveModifier(modifier?: string): string {
  if (!modifier) return "in oklab";
  if (modifier.startsWith("[") && modifier.endsWith("]")) return modifier.slice(1, -1).replace(/_/g, " ");
  if (["longer", "shorter", "increasing", "decreasing"].includes(modifier)) return `in oklch ${modifier} hue`;
  return `in ${modifier}`;
}

function gradientColor([, pos, raw]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  // `bg-from-50%` → a position, not a color.
  const asPos = h.bracket.cssvar.percent(raw);
  if (raw.endsWith("%") || (asPos != null && /^\d/.test(raw) && raw.includes("%"))) {
    return [{ [`--T-gradient-${pos}-position`]: asPos }, ...gradientProps];
  }
  const color = resolveColor(raw, theme);
  if (!color) return;
  const css: Record<string, string> = { [`--T-gradient-${pos}`]: color };
  if (pos === "from" || pos === "to") css["--T-gradient-stops"] = STOPS;
  else if (pos === "via") {
    css["--T-gradient-via-stops"] = VIA_STOPS;
    css["--T-gradient-stops"] = "var(--T-gradient-via-stops)";
  }
  return [css, ...gradientProps];
}

export const gradients: Rule<Theme>[] = [
  // angle: bg-linear-45 (deg) / bg-conic-90 / arbitrary bg-linear-[0.5turn]
  [
    /^bg-(linear|radial|conic)-(\d+|\[.+?\])(?:\/(.+))?$/,
    (([, type, deg, mod]: string[]) => {
      const angle = deg[0] === "[" ? h.bracket(deg) : `${deg}deg`;
      return { "--T-gradient-position": `${angle} ${resolveModifier(mod)}`.trim(), "background-image": `${type}-gradient(var(--T-gradient-stops))` };
    }) as never,
    { autocomplete: ["bg-(linear|radial|conic)-<num>"] },
  ],
  // direction: bg-linear-to-top-right (+ optional /modifier)
  [
    /^bg-(linear|radial|conic)(?:-to-(top|top-right|top-left|bottom|bottom-right|bottom-left|left|right))?(?:\/(.+))?$/,
    (([, kind, dir, mod]: string[]) => {
      const dirPart = dir ? `to ${positionMap[dir] ?? dir.replace("-", " ")} ` : "";
      return { "--T-gradient-position": (dirPart + resolveModifier(mod)).trim(), "background-image": `${kind}-gradient(var(--T-gradient-stops))` };
    }) as never,
    { autocomplete: ["bg-(linear|radial|conic)", "bg-(linear|radial|conic)-to-(top|bottom|left|right)"] },
  ],
  // color stops: bg-from-/via-/to-<color>
  [/^bg-(from|via|to):(.+)$/, gradientColor as never, { autocomplete: ["bg-(from|via|to):$colors"] }],
  // explicit stop position: bg-from-50%
  [/^bg-(from|via|to)-position:(.+)$/, (([, pos, v]: string[]) => ({ [`--T-gradient-${pos}-position`]: h.bracket.cssvar.percent(v) })) as never, { autocomplete: ["bg-(from|via|to)-position:<percent>"] }],
];
