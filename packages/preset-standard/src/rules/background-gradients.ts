import type { CSSValueInput, Rule, RuleContext } from "@teacss/core";
import { defineProperty, h, placementMap, resolveColor, splitOpacity } from "../helpers";
import type { Theme } from "../types";

/**
 * Background gradient engine (teasim "Background gradients"). The gradient first-part is
 * composed from independent component vars so utilities stack instead of overwriting:
 *   bg-linear/radial/conic — geometry: angle / shape / size / interpolation
 *                            (→ --T-gradient-position / -shape / -size / -interp)
 *   bg-linear-to:          — linear direction          (→ --T-gradient-position: to <side>)
 *   bg-(radial|conic)-at:  — radial/conic position      (→ --T-gradient-at: at <position>)
 *   bg-from/via/to         — color stops + positions, assembled into the --T-gradient-stops chain
 * Mirrors teasim's `--ts-gradient-*` var system with the `--T-` prefix.
 */

// Shared @property declarations (emitted with the color-stop rules).
const gradientProps: CSSValueInput[] = [
  defineProperty("--T-gradient-position"),
  defineProperty("--T-gradient-shape"),
  defineProperty("--T-gradient-size"),
  defineProperty("--T-gradient-at"),
  defineProperty("--T-gradient-interp"),
  defineProperty("--T-gradient-from", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-gradient-via", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-gradient-to", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-gradient-stops"),
  defineProperty("--T-gradient-via-stops"),
  defineProperty("--T-gradient-from-position", { syntax: "<length-percentage>", initialValue: "0%" }),
  defineProperty("--T-gradient-via-position", { syntax: "<length-percentage>", initialValue: "50%" }),
  defineProperty("--T-gradient-to-position", { syntax: "<length-percentage>", initialValue: "100%" }),
];

// The gradient first-part, composed from independent component vars so utilities stack
// instead of overwriting: linear → position(angle/dir); radial → shape+size; conic →
// position(from <angle>); `-at:` → at; interpolation is always its own var (default `in oklab`).
const FIRST =
  "var(--T-gradient-position,) var(--T-gradient-shape,) var(--T-gradient-size,) var(--T-gradient-at,) var(--T-gradient-interp, in oklab)";
const STOPS = `var(--T-gradient-via-stops, ${FIRST}, var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-to) var(--T-gradient-to-position))`;
const VIA_STOPS = `${FIRST}, var(--T-gradient-from) var(--T-gradient-from-position), var(--T-gradient-via) var(--T-gradient-via-position), var(--T-gradient-to) var(--T-gradient-to-position)`;

/**
 * `/<interpolation>` → `<color-interpolation-method>`; `in` is always prepended. Default `in oklab`.
 *   oklch → in oklch · hsl → in hsl · longer → in oklch longer hue
 *   oklch-longer → in oklch longer hue · hsl-shorter → in hsl shorter hue
 *   srgb-linear / display-p3 → in srgb-linear / in display-p3 (hyphen kept — not a hue method)
 *   [in_oklch_longer_hue] → arbitrary (underscore → space)
 */
function resolveModifier(modifier?: string): string {
  if (!modifier) return "in oklab";
  if (modifier.startsWith("[") && modifier.endsWith("]")) return modifier.slice(1, -1).replace(/_/g, " ");
  if (["longer", "shorter", "increasing", "decreasing"].includes(modifier)) return `in oklch ${modifier} hue`;
  const hue = modifier.match(/^(.+)-(longer|shorter|increasing|decreasing)$/);
  if (hue) return `in ${hue[1]} ${hue[2]} hue`;
  return `in ${modifier}`;
}

const RADIAL_SHAPE = new Set(["circle", "ellipse"]);
const RADIAL_SHAPE_SIZE = new Set(["circle", "ellipse", "closest-side", "closest-corner", "farthest-side", "farthest-corner"]);
/** `<number>` (→ deg) or `<number><deg|grad|rad|turn>` (as-is). */
const ANGLE_RE = /^([\d.]+)(deg|grad|rad|turn)?$/;

/** A linear position = `<angle>` (number, optional unit) or arbitrary `[…]`. Anything else is an interpolation keyword. (`to <side-or-corner>` uses `bg-linear-to:`.) */
function isLinearPosition(pos: string): boolean {
  return pos[0] === "[" || ANGLE_RE.test(pos);
}
/** A radial position = shape/size keyword or arbitrary `[…]`. Anything else is an interpolation keyword. (`at <position>` uses `bg-radial-at:`.) */
function isRadialPosition(pos: string): boolean {
  return pos[0] === "[" || RADIAL_SHAPE_SIZE.has(pos);
}
/** A conic position = `<angle>` (number, optional unit) or arbitrary `[…]`. Anything else is an interpolation keyword. (`at <position>` uses `bg-conic-at:`.) */
function isConicPosition(pos: string): boolean {
  return pos[0] === "[" || ANGLE_RE.test(pos);
}

/** `bg-linear-to:<side>` / `bg-(radial|conic)-at:<pos>` → `<kw> <placement>` (placement keyword → spaced, arbitrary `[…]`, `$var`). */
function resolveDirective(kw: string, val: string): string {
  return `${kw} ${h.bracket.cssvar(val) ?? placementMap[val] ?? val.replace(/-/g, " ")}`;
}

/** linear position value: `45`→`45deg`, `30deg`/`0.5turn`→as-is, `[…]`→arbitrary `<angle>`, empty→default. (`to <side>` uses `bg-linear-to:`.) */
function resolveGradientPosition(pos?: string): string {
  if (!pos) return "";
  if (pos[0] === "[") return h.bracket(pos) ?? "";
  const angle = pos.match(ANGLE_RE);
  if (angle) return angle[2] ? pos : `${pos}deg`;
  return "";
}

/** conic position value: `45`→`from 45deg`, `0.5turn`→`from 0.5turn`, `[…]`→arbitrary, empty→default. */
function resolveConicPosition(pos?: string): string {
  if (!pos) return "";
  if (pos[0] === "[") return h.bracket(pos) ?? "";
  const angle = pos.match(ANGLE_RE);
  if (angle) return `from ${angle[2] ? pos : `${pos}deg`}`;
  return "";
}

function gradientColor([, pos, raw]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  // bare percentage (`bg-from:50%`) → a stop position, not a color.
  const asPos = h.bracket.cssvar.percent(raw);
  if (raw.endsWith("%") || (asPos != null && /^\d/.test(raw) && raw.includes("%"))) {
    return [{ [`--T-gradient-${pos}-position`]: asPos }, ...gradientProps];
  }
  // color, with optional `/NN` opacity → color-mix (same grammar as colorHandler).
  const [colorPart, opacity] = splitOpacity(raw);
  const resolved = resolveColor(colorPart, theme);
  if (!resolved) return;
  const color = opacity != null && /^\d{1,3}$/.test(opacity) ? `color-mix(in oklab, ${resolved} ${Math.min(100, Number(opacity))}%, transparent)` : resolved;
  const css: Record<string, string> = { [`--T-gradient-${pos}`]: color };
  if (pos === "from" || pos === "to") css["--T-gradient-stops"] = STOPS;
  else if (pos === "via") {
    css["--T-gradient-via-stops"] = VIA_STOPS;
    css["--T-gradient-stops"] = "var(--T-gradient-via-stops)";
  }
  return [css, ...gradientProps];
}

export const gradients: Rule<Theme>[] = [
  // `bg-linear-to:<side-or-corner>` → `--T-gradient-position: to <side>` (its own var; pure direction value). Optional `/<interpolation>`.
  [
    /^bg-linear-to:([^/]+)(?:\/(.+))?$/,
    (([, side, mod]: string[]) => {
      const css: Record<string, string> = { "--T-gradient-position": resolveDirective("to", side) };
      if (mod != null) css["--T-gradient-interp"] = resolveModifier(mod);
      css["background-image"] = "linear-gradient(var(--T-gradient-stops))";
      return css;
    }) as never,
    { autocomplete: ["bg-linear-to:(top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  // `bg-(radial|conic)-at:<position>` → `--T-gradient-at: at <position>` (its own var, composes with shape/size/angle). Optional `/<interpolation>`.
  [
    /^bg-(radial|conic)-at:([^/]+)(?:\/(.+))?$/,
    (([, type, pos, mod]: string[]) => {
      const css: Record<string, string> = { "--T-gradient-at": resolveDirective("at", pos) };
      if (mod != null) css["--T-gradient-interp"] = resolveModifier(mod);
      css["background-image"] = `${type}-gradient(var(--T-gradient-stops))`;
      return css;
    }) as never,
    { autocomplete: ["bg-(radial|conic)-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  // `bg-(linear|radial|conic)` is the key; value after `:` is the geometry, optionally `/<interpolation>`. Each part lands in its
  // own component var so utilities STACK instead of overwriting: angle/direction → `--T-gradient-position`, radial shape →
  // `--T-gradient-shape`, radial size → `--T-gradient-size`, interpolation → `--T-gradient-interp` (`-at:` sets `--T-gradient-at`).
  //   linear: bg-linear:45 (deg) · bg-linear:[0.5turn] + bg-linear-to:top-right (direction)
  //   radial: bg-radial:circle (shape) · bg-radial:closest-side (size) + bg-radial-at:center (position)   conic: bg-conic:90 (→ from 90deg) + bg-conic-at:center
  //   `/` is strictly a geometry→interpolation separator. Interpolation-only is written bare (the value is then an
  //   interpolation keyword by format): bg-linear:oklch · bg-linear:longer · bg-linear:srgb-linear. There is no leading-`/` form.
  [
    /^bg-(linear|radial|conic)(?::([\d.]+(?:deg|grad|rad|turn)?|\[.+?\]|[a-z][a-z0-9-]*)(?:\/(.+))?)?$/,
    (([, type, pos, mod]: string[]) => {
      const css: Record<string, string> = {};
      if (pos != null) {
        const isPos = type === "radial" ? isRadialPosition : type === "conic" ? isConicPosition : isLinearPosition;
        if (!isPos(pos)) {
          // bare value that isn't a geometry token (e.g. `oklch`, `longer`) IS the interpolation
          css["--T-gradient-interp"] = resolveModifier(pos);
        } else if (type === "radial") {
          if (pos[0] === "[") css["--T-gradient-size"] = h.bracket(pos) ?? "";
          else if (RADIAL_SHAPE.has(pos)) css["--T-gradient-shape"] = pos;
          else css["--T-gradient-size"] = pos; // size keyword
        } else {
          css["--T-gradient-position"] = type === "conic" ? resolveConicPosition(pos) : resolveGradientPosition(pos);
        }
      }
      if (mod != null) css["--T-gradient-interp"] = resolveModifier(mod);
      css["background-image"] = `${type}-gradient(var(--T-gradient-stops))`;
      return css;
    }) as never,
    { autocomplete: ["bg-(linear|radial|conic)", "bg-(linear|radial|conic):<num>", "bg-radial:(circle|ellipse|closest-side|farthest-corner)"] },
  ],
  // color stops: bg-from-/via-/to-<color>
  [/^bg-(from|via|to):(.+)$/, gradientColor as never, { autocomplete: ["bg-(from|via|to):$colors"] }],
  // explicit stop position: bg-from-50%
  [/^bg-(from|via|to)-position:(.+)$/, (([, pos, v]: string[]) => ({ [`--T-gradient-${pos}-position`]: h.bracket.cssvar.percent(v) })) as never, { autocomplete: ["bg-(from|via|to)-position:<percent>"] }],
];
