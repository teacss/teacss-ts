import type { CSSObject, CSSValueInput, DynamicMatcher, Rule, RuleContext } from "@teacss/core";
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

function shadowLonghand(property: string, resolve: (value: string) => string | number | undefined): DynamicMatcher<Theme> {
  return ([, value]) => {
    const resolved = resolve(value);
    return resolved == null ? undefined : { [property]: resolved };
  };
}

function shadowDeclaration(property: string, layerVar: string | null, value: string | number): CSSObject {
  return layerVar ? { [layerVar]: value, "box-shadow": BOX_SHADOW } : { [property]: value };
}

type RingLayer = (width: string) => CSSValueInput[];

function outerRingLayer(width: string): CSSValueInput[] {
  return [{ "--T-ring-shadow": `${RING_OFFSET_SHADOW}, 0 0 0 calc(${width} + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor)`, "box-shadow": BOX_SHADOW }, ...RING_PROPS];
}

function insetRingLayer(width: string): CSSValueInput[] {
  return [{ "--T-inset-ring-shadow": `inset 0 0 0 ${width} var(--T-inset-ring-color, currentColor)`, "box-shadow": BOX_SHADOW }, ...INSET_RING_PROPS];
}

function ringWidth(layer: RingLayer): DynamicMatcher<Theme> {
  return ([, value]) => {
    if (value === "px") return;
    const width = h.bracket.cssvar.px(value);
    return width == null ? undefined : layer(String(width));
  };
}

/** ring / inset-ring (+ their length/color/offset rules) — each writes a layer var into the composed box-shadow. */
function ringRules(): Rule<Theme>[] {
  // Bare `ring` / `inset-ring` → a 1px default ring (value-only keyword, kept). Width goes through the
  // explicit `ring-width:` / `inset-ring-width:` prefixes — the `ring:`/`inset-ring:` colon form is removed
  // (v00.01: one prefix per property), color through `ring-color:` / `inset-ring-color:`.
  return [
    ["ring", outerRingLayer("1px")],
    [/^ring-width:(.+)$/, ringWidth(outerRingLayer), { autocomplete: ["ring-width:<num>"] }],
    ["inset-ring", insetRingLayer("1px")],
    [/^inset-ring-width:(.+)$/, ringWidth(insetRingLayer), { autocomplete: ["inset-ring-width:<num>"] }],
    [/^ring-color:(.+)$/, colorHandler("--T-ring-color"), { autocomplete: "ring-color:$colors" }],
    [/^inset-ring-color:(.+)$/, colorHandler("--T-inset-ring-color"), { autocomplete: "inset-ring-color:$colors" }],
    [/^ring-offset:(.+)$/, (([, d]: string[]) => ({ "--T-ring-offset-width": d === "px" ? undefined : h.bracket.cssvar.px(d) })) as never, { autocomplete: "ring-offset:<num>" }],
    [/^ring-offset-color:(.+)$/, colorHandler("--T-ring-offset-color"), { autocomplete: "ring-offset-color:$colors" }],
  ];
}

// Value prefix (`box-shadow:` / `inset-shadow:` / `text-shadow:`) — themed key, arbitrary `[…]`, `$var`,
// globals, and the `<key>/NN` opacity modifier. NOT a color: a bare color value returns nothing (v00.01) —
// use the explicit `shadow-color:` / `inset-shadow-color:` / `text-shadow-color:` prefixes instead.
function shadowRule(scaleKey: "shadow" | "insetShadow" | "textShadow", property: string, layerVar: string | null, colorVar: string): DynamicMatcher<Theme> {
  const colorProperty = defineProperty(colorVar);
  const cssScale = camelToKebab(scaleKey);
  return ([, value], { theme }: RuleContext<Theme>) => {
    const scale = theme[scaleKey] as Record<string, string[]> | undefined;
    // `shadow:<key>/<NN>` — themed size + opacity modifier: dims the default (black) shadow to NN%.
    const opacity = value.match(/^(.+)\/(\d{1,3})$/);
    if (opacity && scale?.[opacity[1]]) {
      const themed = `var(--${cssScale}-${opacity[1]})`;
      return [{ ...shadowDeclaration(property, layerVar, themed), [colorVar]: applyOpacity("#000", opacity[2]) }, colorProperty];
    }

    if (scale?.[value]) return [shadowDeclaration(property, layerVar, `var(--${cssScale}-${value})`), colorProperty];
    // a CSS-wide keyword applies to the property itself, not through a layer var (var() can't carry `inherit` etc.)
    if (h.global(value) != null) return [{ [property]: value }, colorProperty];

    const arbitrary = h.bracket.cssvar(value);
    // a bare color no longer dispatches here (v00.01) — use the explicit *-color: prefix.
    if (arbitrary == null) return;
    // shadow / inset-shadow reference their color var in the layers — register it (inherits: false) so it doesn't bleed to children.
    return [shadowDeclaration(property, layerVar, arbitrary), colorProperty];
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
  [/^box-shadow-offset:(.+)$/, shadowLonghand("box-shadow-offset", boxShadowOffset), { autocomplete: ["box-shadow-offset:none", "box-shadow-offset:<length>", "box-shadow-offset:[]"] }],
  [/^box-shadow-blur:(.+)$/, shadowLonghand("box-shadow-blur", (value) => boxShadowLength(value, { allowNegative: false })), { autocomplete: ["box-shadow-blur:<length>", "box-shadow-blur:[]"] }],
  [/^box-shadow-spread:(.+)$/, shadowLonghand("box-shadow-spread", boxShadowLength), { autocomplete: ["box-shadow-spread:<length>", "box-shadow-spread:[]"] }],
  [/^box-shadow-position:(.+)$/, shadowLonghand("box-shadow-position", boxShadowPosition), { autocomplete: ["box-shadow-position:(outset|inset)", "box-shadow-position:[]"] }],
  [/^inset-shadow:(.+)$/, shadowRule("insetShadow", "box-shadow", "--T-inset-shadow", "--T-inset-shadow-color"), { autocomplete: ["inset-shadow:$inset-shadow", "inset-shadow:[]"] }],
  [/^inset-shadow-color:(.+)$/, colorHandler("--T-inset-shadow-color"), { autocomplete: "inset-shadow-color:$colors" }],

  // ── text-shadow (own property, not composed; own --T-text-shadow-color) ────
  [/^text-shadow:(.+)$/, shadowRule("textShadow", "text-shadow", null, "--T-text-shadow-color"), { autocomplete: ["text-shadow:$text-shadow", "text-shadow:[]"] }],
  [/^text-shadow-color:(.+)$/, colorHandler("--T-text-shadow-color"), { autocomplete: "text-shadow-color:$colors" }],

  // ── ring / inset-ring / ring-offset (box-shadow composition) ───────────────
  // The ring sits outside an optional offset gap; box-shadow composes the offset
  // shadow then the ring shadow. ring-offset-* are @property vars (default 0).
  ...ringRules(),
];
