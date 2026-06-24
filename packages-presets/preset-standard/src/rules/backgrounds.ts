import type { CSSValueInput, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, colorHandler, defineProperty, h, makeStaticRules, placementMap, repeatMap, resolveStopColor } from "../helpers";
import type { Theme } from "../types";

const bgColor = colorHandler("background-color");

/**
 * Background utilities. Two parts:
 *   1. non-gradient longhands — each prefix maps 1:1 to its property (no `bg:` overload,
 *      no `background` shorthand — v00.01): `bg-color:` → background-color, `bg-position:` →
 *      background-position, plus `bg-origin:` / `bg-repeat:` / `bg-clip:` / `bg-image:` /
 *      `bg-attachment:` / `bg-size:`. (`background-blend-mode` lives in compositing.ts.)
 *   2. the gradient engine — `bg-linear/radial/conic`, `bg-linear-to:`, `bg-(radial|conic)-at:`,
 *      and `bg-from/via/to` color stops, composed from independent `--T-bg-gradient-*` component
 *      vars so utilities stack instead of overwriting.
 */

// ── gradient engine ───────────────────────────────────────────────────────────
// Shared @property declarations (emitted with the color-stop rules).
const gradientProps: CSSValueInput[] = [
  defineProperty("--T-bg-gradient-position"),
  defineProperty("--T-bg-gradient-shape"),
  defineProperty("--T-bg-gradient-size"),
  defineProperty("--T-bg-gradient-at"),
  defineProperty("--T-bg-gradient-interp"),
  defineProperty("--T-bg-gradient-from", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-bg-gradient-via", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-bg-gradient-to", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-bg-gradient-stops"),
  defineProperty("--T-bg-gradient-via-stops"),
  defineProperty("--T-bg-gradient-from-position", { syntax: "<length-percentage>", initialValue: "0%" }),
  defineProperty("--T-bg-gradient-via-position", { syntax: "<length-percentage>", initialValue: "50%" }),
  defineProperty("--T-bg-gradient-to-position", { syntax: "<length-percentage>", initialValue: "100%" }),
];

// The gradient first-part, composed from independent component vars so utilities stack
// instead of overwriting: linear → position(angle/dir); radial → shape+size; conic →
// position(from <angle>); `-at:` → at; interpolation is always its own var (default `in oklab`).
const FIRST = "var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab)";
const STOPS = `var(--T-bg-gradient-via-stops, ${FIRST}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position))`;
const VIA_STOPS = `${FIRST}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position)`;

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

/** An angle geometry (linear & conic) = `<angle>` (number, optional unit) or arbitrary `[…]`. Anything else is an interpolation keyword. (Direction uses `bg-linear-to:`; position uses `bg-(radial|conic)-at:`.) */
function isAnglePosition(pos: string): boolean {
  return pos[0] === "[" || ANGLE_RE.test(pos);
}
/** A radial geometry = shape/size keyword or arbitrary `[…]`. Anything else is an interpolation keyword. (`at <position>` uses `bg-radial-at:`.) */
function isRadialPosition(pos: string): boolean {
  return pos[0] === "[" || RADIAL_SHAPE_SIZE.has(pos);
}

/** `bg-linear-to:<side>` / `bg-(radial|conic)-at:<pos>` → `<kw> <placement>` (placement keyword → spaced, arbitrary `[…]`, `$var`). */
function resolveDirective(kw: string, val: string): string {
  return `${kw} ${h.bracket.cssvar(val) ?? placementMap[val] ?? val.replace(/-/g, " ")}`;
}

/** angle geometry value (linear & conic): `45`→`45deg`, `30deg`/`0.5turn`→as-is, `[…]`→arbitrary (verbatim). `from` prefixes the conic `from <angle>`. */
function resolveAngle(pos: string, from: boolean): string {
  if (pos[0] === "[") return h.bracket(pos) ?? "";
  const angle = pos.match(ANGLE_RE);
  if (!angle) return "";
  const deg = angle[2] ? pos : `${pos}deg`;
  return from ? `from ${deg}` : deg;
}

function gradientColor([, pos, raw]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  // bare percentage (`bg-from:50%`) → a stop position, not a color.
  const asPos = h.bracket.cssvar.percent(raw);
  if (asPos != null && raw.endsWith("%")) {
    return [{ [`--T-bg-gradient-${pos}-position`]: asPos }, ...gradientProps];
  }
  // color stop (with optional `/NN` opacity → color-mix). Non-color → caller already handled position above.
  const color = resolveStopColor(raw, theme);
  if (!color) return;
  const css: Record<string, string> = { [`--T-bg-gradient-${pos}`]: color };
  if (pos === "from" || pos === "to") css["--T-bg-gradient-stops"] = STOPS;
  else if (pos === "via") {
    css["--T-bg-gradient-via-stops"] = VIA_STOPS;
    css["--T-bg-gradient-stops"] = "var(--T-bg-gradient-via-stops)";
  }
  return [css, ...gradientProps];
}

export const backgrounds: Rule<Theme>[] = [
  // ── non-gradient longhands ───────────────────────────────────────────────────
  // background-color — `bg-color:` only (no bare `bg:` / `background:` shorthand).
  [/^bg-color:([^-].*)$/, bgColor, { autocomplete: "bg-color:$colors" }],
  ...makeStaticRules("bg-position", constants.backgroundPositionValues, { property: "background-position", valueMap: placementMap }),
  ...makeStaticRules("bg-origin", constants.backgroundOriginValues, { property: "background-origin", valueMap: boxMap }),
  ...makeStaticRules("bg-repeat", constants.backgroundRepeatValues, { property: "background-repeat", valueMap: repeatMap }),
  ...makeStaticRules("bg-clip", constants.backgroundClipValues, { property: "background-clip", valueMap: boxMap }),
  ...makeStaticRules("bg-image", constants.backgroundImageValues, { property: "background-image" }),
  ...makeStaticRules("bg-attachment", constants.backgroundAttachmentValues, { property: "background-attachment" }),
  ...makeStaticRules("bg-size", constants.backgroundSizeValues, { property: "background-size", valueMap: { full: "100%" } }),

  // Arbitrary-value / css-var fallbacks.
  // background-position: `bg-position:` (full) + `bg:` (keyword overload). Keywords/combos static; <length-percentage> (`rem`)/`[…]`/`$var`/global via fallback.
  [/^bg-position:(.+)$/, ([, s]) => ({ "background-position": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-position:[]" }],
  [/^bg-image:(.+)$/, ([, s]) => ({ "background-image": h.bracket.cssvar.global(s) }), { autocomplete: "bg-image:[]" }],
  [/^bg-size:(.+)$/, ([, s]) => ({ "background-size": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-size:[]" }],
  [/^bg-repeat:(.+)$/, ([, s]) => ({ "background-repeat": h.bracket.cssvar.global(s) })],
  [/^bg-clip:(.+)$/, ([, s]) => ({ "background-clip": h.bracket.cssvar.global(s) })],
  [/^bg-origin:(.+)$/, ([, s]) => ({ "background-origin": h.bracket.cssvar.global(s) })],
  [/^bg-attachment:(.+)$/, ([, s]) => ({ "background-attachment": h.bracket.cssvar.global(s) })],

  // ── gradient engine ───────────────────────────────────────────────────────────
  // `bg-linear-to:<side-or-corner>` → `--T-bg-gradient-position: to <side>` (its own var; pure direction value). Optional `/<interpolation>`.
  [
    /^bg-linear-to:([^/]+)(?:\/(.+))?$/,
    (([, side, mod]: string[]) => {
      const css: Record<string, string> = { "--T-bg-gradient-position": resolveDirective("to", side) };
      if (mod != null) css["--T-bg-gradient-interp"] = resolveModifier(mod);
      css["background-image"] = "linear-gradient(var(--T-bg-gradient-stops))";
      return css;
    }) as never,
    { autocomplete: ["bg-linear-to:(top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  // `bg-(radial|conic)-at:<position>` → `--T-bg-gradient-at: at <position>` (its own var, composes with shape/size/angle). Optional `/<interpolation>`.
  [
    /^bg-(radial|conic)-at:([^/]+)(?:\/(.+))?$/,
    (([, type, pos, mod]: string[]) => {
      const css: Record<string, string> = { "--T-bg-gradient-at": resolveDirective("at", pos) };
      if (mod != null) css["--T-bg-gradient-interp"] = resolveModifier(mod);
      css["background-image"] = `${type}-gradient(var(--T-bg-gradient-stops))`;
      return css;
    }) as never,
    { autocomplete: ["bg-(radial|conic)-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  // `bg-(linear|radial|conic)` is the key; value after `:` is the geometry, optionally `/<interpolation>`. Each part lands in its
  // own component var so utilities STACK instead of overwriting: angle/direction → `--T-bg-gradient-position`, radial shape →
  // `--T-bg-gradient-shape`, radial size → `--T-bg-gradient-size`, interpolation → `--T-bg-gradient-interp` (`-at:` sets `--T-bg-gradient-at`).
  //   linear: bg-linear:45 (deg) · bg-linear:[0.5turn] + bg-linear-to:top-right (direction)
  //   radial: bg-radial:circle (shape) · bg-radial:closest-side (size) + bg-radial-at:center (position)   conic: bg-conic:90 (→ from 90deg) + bg-conic-at:center
  //   `/` is strictly a geometry→interpolation separator. Interpolation-only is written bare (the value is then an
  //   interpolation keyword by format): bg-linear:oklch · bg-linear:longer · bg-linear:srgb-linear. There is no leading-`/` form.
  [
    /^bg-(linear|radial|conic)(?::([\d.]+(?:deg|grad|rad|turn)?|\[.+?\]|[a-z][a-z0-9-]*)(?:\/(.+))?)?$/,
    (([, type, pos, mod]: string[]) => {
      const css: Record<string, string> = {};
      if (pos != null) {
        const isPos = type === "radial" ? isRadialPosition : isAnglePosition;
        if (!isPos(pos)) {
          // bare value that isn't a geometry token (e.g. `oklch`, `longer`) IS the interpolation
          css["--T-bg-gradient-interp"] = resolveModifier(pos);
        } else if (type === "radial") {
          if (pos[0] === "[") css["--T-bg-gradient-size"] = h.bracket(pos) ?? "";
          else if (RADIAL_SHAPE.has(pos)) css["--T-bg-gradient-shape"] = pos;
          else css["--T-bg-gradient-size"] = pos; // size keyword
        } else {
          css["--T-bg-gradient-position"] = resolveAngle(pos, type === "conic");
        }
      }
      if (mod != null) css["--T-bg-gradient-interp"] = resolveModifier(mod);
      css["background-image"] = `${type}-gradient(var(--T-bg-gradient-stops))`;
      return css;
    }) as never,
    { autocomplete: ["bg-(linear|radial|conic)", "bg-(linear|radial|conic):<num>", "bg-radial:(circle|ellipse|closest-side|farthest-corner)"] },
  ],
  // color stops: bg-from-/via-/to-<color>
  [/^bg-(from|via|to):(.+)$/, gradientColor as never, { autocomplete: ["bg-(from|via|to):$colors"] }],
  // explicit stop position: bg-from-50%
  [/^bg-(from|via|to)-position:(.+)$/, (([, pos, v]: string[]) => ({ [`--T-bg-gradient-${pos}-position`]: h.bracket.cssvar.percent(v) })) as never, { autocomplete: ["bg-(from|via|to)-position:<percent>"] }],
];
