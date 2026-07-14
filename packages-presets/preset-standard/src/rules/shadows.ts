import type { CSSObject, CSSValueInput, DynamicMatcher, Rule, RuleContext } from "@teacss/core";
import { colorToString, parseCssColor } from "@teacss/rule-helpers";
import { applyOpacity, colorHandler, defineProperty, h, isValidOpacityModifier, splitOpacity } from "../helpers";
import { isCssColorValue } from "../helpers/css-value-syntax";
import { hasInvalidTextShadowRadius, isNonnegativeLengthValue } from "../helpers/shadow-syntax";
import type { Theme } from "../types";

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
const cssLengthRe = /^([+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?)(px|pt|pc|q|r?(?:em|ex|lh|cap|ch|ic)|(?:[sld]?v|cq)(?:[whib]|min|max)|in|cm|mm)?$/i;

function cssPx(value: string): string | number | undefined {
  if (/rpx$/i.test(value)) return undefined;
  const existing = h.px(value);
  if (existing != null) return existing;
  const match = value.match(cssLengthRe);
  if (!match) return;
  const number = Number(match[1]);
  if (!Number.isFinite(number)) return;
  const normalized = Number(number.toFixed(10));
  return match[2] ? `${normalized}${match[2]}` : `${normalized}px`;
}

export function shadowOutlineLength(value: string): string | number | undefined {
  if (!isNonnegativeLengthValue(value)) return undefined;
  const escaped = h.bracket.cssvar(value);
  if (escaped != null) return escaped;
  return cssPx(value);
}

function splitTopLevelCommas(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | undefined;
  let start = 0;

  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "\\") {
      index++;
      continue;
    }
    if (char === "(") depth++;
    else if (char === ")") depth = Math.max(0, depth - 1);
    else if (char === "," && depth === 0) {
      parts.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }

  parts.push(value.slice(start).trim());
  return parts;
}

/** Keep known non-color keywords from reaching a property whose grammar is strictly `<color>`. */
function shadowColorHandler(property: string): DynamicMatcher<Theme> {
  const handleColor = colorHandler(property);
  return (match, context) => {
    const [color, opacity] = splitOpacity(match[1]);
    if (opacity != null && !isValidOpacityModifier(opacity)) return undefined;
    const colors = splitTopLevelCommas(h.bracket(color) ?? color);
    if (colors.length !== 1 || colors.some((value) => !value || value.toLowerCase() === "none")) return undefined;
    return handleColor(match as RegExpMatchArray, context);
  };
}

function isShadowColorComponent(value: string): boolean {
  const functionName = value.match(/^([a-z][\w-]*)\(/i)?.[1].toLowerCase();
  return (/^[a-z][\w-]*$/i.test(value) && value.toLowerCase() !== "inset") || (functionName !== "var" && functionName !== "env" && isCssColorValue(value));
}

/** Defer a theme layer's optional color to the element where its color utility is defined. */
function shadowComponents(layer: string): { end: number; start: number; value: string }[] {
  const trimmed = layer.trim();
  const components: { end: number; start: number; value: string }[] = [];
  let depth = 0;
  let quote: string | undefined;
  let tokenStart = -1;

  for (let index = 0; index < trimmed.length; index++) {
    const char = trimmed[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      if (tokenStart < 0) tokenStart = index;
      quote = char;
      continue;
    }
    if (char === "(") depth++;
    else if (char === ")") depth = Math.max(0, depth - 1);

    if (depth === 0 && /\s/.test(char)) {
      if (tokenStart >= 0) components.push({ start: tokenStart, end: index, value: trimmed.slice(tokenStart, index) });
      tokenStart = -1;
    } else if (tokenStart < 0) {
      tokenStart = index;
    }
  }
  if (tokenStart >= 0) components.push({ start: tokenStart, end: trimmed.length, value: trimmed.slice(tokenStart) });
  return components;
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
  const values = typeof layers === "string" ? splitTopLevelCommas(layers) : layers;
  return values.map((layer) => wrapShadowColor(layer, colorVar)).join(",");
}

function opaqueShadowColor(value: string): string {
  const parsed = parseCssColor(value);
  if (parsed == null) return value;
  if (parsed.type === "rgb" && parsed.components.every((component) => Number(component) === 0)) return "#000";
  if (parsed.type === "rgb" && parsed.components.every((component) => Number(component) === 255)) return "#fff";
  return colorToString(parsed, 1);
}

function themedShadowOpacityColor(layers: string[] | string, opacity: string): string {
  const values = typeof layers === "string" ? splitTopLevelCommas(layers) : layers;
  const color = shadowComponents(values[0] ?? "").find((component) => isShadowColorComponent(component.value))?.value ?? "currentColor";
  return applyOpacity(opaqueShadowColor(color), opacity);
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
      (([, d]: string[]) => {
        if (d === "px") return undefined;
        const width = shadowOutlineLength(d);
        return width == null ? undefined : { "--T-shadow-outline-offset-width": width };
      }) as never,
      { autocomplete: "shadow-outline-offset:<num>" },
    ],
    [/^shadow-outline-offset-color:(.+)$/, shadowColorHandler("--T-shadow-outline-offset-color"), { autocomplete: "shadow-outline-offset-color:$colors" }],
  ];
}

// Value prefix (`shadow:` / `inset-shadow:` / `text-shadow:`) — themed key, arbitrary `[…]`, `$var`,
// globals, and the `<key>/NN` opacity modifier. NOT a color: a bare color value returns nothing (v00.01) —
// use the explicit `shadow-color:` / `inset-shadow-color:` / `text-shadow-color:` prefixes instead.
function shadowRule(scaleKey: "shadow" | "insetShadow" | "textShadow", property: string, layerVar: string | null, colorVar: string): DynamicMatcher<Theme> {
  const colorProperty = defineProperty(colorVar);
  const properties = layerVar == null ? [colorProperty] : [defineProperty(layerVar), colorProperty];
  return ([, value], { theme }: RuleContext<Theme>) => {
    const scale = theme[scaleKey] as Record<string, string[] | string> | undefined;
    // CSS-wide keywords keep one stable meaning even if a custom theme declares a colliding key.
    if (h.global(value) != null) return [{ [property]: value }, ...properties];
    // `shadow:<key>/<NN>` — themed size + opacity modifier: applies TeaCSS opacity mixing to the theme step's default color.
    const [shadowKey, opacity] = splitOpacity(value);
    if (opacity != null && !isValidOpacityModifier(opacity)) return;
    if (opacity != null && scale?.[shadowKey]) {
      const layers = scale[shadowKey];
      const themed = themedShadowValue(layers, colorVar);
      return [{ ...shadowDeclaration(property, layerVar, themed), [colorVar]: themedShadowOpacityColor(layers, opacity) }, ...properties];
    }

    if (scale?.[value]) return [shadowDeclaration(property, layerVar, themedShadowValue(scale[value], colorVar)), ...properties];

    const arbitrary = h.bracket.cssvar(value);
    // a bare color no longer dispatches here (v00.01) — use the explicit *-color: prefix.
    if (arbitrary == null) return;
    if (scaleKey === "textShadow" && hasInvalidTextShadowRadius(arbitrary)) return;
    // shadow / inset-shadow reference their color var in the layers — register it (inherits: false) so it doesn't bleed to children.
    return [shadowDeclaration(property, layerVar, arbitrary), ...properties];
  };
}

export const shadows: Rule<Theme>[] = [
  // ── shadow / inset-shadow (independent layer vars, composed) ──────────────────
  // `shadow:` / `inset-shadow:` take the shadow
  // value; color goes through the explicit `shadow-color:` / `inset-shadow-color:` prefixes.
  [/^shadow:(.+)$/, shadowRule("shadow", "box-shadow", "--T-shadow", "--T-shadow-color"), { autocomplete: ["shadow:$shadow", "shadow:[]"] }],
  [/^shadow-color:(.+)$/, shadowColorHandler("--T-shadow-color"), { autocomplete: "shadow-color:$colors" }],
  [/^inset-shadow:(.+)$/, shadowRule("insetShadow", "box-shadow", "--T-inset-shadow", "--T-inset-shadow-color"), { autocomplete: ["inset-shadow:$insetShadow", "inset-shadow:[]"] }],
  [/^inset-shadow-color:(.+)$/, shadowColorHandler("--T-inset-shadow-color"), { autocomplete: "inset-shadow-color:$colors" }],

  // ── shadow-outline width/color/offset (box-shadow composition) ────────────────────
  ...shadowOutlineRules(),

  // ── text-shadow (own property, not composed; own --T-text-shadow-color) ────
  [/^text-shadow:(.+)$/, shadowRule("textShadow", "text-shadow", null, "--T-text-shadow-color"), { autocomplete: ["text-shadow:$textShadow", "text-shadow:[]"] }],
  [/^text-shadow-color:(.+)$/, shadowColorHandler("--T-text-shadow-color"), { autocomplete: "text-shadow-color:$colors" }],
];
