import type { CSSValueInput, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, colorHandler, defineProperty, gradientAnglePattern, gradientRadialShapeSizes, gradientRadialShapes, h, isGradientAngle, makeStaticRules, placementMap, repeatMap, resolveGradientAngle, resolveGradientDirective, resolveGradientInterpolation, resolveStopColor } from "../helpers";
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

/** An angle geometry (linear & conic) = `<angle>` (number, optional unit) or arbitrary `[…]`. Anything else is an interpolation keyword. (Direction uses `bg-linear-to:`; position uses `bg-(radial|conic)-at:`.) */
function isAnglePosition(pos: string): boolean {
  return isGradientAngle(pos);
}
/** A radial geometry = shape/size keyword or arbitrary `[…]`. Anything else is an interpolation keyword. (`at <position>` uses `bg-radial-at:`.) */
function isRadialPosition(pos: string): boolean {
  return pos[0] === "[" || gradientRadialShapeSizes.has(pos);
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

const bgGradientMatcher = new RegExp(`^bg-(linear|radial|conic):(${gradientAnglePattern}|\\[.+?\\]|[a-z][a-z0-9-]*)(?:\\/(.+))?$`);

export const backgrounds: Rule<Theme>[] = [
  ...makeStaticRules("bg-position", constants.backgroundPositionValues, { property: "background-position", valueMap: placementMap }),
  ...makeStaticRules("bg-position-x", constants.backgroundPositionXValues, { property: "background-position-x" }),
  ...makeStaticRules("bg-position-y", constants.backgroundPositionYValues, { property: "background-position-y" }),
  ...makeStaticRules("bg-origin", constants.backgroundOriginValues, { property: "background-origin", valueMap: boxMap }),
  ...makeStaticRules("bg-repeat", constants.backgroundRepeatValues, { property: "background-repeat", valueMap: repeatMap }),
  ...makeStaticRules("bg-clip", constants.backgroundClipValues, { property: "background-clip", valueMap: boxMap }),
  ...makeStaticRules("bg-image", constants.backgroundImageValues, { property: "background-image" }),
  ...makeStaticRules("bg-attachment", constants.backgroundAttachmentValues, { property: "background-attachment" }),
  ...makeStaticRules("bg-size", constants.backgroundSizeValues, { property: "background-size", valueMap: { full: "100%" } }),

  // ── gradient engine ───────────────────────────────────────────────────────────
  ...(["linear", "radial", "conic"] as const).map((type) => [`bg-${type}`, { "background-image": `${type}-gradient(var(--T-bg-gradient-stops))` }] as Rule<Theme>),
  // ── non-gradient longhands ───────────────────────────────────────────────────
  // background-color — `bg-color:` only (no bare `bg:` / `background:` shorthand).
  [/^bg-color:([^-].*)$/, bgColor, { autocomplete: "bg-color:$paletteColors" }],

  // Arbitrary-value / css-var fallbacks.
  // background-position: `bg-position:`. Keywords/combos static; <length-percentage> (`rem`)/`[…]`/`$var`/global via fallback.
  [/^bg-position:(.+)$/, ([, s]) => ({ "background-position": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-position:[]" }],
  [/^bg-position-x:(.+)$/, ([, s]) => ({ "background-position-x": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-position-x:[]" }],
  [/^bg-position-y:(.+)$/, ([, s]) => ({ "background-position-y": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-position-y:[]" }],
  [/^bg-image:(.+)$/, ([, s]) => ({ "background-image": h.bracket.cssvar.global(s) }), { autocomplete: "bg-image:[]" }],
  [/^bg-size:(.+)$/, ([, s]) => ({ "background-size": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-size:[]" }],
  [/^bg-repeat:(.+)$/, ([, s]) => ({ "background-repeat": h.bracket.cssvar.global(s) })],
  [/^bg-clip:(.+)$/, ([, s]) => ({ "background-clip": h.bracket.cssvar.global(s) })],
  [/^bg-origin:(.+)$/, ([, s]) => ({ "background-origin": h.bracket.cssvar.global(s) })],
  [/^bg-attachment:(.+)$/, ([, s]) => ({ "background-attachment": h.bracket.cssvar.global(s) })],

  // `bg-linear-to:<side-or-corner>` → `--T-bg-gradient-position: to <side>` (its own var; pure direction value). Optional `/<interpolation>`.
  [
    /^bg-linear-to:([^/]+)(?:\/(.+))?$/,
    (([, side, mod]: string[]) => {
      const position = resolveGradientDirective("to", side);
      if (position == null) return;
      const css: Record<string, string> = { "--T-bg-gradient-position": position };
      if (mod != null) {
        const interp = resolveGradientInterpolation(mod);
        if (interp == null) return;
        css["--T-bg-gradient-interp"] = interp;
      }
      css["background-image"] = "linear-gradient(var(--T-bg-gradient-stops))";
      return css;
    }) as never,
    { autocomplete: ["bg-linear-to:(top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  // `bg-(radial|conic)-at:<position>` → `--T-bg-gradient-at: at <position>` (its own var, composes with shape/size/angle). Optional `/<interpolation>`.
  [
    /^bg-(radial|conic)-at:([^/]+)(?:\/(.+))?$/,
    (([, type, pos, mod]: string[]) => {
      const at = resolveGradientDirective("at", pos);
      if (at == null) return;
      const css: Record<string, string> = { "--T-bg-gradient-at": at };
      if (mod != null) {
        const interp = resolveGradientInterpolation(mod);
        if (interp == null) return;
        css["--T-bg-gradient-interp"] = interp;
      }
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
    bgGradientMatcher,
    (([, type, pos, mod]: string[]) => {
      const css: Record<string, string> = {};
      if (pos != null) {
        const isPos = type === "radial" ? isRadialPosition : isAnglePosition;
        if (!isPos(pos)) {
          // bare value that isn't a geometry token (e.g. `oklch`, `longer`) IS the interpolation
          const interp = resolveGradientInterpolation(pos);
          if (interp == null) return;
          css["--T-bg-gradient-interp"] = interp;
        } else if (type === "radial") {
          if (pos[0] === "[") css["--T-bg-gradient-size"] = h.bracket(pos) ?? "";
          else if (gradientRadialShapes.has(pos)) css["--T-bg-gradient-shape"] = pos;
          else css["--T-bg-gradient-size"] = pos; // size keyword
        } else {
          const angle = resolveGradientAngle(pos, type === "conic");
          if (angle == null) return;
          css["--T-bg-gradient-position"] = angle;
        }
      }
      if (mod != null) {
        const interp = resolveGradientInterpolation(mod);
        if (interp == null) return;
        css["--T-bg-gradient-interp"] = interp;
      }
      css["background-image"] = `${type}-gradient(var(--T-bg-gradient-stops))`;
      return css;
    }) as never,
    { autocomplete: ["bg-(linear|radial|conic)", "bg-(linear|radial|conic):<num>", "bg-radial:(circle|ellipse|closest-side|farthest-corner)"] },
  ],
  // color stops: bg-from-/via-/to-<color>
  [/^bg-(from|via|to):(.+)$/, gradientColor as never, { autocomplete: ["bg-(from|via|to):$paletteColors"] }],
  // explicit stop position: bg-from-50%
  [/^bg-(from|via|to)-position:(.+)$/, (([, pos, v]: string[]) => ({ [`--T-bg-gradient-${pos}-position`]: h.bracket.cssvar.percent(v) })) as never, { autocomplete: ["bg-(from|via|to)-position:<percent>"] }],
];
