import type { CSSObject, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import { colorHandler, defineProperty, h } from "../helpers";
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

/** ring / inset-ring (+ their length/color/offset rules) — each writes a layer var into the composed box-shadow. */
function ring(): Rule<Theme>[] {
  // outer ring: offset gap + the ring (width = w + offset), uses --T-ring-color.
  const outer = (w: string): (CSSValueInput | CSSObject)[] => [{ "--T-ring-shadow": `${RING_OFFSET_SHADOW}, 0 0 0 calc(${w} + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor)`, "box-shadow": BOX_SHADOW }, ...RING_PROPS];
  // inset ring: purely inset, no offset, own --T-inset-ring-color.
  const inset = (w: string): (CSSValueInput | CSSObject)[] => [{ "--T-inset-ring-shadow": `inset 0 0 0 ${w} var(--T-inset-ring-color, currentColor)`, "box-shadow": BOX_SHADOW }, ...INSET_RING_PROPS];
  // `ring:`/`inset-ring:` are the shorthand — they only take an UNAMBIGUOUS width (a bare number).
  // `$var` and `[…]` are ambiguous (width or color), so they return empty and must use the explicit
  // `ring-length:` / `ring-color:` (resp. inset-) prefixes. (Matches the bg: dispatch principle.)
  const width = (fn: (w: string) => (CSSValueInput | CSSObject)[], parse: (d: string) => string | number | undefined) =>
    (([, d]: string[]) => {
      const w = parse(d);
      return w != null ? fn(String(w)) : undefined;
    }) as never;
  return [
    ["ring", outer("1px") as never],
    [/^ring:(.+)$/, width(outer, (d) => h.px(d)), { autocomplete: ["ring:<num>"] }],
    [/^ring-length:(.+)$/, width(outer, (d) => h.bracket.cssvar.px(d)), { autocomplete: ["ring-length:<num>"] }],
    ["inset-ring", inset("1px") as never],
    [/^inset-ring:(.+)$/, width(inset, (d) => h.px(d))],
    [/^inset-ring-length:(.+)$/, width(inset, (d) => h.bracket.cssvar.px(d)), { autocomplete: ["inset-ring-length:<num>"] }],
    [/^ring-color:(.+)$/, colorHandler("--T-ring-color"), { autocomplete: "ring-color:$colors" }],
    [/^inset-ring-color:(.+)$/, colorHandler("--T-inset-ring-color"), { autocomplete: "inset-ring-color:$colors" }],
    [/^ring-offset:(.+)$/, (([, d]: string[]) => ({ "--T-ring-offset-width": h.bracket.cssvar.px(d) })) as never, { autocomplete: "ring-offset:<num>" }],
    [/^ring-offset-color:(.+)$/, colorHandler("--T-ring-offset-color"), { autocomplete: "ring-offset-color:$colors" }],
  ];
}

function shadowRule(scaleKey: "shadow" | "inset-shadow" | "text-shadow", prop: string, layerVar: string | null, colorVar: string | null, guard = false) {
  const colorProp = colorVar ? defineProperty(colorVar) : null;
  return ([, d]: string[], { theme }: RuleContext<Theme>): CSSObject | (CSSObject | CSSValueInput)[] | undefined => {
    // `shadow:` is overloaded (shadow value vs color) — the abbrev only dispatches unambiguous values.
    // `$var` / `[…]` / globals are ambiguous → nothing; use `box-shadow:` (value) / `shadow-color:` (color).
    if (guard && (d[0] === "$" || d[0] === "[" || GLOBAL_RE.test(d))) return undefined;
    const scale = theme[scaleKey] as Record<string, string[]> | undefined;
    // `shadow:<key>/<NN>` — themed size + opacity modifier: dims the default (black) shadow to NN% (Tailwind-style).
    const op = colorVar ? d.match(/^(.+)\/(\d{1,3})$/) : null;
    if (op && colorVar && colorProp && scale?.[op[1]]) {
      const themedOp = `var(--${scaleKey}-${op[1]})`;
      const base = layerVar ? { [layerVar]: themedOp, "box-shadow": BOX_SHADOW } : { [prop]: themedOp };
      return [{ ...base, [colorVar]: `color-mix(in oklab, #000 ${Math.min(100, Number(op[2]))}%, transparent)` }, colorProp];
    }
    const themed = scale?.[d] ? `var(--${scaleKey}-${d})` : undefined;
    let css: CSSObject | undefined;
    if (themed != null) css = layerVar ? { [layerVar]: themed, "box-shadow": BOX_SHADOW } : { [prop]: themed };
    // a CSS-wide keyword applies to the property itself, not through a layer var (var() can't carry `inherit` etc.)
    else if (GLOBAL_RE.test(d)) css = { [prop]: d };
    else {
      const arb = h.bracket.cssvar(d);
      if (arb != null) css = layerVar ? { [layerVar]: arb, "box-shadow": BOX_SHADOW } : { [prop]: arb };
      else if (colorVar) css = colorHandler(colorVar)(["", d] as unknown as RegExpMatchArray, { theme } as RuleContext<Theme>) as CSSObject;
    }
    if (css == null) return undefined;
    // shadow / inset-shadow reference their color var in the layers — register it (inherits: false) so it doesn't bleed to children.
    return colorProp ? [css, colorProp] : css;
  };
}

export const shadows: Rule<Theme>[] = [
  // ── box-shadow / inset-shadow (independent layer vars, composed) ───────────
  // `shadow:` abbrev — only unambiguous values; `box-shadow:` (full name) is the value escape, `shadow-color:` the color escape.
  [/^shadow:(.+)$/, shadowRule("shadow", "box-shadow", "--T-shadow", "--T-shadow-color", true), { autocomplete: ["shadow:$shadow", "shadow:$colors", "shadow:none"] }],
  [/^box-shadow:(.+)$/, shadowRule("shadow", "box-shadow", "--T-shadow", "--T-shadow-color"), { autocomplete: ["box-shadow:$shadow", "box-shadow:[]"] }],
  [/^shadow-color:(.+)$/, colorHandler("--T-shadow-color"), { autocomplete: "shadow-color:$colors" }],
  // inset-shadow / text-shadow are full names (no abbrev) — they take their value facet directly; color via -color:.
  [/^inset-shadow:(.+)$/, shadowRule("inset-shadow", "box-shadow", "--T-inset-shadow", "--T-inset-shadow-color"), { autocomplete: ["inset-shadow:$inset-shadow", "inset-shadow:$colors"] }],

  // ── text-shadow (own property, not composed; own --T-text-shadow-color) ────
  [/^text-shadow:(.+)$/, shadowRule("text-shadow", "text-shadow", null, "--T-text-shadow-color"), { autocomplete: ["text-shadow:$text-shadow", "text-shadow:$colors"] }],

  // ── ring / inset-ring / ring-offset (box-shadow composition) ───────────────
  // The ring sits outside an optional offset gap; box-shadow composes the offset
  // shadow then the ring shadow. ring-offset-* are @property vars (default 0).
  ...ring(),
];
