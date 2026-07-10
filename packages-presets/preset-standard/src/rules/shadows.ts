import type { CSSObject, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { applyOpacity, colorHandler, defineProperty, h } from "../helpers";
import { camelToKebab } from "../helpers/camelToKebab";
import type { Theme } from "../types";

/**
 * Shadow & ring utilities: box-shadow / inset-shadow / text-shadow + ring / inset-ring.
 *
 * box-shadow / inset-shadow / ring / inset-ring each write an independent layer var
 * (--T-shadow / --T-inset-shadow / --T-ring-shadow / --T-inset-ring-shadow) composed into
 * one box-shadow, so they stack instead of overwriting. A themed key references its emitted
 * theme var (`shadow:1x` → var(--shadow-1x)); scales come from theme.shadow / inset-shadow /
 * text-shadow. text-shadow is its own property (not composed).
 */

// Composed box-shadow chain: each utility writes its own layer var.
const BOX_SHADOW = "var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000)";
const GLOBAL_RE = /^(inherit|initial|unset|revert|revert-layer)$/;

// Color vars (--T-shadow-color / --T-inset-shadow-color / --T-ring-color) are registered as
// @property with `inherits: false` (defineProperty's default) and NO initial-value (universal
// syntax), so they stay guaranteed-invalid until set — the layers' inline fallbacks still apply —
// but a parent's shadow/ring color no longer bleeds into descendants.

// outer ring: an optional offset gap (ring-offset) then the ring; width extends past the gap.
const RING_OFFSET_SHADOW = "0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff)";
const RING_PROPS: CSSValueInput[] = [defineProperty("--T-ring-color"), defineProperty("--T-ring-offset-width", { syntax: "<length>", initialValue: "0px" }), defineProperty("--T-ring-offset-color", { syntax: "<color>", initialValue: "#fff" })];
const INSET_RING_PROPS: CSSValueInput[] = [defineProperty("--T-inset-ring-color")];

function boxShadowLength(value: string, { allowNegative = true } = {}): string | number | undefined {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) return escaped;
  if (!allowNegative && value.startsWith("-")) return undefined;
  return h.px(value);
}

function boxShadowOffset(value: string): string | number | undefined {
  if (value === "none") return "none";
  return boxShadowLength(value);
}

function boxShadowPosition(value: string): string | number | undefined {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) return escaped;
  return (constants.boxShadowPositionValues as readonly string[]).includes(value) ? value : undefined;
}

/** ring / inset-ring (+ their length/color/offset rules) — each writes a layer var into the composed box-shadow. */
function ring(): Rule<Theme>[] {
  // outer ring: offset gap + the ring (width = w + offset), uses --T-ring-color.
  const outer = (w: string): (CSSValueInput | CSSObject)[] => [{ "--T-ring-shadow": `${RING_OFFSET_SHADOW}, 0 0 0 calc(${w} + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor)`, "box-shadow": BOX_SHADOW }, ...RING_PROPS];
  // inset ring: purely inset, no offset, own --T-inset-ring-color.
  const inset = (w: string): (CSSValueInput | CSSObject)[] => [{ "--T-inset-ring-shadow": `inset 0 0 0 ${w} var(--T-inset-ring-color, currentColor)`, "box-shadow": BOX_SHADOW }, ...INSET_RING_PROPS];
  // Bare `ring` / `inset-ring` → a 1px default ring (value-only keyword, kept). Width goes through the
  // explicit `ring-width:` / `inset-ring-width:` prefixes — the `ring:`/`inset-ring:` colon form is removed
  // (v00.01: one prefix per property), color through `ring-color:` / `inset-ring-color:`.
  const width = (fn: (w: string) => (CSSValueInput | CSSObject)[], parse: (d: string) => string | number | undefined) =>
    (([, d]: string[]) => {
      const w = parse(d);
      return w != null ? fn(String(w)) : undefined;
    }) as never;
  return [
    ["ring", outer("1px") as never],
    [/^ring-width:(.+)$/, width(outer, (d) => (d === "px" ? undefined : h.bracket.cssvar.px(d))), { autocomplete: ["ring-width:<num>"] }],
    ["inset-ring", inset("1px") as never],
    [/^inset-ring-width:(.+)$/, width(inset, (d) => (d === "px" ? undefined : h.bracket.cssvar.px(d))), { autocomplete: ["inset-ring-width:<num>"] }],
    [/^ring-color:(.+)$/, colorHandler("--T-ring-color"), { autocomplete: "ring-color:$colors" }],
    [/^inset-ring-color:(.+)$/, colorHandler("--T-inset-ring-color"), { autocomplete: "inset-ring-color:$colors" }],
    [/^ring-offset:(.+)$/, (([, d]: string[]) => ({ "--T-ring-offset-width": d === "px" ? undefined : h.bracket.cssvar.px(d) })) as never, { autocomplete: "ring-offset:<num>" }],
    [/^ring-offset-color:(.+)$/, colorHandler("--T-ring-offset-color"), { autocomplete: "ring-offset-color:$colors" }],
  ];
}

// Value prefix (`box-shadow:` / `inset-shadow:` / `text-shadow:`) — themed key, arbitrary `[…]`, `$var`,
// globals, and the `<key>/NN` opacity modifier. NOT a color: a bare color value returns nothing (v00.01) —
// use the explicit `shadow-color:` / `inset-shadow-color:` / `text-shadow-color:` prefixes instead.
function shadowRule(scaleKey: "shadow" | "insetShadow" | "textShadow", prop: string, layerVar: string | null, colorVar: string | null) {
  const colorProp = colorVar ? defineProperty(colorVar) : null;
  const cssScale = camelToKebab(scaleKey);
  return ([, d]: string[], { theme }: RuleContext<Theme>): CSSObject | (CSSObject | CSSValueInput)[] | undefined => {
    const scale = theme[scaleKey] as Record<string, string[]> | undefined;
    // `shadow:<key>/<NN>` — themed size + opacity modifier: dims the default (black) shadow to NN%.
    const op = colorVar ? d.match(/^(.+)\/(\d{1,3})$/) : null;
    if (op && colorVar && colorProp && scale?.[op[1]]) {
      const themedOp = `var(--${cssScale}-${op[1]})`;
      const base = layerVar ? { [layerVar]: themedOp, "box-shadow": BOX_SHADOW } : { [prop]: themedOp };
      return [{ ...base, [colorVar]: applyOpacity("#000", op[2]) }, colorProp];
    }
    const themed = scale?.[d] ? `var(--${cssScale}-${d})` : undefined;
    let css: CSSObject | undefined;
    if (themed != null) css = layerVar ? { [layerVar]: themed, "box-shadow": BOX_SHADOW } : { [prop]: themed };
    // a CSS-wide keyword applies to the property itself, not through a layer var (var() can't carry `inherit` etc.)
    else if (GLOBAL_RE.test(d)) css = { [prop]: d };
    else {
      const arb = h.bracket.cssvar(d);
      if (arb != null) css = layerVar ? { [layerVar]: arb, "box-shadow": BOX_SHADOW } : { [prop]: arb };
      // a bare color no longer dispatches here (v00.01) — use the explicit *-color: prefix.
    }
    if (css == null) return undefined;
    // shadow / inset-shadow reference their color var in the layers — register it (inherits: false) so it doesn't bleed to children.
    return colorProp ? [css, colorProp] : css;
  };
}

export const shadows: Rule<Theme>[] = [
  // ── box-shadow / inset-shadow (independent layer vars, composed) ───────────
  // Value prefixes only (no `shadow:` abbrev, v00.01): `box-shadow:` / `inset-shadow:` take the shadow
  // value; color goes through the explicit `shadow-color:` / `inset-shadow-color:` prefixes.
  [/^box-shadow:(.+)$/, shadowRule("shadow", "box-shadow", "--T-shadow", "--T-shadow-color"), { autocomplete: ["box-shadow:$shadow", "box-shadow:[]"] }],
  [/^shadow-color:(.+)$/, colorHandler("--T-shadow-color"), { autocomplete: "shadow-color:$colors" }],
  // CSS Borders 4 drop-shadow longhands. These emit real CSS properties; `shadow-color:`
  // remains the TeaCSS custom-property color for the composed theme shadow layer above.
  [/^box-shadow-color:(.+)$/, colorHandler("box-shadow-color"), { autocomplete: "box-shadow-color:$colors" }],
  [
    /^box-shadow-offset:(.+)$/,
    ([, d]) => {
      const value = boxShadowOffset(d);
      if (value != null) return { "box-shadow-offset": value };
    },
    { autocomplete: ["box-shadow-offset:none", "box-shadow-offset:<length>", "box-shadow-offset:[]"] },
  ],
  [
    /^box-shadow-blur:(.+)$/,
    ([, d]) => {
      const value = boxShadowLength(d, { allowNegative: false });
      if (value != null) return { "box-shadow-blur": value };
    },
    { autocomplete: ["box-shadow-blur:<length>", "box-shadow-blur:[]"] },
  ],
  [
    /^box-shadow-spread:(.+)$/,
    ([, d]) => {
      const value = boxShadowLength(d);
      if (value != null) return { "box-shadow-spread": value };
    },
    { autocomplete: ["box-shadow-spread:<length>", "box-shadow-spread:[]"] },
  ],
  [
    /^box-shadow-position:(.+)$/,
    ([, d]) => {
      const value = boxShadowPosition(d);
      if (value != null) return { "box-shadow-position": value };
    },
    { autocomplete: ["box-shadow-position:(outset|inset)", "box-shadow-position:[]"] },
  ],
  [/^inset-shadow:(.+)$/, shadowRule("insetShadow", "box-shadow", "--T-inset-shadow", "--T-inset-shadow-color"), { autocomplete: ["inset-shadow:$inset-shadow", "inset-shadow:[]"] }],
  [/^inset-shadow-color:(.+)$/, colorHandler("--T-inset-shadow-color"), { autocomplete: "inset-shadow-color:$colors" }],

  // ── text-shadow (own property, not composed; own --T-text-shadow-color) ────
  [/^text-shadow:(.+)$/, shadowRule("textShadow", "text-shadow", null, "--T-text-shadow-color"), { autocomplete: ["text-shadow:$text-shadow", "text-shadow:[]"] }],
  [/^text-shadow-color:(.+)$/, colorHandler("--T-text-shadow-color"), { autocomplete: "text-shadow-color:$colors" }],

  // ── ring / inset-ring / ring-offset (box-shadow composition) ───────────────
  // The ring sits outside an optional offset gap; box-shadow composes the offset
  // shadow then the ring shadow. ring-offset-* are @property vars (default 0).
  ...ring(),
];
