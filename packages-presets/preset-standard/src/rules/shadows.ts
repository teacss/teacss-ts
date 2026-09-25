import { type CSSObject, type CSSValueInput, type DynamicMatcher, type Rule, type RuleContext, symbols } from "@teacss/core";
import { type CSSCustomPropertyName, defineProperty, getOwn, h } from "@teacss/rule-helpers";
import { topLevelWhitespaceSpans } from "@teacss/rule-helpers/css-syntax";
import { isCssColorValue } from "@teacss/rule-helpers/css-value-syntax";
import { isNonnegativeLengthValue, isValidOpacityModifier, normalizeShadowLength, splitOpacity, splitShadowLayers } from "@teacss/rule-helpers/value-resolvers";
import { pairRegionSelector, regionScope } from "../context";
import { contextDependencyRules } from "../context-dependencies";
import { colorHandler } from "../helpers";
import type { PresetStandardOptions, Theme } from "../types";

/**
 * Shadow & shadow-outline utilities: shadow / inset-shadow / text-shadow + shadow-outline-width / inset-shadow-outline-width.
 *
 * shadow / inset-shadow / shadow-outline-width / inset-shadow-outline-width each write an independent layer var
 * (--T-shadow / --T-inset-shadow / --T-shadow-outline-shadow / --T-inset-shadow-outline-shadow) composed into
 * one box-shadow, so they stack instead of overwriting. A themed key writes its layer list on
 * the element so the matching element-local color variable can recolor it. Scales come from
 * theme.shadow / theme.insetShadow / theme.textShadow. text-shadow is its own property (not composed).
 */

// Composed box-shadow chain: each utility writes its own layer var.
const BOX_SHADOW = "var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000)";

// Color vars (--T-shadow-color / --T-inset-shadow-color / --T-shadow-outline-color) are registered as
// @property with `inherits: false` (defineProperty's default) and NO initial-value (universal
// syntax), so they stay guaranteed-invalid until set — the layers' inline fallbacks still apply —
// but a parent's shadow/shadow-outline color no longer bleeds into descendants.

// outer shadow-outline: an optional offset gap (shadow-outline-offset) then the shadow-outline; width extends past the gap.
const SHADOW_OUTLINE_OFFSET_SHADOW = "0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff)";
const SHADOW_OUTLINE_PROPS: CSSValueInput[] = [
  defineProperty("--T-shadow-outline-shadow"),
  defineProperty("--T-shadow-outline-color"),
  defineProperty("--T-shadow-outline-offset-width", { syntax: "<length>", initialValue: "0px" }),
  defineProperty("--T-shadow-outline-offset-color", { syntax: "<color>", initialValue: "#fff" }),
];
const INSET_SHADOW_OUTLINE_PROPS: CSSValueInput[] = [defineProperty("--T-inset-shadow-outline-shadow"), defineProperty("--T-inset-shadow-outline-color")];
function shadowOutlineLength(value: string): string | number | undefined {
  if (!isNonnegativeLengthValue(value)) return undefined;
  const escaped = h.bracket.cssvar(value);
  if (escaped != null) return escaped;
  return normalizeShadowLength(value);
}

/** Keep known non-color keywords from reaching a property whose grammar is strictly `<color>`. */
function shadowColorHandler(property: string): DynamicMatcher<Theme> {
  const handleColor = colorHandler(property);
  return (match, context) => {
    const [color, opacity] = splitOpacity(match[1]);
    if (opacity != null && !isValidOpacityModifier(opacity)) return undefined;
    const colors = splitShadowLayers(h.bracket(color) ?? color);
    if (colors.length !== 1 || colors.some((value) => !value || value.toLowerCase() === "none")) return undefined;
    return handleColor(match as RegExpMatchArray, context);
  };
}

function isShadowColorComponent(value: string): boolean {
  const functionName = value.match(/^([a-z][\w-]*)\(/i)?.[1].toLowerCase();
  // Configured templates need color recognition, not channel validation: a
  // substitution can expand to several channels (e.g. rgb(var(--channels))).
  const colorFunction = functionName != null && /^(?:alpha|color(?:-hdr|-interpolate|-layers|-mix)?|contrast-color|device-cmyk|hsla?|hwb|ictcp|jzazbz|jzczhz|lab|lch|light-dark|oklab|oklch|rgba?)$/.test(functionName);
  return (/^[a-z][\w-]*$/i.test(value) && value.toLowerCase() !== "inset") || colorFunction || (functionName !== "var" && functionName !== "env" && isCssColorValue(value));
}

/** Defer a theme layer's optional color to the element where its color utility is defined. */
function shadowComponents(layer: string): { end: number; start: number; value: string }[] {
  const trimmed = layer.trim();
  return topLevelWhitespaceSpans(trimmed);
}

function wrapShadowColor(layer: string, colorVar: string): string {
  const trimmed = layer.trim();
  const components = shadowComponents(trimmed);
  const color = components.find((component) => isShadowColorComponent(component.value));
  if (!color && components.some((component) => /^(?:env|var)\(/i.test(component.value))) return trimmed;
  if (!color) return `${trimmed} var(${colorVar}, currentColor)`;
  return `${trimmed.slice(0, color.start)}var(${colorVar}, ${color.value})${trimmed.slice(color.end)}`;
}

function themedShadowValue(layers: string[] | string, colorVar: string): string {
  const values = typeof layers === "string" ? splitShadowLayers(layers) : layers;
  return values.map((layer) => wrapShadowColor(layer, colorVar)).join(",");
}

function shadowDeclaration(property: string, layerVar: string | null, value: string | number): CSSObject {
  return layerVar ? { [layerVar]: value, "box-shadow": BOX_SHADOW } : { [property]: value };
}

type ShadowOutlineLayer = (width: string) => CSSValueInput[];

function outerShadowOutlineLayer(width: string): CSSValueInput[] {
  return [{ "--T-shadow-outline-shadow": `${SHADOW_OUTLINE_OFFSET_SHADOW}, 0 0 0 calc(${width} + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor)`, "box-shadow": BOX_SHADOW }, ...SHADOW_OUTLINE_PROPS];
}

function insetShadowOutlineLayer(width: string): CSSValueInput[] {
  return [{ "--T-inset-shadow-outline-shadow": `inset 0 0 0 ${width} var(--T-inset-shadow-outline-color, currentColor)`, "box-shadow": BOX_SHADOW }, ...INSET_SHADOW_OUTLINE_PROPS];
}

function shadowOutlineWidth(layer: ShadowOutlineLayer): DynamicMatcher<Theme> {
  return ([, value]) => {
    if (value === "px") return;
    const width = shadowOutlineLength(value);
    return width == null ? undefined : layer(String(width));
  };
}

/** Shadow outline width/color/offset rules — each writes a layer var into the composed box-shadow. */
function shadowOutlineRules(): Rule<Theme>[] {
  // Width uses the explicit `shadow-outline-width:` / `inset-shadow-outline-width:` prefixes; color uses
  // `shadow-outline-color:` / `inset-shadow-outline-color:`. Bare and value-bearing shadow-outline shorthands are not exposed.
  return [
    [/^shadow-outline-width:(.+)$/, shadowOutlineWidth(outerShadowOutlineLayer), { autocomplete: ["shadow-outline-width:<num>"] }],
    [/^inset-shadow-outline-width:(.+)$/, shadowOutlineWidth(insetShadowOutlineLayer), { autocomplete: ["inset-shadow-outline-width:<num>"] }],
    [/^shadow-outline-color:(.+)$/, shadowColorHandler("--T-shadow-outline-color"), { autocomplete: "shadow-outline-color:$colors" }],
    [/^inset-shadow-outline-color:(.+)$/, shadowColorHandler("--T-inset-shadow-outline-color"), { autocomplete: "inset-shadow-outline-color:$colors" }],
    [
      /^shadow-outline-offset:(.+)$/,
      ([, d]: string[]) => {
        if (d === "px") return undefined;
        const width = shadowOutlineLength(d);
        return width == null ? undefined : { "--T-shadow-outline-offset-width": width };
      },
      { autocomplete: "shadow-outline-offset:<num>" },
    ],
    [/^shadow-outline-offset-color:(.+)$/, shadowColorHandler("--T-shadow-outline-offset-color"), { autocomplete: "shadow-outline-offset-color:$colors" }],
  ];
}

// Value prefix (`shadow:` / `inset-shadow:` / `text-shadow:`) — themed key, arbitrary `[…]`, or `$var`.
// `text-shadow:` also accepts CSS-wide values because it owns the native property; composed box-shadow
// slots reject them. NOT a color: a bare color value returns nothing —
// use the explicit `shadow-color:` / `inset-shadow-color:` / `text-shadow-color:` prefixes instead.
function shadowRule(options: PresetStandardOptions, scaleKey: "shadow" | "insetShadow" | "textShadow", property: string, layerVar: CSSCustomPropertyName | null, colorVar: CSSCustomPropertyName): DynamicMatcher<Theme> {
  const colorProperty = defineProperty(colorVar);
  const properties = layerVar == null ? [colorProperty] : [defineProperty(layerVar), colorProperty];
  return ([, value], { theme }: RuleContext<Theme>) => {
    const scale = getOwn(theme as unknown as Record<string, Record<string, string[] | string>>, scaleKey);
    const global = h.global(value);
    if (global != null && layerVar != null) return;
    const escaped = h.bracket.cssvar(value);
    if (escaped != null && layerVar != null && h.global(escaped) != null) return;

    // Opacity belongs to the explicit *-shadow-color: utilities, not a size token.
    const raw = global ?? escaped;
    if (raw == null && value.includes("/")) return;
    const layers = raw == null ? getOwn(scale, value) : undefined;
    if (raw == null && !layers) return;
    const base = raw ?? themedShadowValue(layers!, colorVar);

    const variants = getOwn(theme, "themes") ?? {};
    const names = Object.keys(variants);
    const active = Object.values(variants).some((variant) => Object.keys(getOwn(variant, scaleKey) ?? {}).length > 0);
    if (!active) return [shadowDeclaration(property, layerVar, base), ...properties];

    // All branches use identical partitions to preserve cascade. Read the live
    // theme here: Core also supports in-place theme changes between generations.
    const modes = [...new Set(["dark", "light", getOwn(theme, "defaultMode") ?? "light", ...Object.keys(getOwn(theme, "modes") ?? {}), ...Object.values(variants).flatMap((variant) => Object.keys(getOwn(variant, "modes") ?? {}))])];
    const scopes: [string | null, string][] = [null, ...names].map((name) => [name, regionScope([null, ...modes].map((mode) => pairRegionSelector(name, mode, names, modes, options.modeSelectors)).join(","), options.modeSelectors, true)]);

    return [
      // Keep the native composer unscoped so full box-shadow and outline rules
      // retain their existing order/specificity relative to composed slots.
      ...(layerVar == null ? [] : [{ "box-shadow": BOX_SHADOW }]),
      ...scopes.map(([name, scope]): CSSValueInput => {
        const themed = name == null ? undefined : getOwn(getOwn(getOwn(theme, "themes"), name), scaleKey);
        const override = raw == null ? getOwn(themed, value) : undefined;
        return {
          [symbols.parent]: scope,
          // Appended after conditions: the final target can read an ancestor
          // outside its region, while the scope still limits the styled element.
          [symbols.selector]: (selector: string) => `${selector}:where(:scope,*)`,
          [layerVar ?? property]: override ? themedShadowValue(override, colorVar) : base,
        };
      }),
      ...properties,
      ...contextDependencyRules(options, theme),
    ];
  };
}

export function createShadowRules(options: PresetStandardOptions): Rule<Theme>[] {
  return [
    // ── shadow / inset-shadow (independent layer vars, composed) ──────────────────
    // `shadow:` / `inset-shadow:` take the shadow
    // value; color goes through the explicit `shadow-color:` / `inset-shadow-color:` prefixes.
    [/^shadow:(.+)$/, shadowRule(options, "shadow", "box-shadow", "--T-shadow", "--T-shadow-color"), { autocomplete: ["shadow:$shadow", "shadow:[]"] }],
    [/^shadow-color:(.+)$/, shadowColorHandler("--T-shadow-color"), { autocomplete: "shadow-color:$colors" }],
    [/^inset-shadow:(.+)$/, shadowRule(options, "insetShadow", "box-shadow", "--T-inset-shadow", "--T-inset-shadow-color"), { autocomplete: ["inset-shadow:$insetShadow", "inset-shadow:[]"] }],
    [/^inset-shadow-color:(.+)$/, shadowColorHandler("--T-inset-shadow-color"), { autocomplete: "inset-shadow-color:$colors" }],

    // Complete box-shadow surface. Theme-looking bare values stay unmatched so
    // they cannot be confused with the composed shadow slots.
    [/^box-shadow:(.+)$/, ([, value]) => ({ "box-shadow": h.bracket.cssvar.global(value) }), { autocomplete: ["box-shadow:[]", "box-shadow:<cssvar>"] }],

    // ── shadow-outline width/color/offset (box-shadow composition) ────────────────────
    ...shadowOutlineRules(),

    // ── text-shadow (own property, not composed; own --T-text-shadow-color) ────
    [/^text-shadow:(.+)$/, shadowRule(options, "textShadow", "text-shadow", null, "--T-text-shadow-color"), { autocomplete: ["text-shadow:$textShadow", "text-shadow:[]"] }],
    [/^text-shadow-color:(.+)$/, shadowColorHandler("--T-text-shadow-color"), { autocomplete: "text-shadow-color:$colors" }],
  ];
}

export const shadows: Rule<Theme>[] = createShadowRules({});
