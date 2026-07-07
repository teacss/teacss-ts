import type { CSSObject, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, defineProperty, h, linearMap, makeStaticRules, numberResolver, placementMap, repeatMap, resolvePosition, resolveStopColor } from "../helpers";
import type { Theme } from "../types";

/**
 * Masking utilities. Two parts, in emission order:
 *   1. the mask gradient image engine — edge masks (`mask-t/r/b/l/x/y-from/to`) and
 *      `mask-linear/radial/conic-from/to`, composed into `mask-image` via `--T-mask-*` vars;
 *   2. mask static (non-gradient) properties — clip / origin / repeat / type / mode /
 *      composite / size / position / image, plus `clip-path`.
 */

const MASK_INITIAL = "linear-gradient(#fff, #fff)";
const MASK_GRADIENTS = ["linear", "radial", "conic"] as const;
type MaskGradient = (typeof MASK_GRADIENTS)[number];
const MASK_RADIAL_SHAPES = new Set(["circle", "ellipse"]);
const MASK_RADIAL_SIZES = new Set(["closest-side", "closest-corner", "farthest-side", "farthest-corner"]);
const baseMaskImage: CSSObject = {
  "mask-image": "var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic)",
  "mask-composite": "intersect",
};
const EXPLICIT_ANGLE_RE = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:deg|grad|rad|turn)$/;

function maskGradientSetup(gradient: MaskGradient, val = ""): (CSSValueInput | string)[] | undefined {
  const css: CSSObject = { ...baseMaskImage };
  const props: (CSSValueInput | string)[] = [];
  props.push(...MASK_GRADIENTS.map((g) => defineProperty(`--T-mask-${g}`, { initialValue: MASK_INITIAL })));

  if (gradient === "radial") {
    css["--T-mask-radial"] = "radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)))";
    if (val === "") css["--T-mask-radial-size"] = "";
    else if (MASK_RADIAL_SHAPES.has(val)) css["--T-mask-radial-shape"] = val;
    else if (MASK_RADIAL_SIZES.has(val)) css["--T-mask-radial-size"] = val;
    else {
      const size = h.bracket.cssvar.rem(val);
      if (size == null) return;
      css["--T-mask-radial-size"] = size;
    }
  } else {
    css[`--T-mask-${gradient}`] = `${gradient}-gradient(var(--T-mask-${gradient}-stops, var(--T-mask-${gradient}-position)))`;
    if (val === "") css[`--T-mask-${gradient}-position`] = "";
    else if (numberResolver(val) != null) css[`--T-mask-${gradient}-position`] = `calc(1deg * ${h.bracket.cssvar.number(val)})`;
    else if (EXPLICIT_ANGLE_RE.test(val)) css[`--T-mask-${gradient}-position`] = val;
    else {
      const position = h.bracket.cssvar.fraction(val);
      if (position == null) return;
      css[`--T-mask-${gradient}-position`] = position;
    }
  }

  if (gradient === "radial") {
    props.push(defineProperty("--T-mask-radial-shape", { initialValue: "ellipse" }), defineProperty("--T-mask-radial-size", { initialValue: "farthest-corner" }));
  }
  if (gradient === "conic") props.push(defineProperty("--T-mask-conic-at", { initialValue: "center" }));
  props.push(gradient === "radial" ? defineProperty("--T-mask-radial-position", { initialValue: "center" }) : defineProperty(`--T-mask-${gradient}-position`, { syntax: "<angle>", initialValue: "0deg" }), defineProperty(`--T-mask-${gradient}-via-stops`));
  props.push(
    ...["from", "via", "to"].flatMap((p) => [
      defineProperty(`--T-mask-${gradient}-${p}-position`, { syntax: "<length-percentage>", initialValue: p === "from" ? "0%" : p === "via" ? "50%" : "100%" }),
      defineProperty(`--T-mask-${gradient}-${p}-color`, { syntax: "<color>", initialValue: p === "from" ? "black" : "transparent" }),
    ]),
  );

  return [css, ...props];
}

/**
 * A mask stop value is either a color or a position. Resolve it into the right var
 * (mirrors bg-from's `gradientColor`): bare number → spacing-scale position; `%` → position;
 * otherwise a color (named / palette / hex / `current` / `$var`) with optional `/NN` opacity → color-mix.
 */
function applyMaskStop(css: CSSObject, posKey: string, colorKey: string, val: string, theme: Theme): void {
  if (!val) return;
  if (numberResolver(val) != null) {
    css[posKey] = `calc(var(--spacing) * ${h.bracket.cssvar.fraction.number(val)})`;
    return;
  }
  // `%` is always a position; otherwise resolve a color stop, falling back to a position.
  const color = val.endsWith("%") ? undefined : resolveStopColor(val, theme);
  if (color != null) css[colorKey] = color;
  else css[posKey] = h.bracket.cssvar.fraction.rem(val) ?? "";
}

function handleMaskImage([, gradient = "", direction, val = ""]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  const css: CSSObject = { ...baseMaskImage };
  const props: (CSSValueInput | string)[] = [];
  props.push(...MASK_GRADIENTS.map((g) => defineProperty(`--T-mask-${g}`, { initialValue: MASK_INITIAL })));

  if (gradient in linearMap) {
    // edge masks: mask-t/r/b/l/x/y → directional linear gradients
    css["--T-mask-linear"] = "var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top)";
    for (const dir of linearMap[gradient]) {
      css[`--T-mask-${dir}`] = `linear-gradient(to ${dir}, var(--T-mask-${dir}-from-color) var(--T-mask-${dir}-from-position), var(--T-mask-${dir}-to-color) var(--T-mask-${dir}-to-position))`;
      applyMaskStop(css, `--T-mask-${dir}-${direction}-position`, `--T-mask-${dir}-${direction}-color`, val, theme);
      props.push(...["from", "to"].flatMap((p) => [defineProperty(`--T-mask-${dir}-${p}-position`, { syntax: "<length-percentage>", initialValue: p === "from" ? "0%" : "100%" }), defineProperty(`--T-mask-${dir}-${p}-color`, { syntax: "<color>", initialValue: p === "from" ? "black" : "transparent" })]));
    }
    props.push(...["top", "right", "bottom", "left"].map((d) => defineProperty(`--T-mask-${d}`, { initialValue: MASK_INITIAL })));
  } else {
    // mask-linear/radial/conic
    if (direction == null) {
      return maskGradientSetup(gradient as MaskGradient, val);
    } else {
      // color/position stop: from | to | via. `via` switches in a 3-stop chain through the
      // `--T-mask-<g>-via-stops` conditional fallback (same mechanism as bg-via).
      const base = gradient === "radial" ? "var(--T-mask-radial-shape) var(--T-mask-radial-size) at var(--T-mask-radial-position)" : gradient === "conic" ? "from var(--T-mask-conic-position) at var(--T-mask-conic-at)" : "var(--T-mask-linear-position)";
      const stop = (p: string) => `var(--T-mask-${gradient}-${p}-color) var(--T-mask-${gradient}-${p}-position)`;
      if (direction === "via") {
        css[`--T-mask-${gradient}-via-stops`] = `${base}, ${stop("from")}, ${stop("via")}, ${stop("to")}`;
        css[`--T-mask-${gradient}-stops`] = `var(--T-mask-${gradient}-via-stops)`;
      } else {
        css[`--T-mask-${gradient}-stops`] = `var(--T-mask-${gradient}-via-stops, ${base}, ${stop("from")}, ${stop("to")})`;
      }
      css[`--T-mask-${gradient}`] = `${gradient}-gradient(var(--T-mask-${gradient}-stops))`;
      applyMaskStop(css, `--T-mask-${gradient}-${direction}-position`, `--T-mask-${gradient}-${direction}-color`, val, theme);
    }
    if (gradient === "radial") {
      props.push(defineProperty("--T-mask-radial-shape", { initialValue: "ellipse" }), defineProperty("--T-mask-radial-size", { initialValue: "farthest-corner" }));
    }
    if (gradient === "conic") props.push(defineProperty("--T-mask-conic-at", { initialValue: "center" }));
    // linear/conic `-position` is a pure angle → typed `<angle>` so it interpolates (transition/@keyframes a rotating
    // mask). radial `-position` is the center (keyword/length mix), so it stays untyped.
    props.push(gradient === "radial" ? defineProperty("--T-mask-radial-position", { initialValue: "center" }) : defineProperty(`--T-mask-${gradient}-position`, { syntax: "<angle>", initialValue: "0deg" }), defineProperty(`--T-mask-${gradient}-via-stops`));
    props.push(
      ...["from", "via", "to"].flatMap((p) => [
        defineProperty(`--T-mask-${gradient}-${p}-position`, { syntax: "<length-percentage>", initialValue: p === "from" ? "0%" : p === "via" ? "50%" : "100%" }),
        defineProperty(`--T-mask-${gradient}-${p}-color`, { syntax: "<color>", initialValue: p === "from" ? "black" : "transparent" }),
      ]),
    );
  }

  return [css, ...props];
}

/** `mask-(radial|conic)-at:<pos>` placement value → spaced (arbitrary `[…]`, `$var`, keyword/offset grammar). */
const resolvePlacement = (s: string): string | undefined => h.bracket.cssvar(s) ?? resolvePosition(s);

export const masking: Rule<Theme>[] = [
  // ── mask gradient image engine ───────────────────────────────────────────────
  // `mask-<key>` is the key; the stop value (color or position) is after `:`.
  //   color stops: mask-linear-from:<color> · mask-conic-to:<color> · mask-t-from:50% (edges)
  //   via (3-stop middle): mask-(linear|radial|conic)-via:<color> — not on edge masks
  //   position: mask-radial-at:<pos> / mask-conic-at:<pos> (placement keyword → spaced)
  //   gradient setup (bare/default + value): mask-linear · mask-linear:45 · mask-radial:closest-side · mask-conic:90
  ...MASK_GRADIENTS.map((gradient) => [`mask-${gradient}`, maskGradientSetup(gradient)!] as Rule<Theme>),
  ...makeStaticRules("mask-clip", constants.maskClipValues, { valueMap: { ...boxMap, none: "no-clip" } }),
  ...makeStaticRules("mask-origin", constants.maskOriginValues, { valueMap: boxMap }),
  ...makeStaticRules("mask-repeat", constants.maskRepeatValues, { valueMap: repeatMap }),
  ...makeStaticRules("mask-type", constants.maskTypeValues),
  ...makeStaticRules("mask-mode", constants.maskModeValues, { valueMap: { match: "match-source" } }),
  ...makeStaticRules("mask-composite", constants.maskCompositeValues),
  ...makeStaticRules("mask-size", constants.maskSizeValues, { valueMap: { full: "100%" } }),
  ...makeStaticRules("mask-position", constants.backgroundPositionValues, { valueMap: placementMap }),
  // mask-image: `none | <image>`; image via `[…]`, `$var`, globals.
  ...makeStaticRules("mask-image", constants.maskImageValues),
  // mask-border-repeat: `[stretch|repeat|round|space]{1,2}`. Single keyword enum; combos via `[round_space]`; `$var`/globals.
  ...makeStaticRules("mask-border-repeat", constants.maskBorderRepeatValues),
  // mask-border-mode: `luminance | alpha`. Enum; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("mask-border-mode", constants.maskBorderModeValues),
  [/^mask-(linear|radial|conic|x|y|t|b|l|r)-(from|to):(.+)$/, ((m: string[], ctx: RuleContext<Theme>) => handleMaskImage([m[0], m[1], m[2], m[3]], ctx)) as never, { autocomplete: ["mask-(linear|radial|conic|x|y|t|b|l|r)-(from|to):$paletteColors", "mask-(linear|radial|conic|x|y|t|b|l|r)-(from|to):<percent>"] }],
  // `via` (middle color stop): linear/radial/conic only (edge masks stay from/to).
  [/^mask-(linear|radial|conic)-via:(.+)$/, ((m: string[], ctx: RuleContext<Theme>) => handleMaskImage([m[0], m[1], "via", m[2]], ctx)) as never, { autocomplete: ["mask-(linear|radial|conic)-via:$paletteColors", "mask-(linear|radial|conic)-via:<percent>"] }],
  [
    /^mask-radial-at:(.+)$/,
    ([, s]) => {
      const position = resolvePlacement(s);
      return position == null ? undefined : { "--T-mask-radial-position": position };
    },
    { autocomplete: "mask-radial-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)" },
  ],
  [
    /^mask-conic-at:(.+)$/,
    ([, s]) => {
      const position = resolvePlacement(s);
      return position == null ? undefined : { "--T-mask-conic-at": position };
    },
    { autocomplete: "mask-conic-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)" },
  ],
  [/^mask-(linear|radial|conic):(.+)$/, ((m: string[], ctx: RuleContext<Theme>) => handleMaskImage([m[0], m[1], undefined as unknown as string, m[2]], ctx)) as never, { autocomplete: ["mask-(linear|radial|conic)", "mask-(linear|radial|conic):<num>"] }],

  // ── mask static (non-gradient) properties ────────────────────────────────────
  // clip-path: `none | <basic-shape> | <geometry-box> | url(…)`. `none`/`$var`/globals direct; shapes via `[…]`.
  [/^clip-path:(.+)$/, ([, s]) => ({ "clip-path": h.bracket.cssvar.none.global(s) }), { autocomplete: ["clip-path:none", "clip-path:[]"] }],
  [/^mask-clip:(.+)$/, ([, s]) => ({ "mask-clip": h.bracket.cssvar.global(s) }), { autocomplete: "mask-clip:[]" }],
  [/^mask-origin:(.+)$/, ([, s]) => ({ "mask-origin": h.bracket.cssvar.global(s) }), { autocomplete: "mask-origin:[]" }],
  [/^mask-repeat:(.+)$/, ([, s]) => ({ "mask-repeat": h.bracket.cssvar.global(s) }), { autocomplete: "mask-repeat:[]" }],
  [/^mask-type:(.+)$/, ([, s]) => ({ "mask-type": h.bracket.cssvar.global(s) }), { autocomplete: "mask-type:[]" }],
  [/^mask-mode:(.+)$/, ([, s]) => ({ "mask-mode": h.bracket.cssvar.global(s) }), { autocomplete: "mask-mode:[]" }],
  [/^mask-composite:(.+)$/, ([, s]) => ({ "mask-composite": h.bracket.cssvar.global(s) }), { autocomplete: "mask-composite:[]" }],
  [/^mask-size:(.+)$/, ([, s]) => ({ "mask-size": h.bracket.cssvar.global.rem(s) }), { autocomplete: "mask-size:[]" }],
  [/^mask-position:(.+)$/, ([, s]) => ({ "mask-position": h.bracket.cssvar.global.rem(s) }), { autocomplete: "mask-position:[]" }],
  [/^mask-image:(.+)$/, ([, v]) => ({ "mask-image": h.bracket.cssvar.global(v) }), { autocomplete: "mask-image:[]" }],

  // ── mask-border (source / slice / width / outset / repeat / mode) ─────────────
  // Parallel to the `border-image-*` longhands in borders.ts (mask image acting as a border).
  // mask-border-source: `none | <image>`. `none`/`$var`/globals direct; images via `[url(m.png)]` / `[linear-gradient(...)]`.
  [/^mask-border-source:(.+)$/, ([, s]) => ({ "mask-border-source": h.bracket.cssvar.none.global(s) }), { autocomplete: ["mask-border-source:none", "mask-border-source:[]"] }],
  // mask-border-slice: `[<number>|<percentage>]{1,4} && fill?`. Bare `30`/`30%` pass through; combos + `fill` via `[30_fill]`; `$var`/globals.
  [/^mask-border-slice:(.+)$/, ([, s]) => ({ "mask-border-slice": h.bracket.cssvar.global(s) ?? s }), { autocomplete: ["mask-border-slice:<num>", "mask-border-slice:[30_fill]"] }],
  // mask-border-width: `[<length-percentage>|<number>|auto]{1,4}`. Bare values pass through; `auto`/`$var`/globals; combos via `[…]`.
  [/^mask-border-width:(.+)$/, ([, s]) => ({ "mask-border-width": h.bracket.cssvar.global.auto(s) ?? s }), { autocomplete: ["mask-border-width:auto", "mask-border-width:<num>"] }],
  // mask-border-outset: `[<length>|<number>]{1,4}`. Bare values pass through; `$var`/globals; combos via `[…]`.
  [/^mask-border-outset:(.+)$/, ([, s]) => ({ "mask-border-outset": h.bracket.cssvar.global(s) ?? s }), { autocomplete: ["mask-border-outset:<num>", "mask-border-outset:[2_4]"] }],
  [/^mask-border-repeat:(.+)$/, ([, s]) => ({ "mask-border-repeat": h.bracket.cssvar.global(s) }), { autocomplete: ["mask-border-repeat:(stretch|repeat|round|space)", "mask-border-repeat:[round_space]"] }],
  [/^mask-border-mode:(.+)$/, ([, s]) => ({ "mask-border-mode": h.bracket.cssvar.global(s) }), { autocomplete: "mask-border-mode:(luminance|alpha)" }],
];
