import { type CSSObject, LAYER_PRIMITIVES, type Rule, type RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { applyColor, cornerMap, type DirectionKey, directionKeys, directionMap, h, isDirectionKey, makeStaticRules, radiusConflictKeys, radiusCornersForConflict, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

type BorderDirectionKey = Exclude<DirectionKey, "">;
type BorderComponent = "width" | "style";

const BORDER_DIRECTION_KEYS = directionKeys.filter((key): key is BorderDirectionKey => key !== "");
const DEFAULT_BORDER = "1px solid var(--color-border, #D9D9D9)";
const BORDER_SHORTHAND_META = { layer: LAYER_PRIMITIVES };
const BORDER_DIRECTION_PATTERN = `(?:${BORDER_DIRECTION_KEYS.join("|")})`;
const OPTIONAL_BORDER_DIRECTION_PATTERN = `${BORDER_DIRECTION_PATTERN}?`;
const BORDER_PROPERTY_PREFIX_BY_DIRECTION = Object.fromEntries(directionKeys.map((direction) => [direction, `border${directionMap[direction][0]}`])) as Record<DirectionKey, string>;
const CORNER_SIDE_KEYS = radiusConflictKeys.filter((key) => key.length === 1);
const CORNER_NAME_KEYS = radiusConflictKeys.filter((key) => key.length === 2);
const CORNER_SIDE_PATTERN = `(?:${CORNER_SIDE_KEYS.join("|")})`;
const CORNER_NAME_PATTERN = `(?:${CORNER_NAME_KEYS.join("|")})`;
const RADIUS_SUFFIX_PATTERN = `(?:${radiusConflictKeys.filter((key) => key !== "").join("|")})`;
const RADIUS_PROPERTIES_BY_SUFFIX = Object.fromEntries(radiusConflictKeys.map((suffix) => [suffix, radiusCornersForConflict(suffix).map((corner) => `border-${corner}-radius`)])) as Record<string, readonly string[]>;
const CORNER_SIDE_PROPERTY_BY_KEY = Object.fromEntries(CORNER_SIDE_KEYS.flatMap((side) => (isDirectionKey(side) ? [[side, `corner${directionMap[side][0]}`]] : []))) as Record<string, string>;
const CORNER_NAME_PROPERTY_BY_KEY = Object.fromEntries(
  CORNER_NAME_KEYS.flatMap((corner) => {
    const propertySuffix = cornerMap[corner]?.[0];
    return propertySuffix == null ? [] : [[corner, `corner${propertySuffix}`]];
  }),
) as Record<string, string>;
const SUPERELLIPSE_FUNCTION_RE = /^superellipse\((?:-?(?:\d+(?:\.\d+)?|\.\d+)|-?infinity)\)$/;

function borderPropertyName(direction: DirectionKey, component: BorderComponent): string {
  return `${BORDER_PROPERTY_PREFIX_BY_DIRECTION[direction]}-${component}`;
}

function borderPropertyDeclaration(direction: DirectionKey, component: BorderComponent, value: string | number): CSSObject {
  return { [borderPropertyName(direction, component)]: value };
}

function borderColorDeclaration(direction: string, value: string, { theme }: RuleContext<Theme>): Record<string, string> | undefined {
  if (!isDirectionKey(direction)) return;
  return applyColor(`${BORDER_PROPERTY_PREFIX_BY_DIRECTION[direction]}-color`, value, theme);
}

function borderWidthValue(value: string): string {
  return value === "px" ? "1px" : `${value}px`;
}

function borderShorthandStaticRules(): Rule<Theme>[] {
  return directionKeys.map((direction): Rule<Theme> => [`border${direction ? `-${direction}` : ""}`, { [BORDER_PROPERTY_PREFIX_BY_DIRECTION[direction]]: DEFAULT_BORDER }, BORDER_SHORTHAND_META]);
}

function radiusValue(value: string, theme: Theme): string | number | undefined {
  if (value === "full") return "calc(infinity * 1px)";
  if (value === "none") return "0px";
  return resolveThemeVariable(theme, "radius", value) ?? h.bracket.cssvar.none.global.fraction.rem(value);
}

function splitTopLevelSlash(value: string): [string, string | undefined] {
  let depth = 0;
  for (let i = 0; i < value.length; i++) {
    const char = value[i];
    if (char === "(") depth++;
    else if (char === ")" && depth > 0) depth--;
    else if (char === "/" && depth === 0) return [value.slice(0, i).trim(), value.slice(i + 1).trim()];
  }
  return [value.trim(), undefined];
}

function splitTopLevelWhitespace(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i++) {
    const char = value[i];
    if (char === "(") depth++;
    else if (char === ")" && depth > 0) depth--;
    else if (/\s/.test(char) && depth === 0) {
      const part = value.slice(start, i).trim();
      if (part) parts.push(part);
      start = i + 1;
    }
  }
  const tail = value.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

function radiusPairValuesForSide(value: string): [string, string] {
  const [horizontalRaw, verticalRaw] = splitTopLevelSlash(value);
  const horizontalParts = splitTopLevelWhitespace(horizontalRaw);
  if (horizontalParts.length === 0 || horizontalParts.length > 2) return [value, value];

  const firstHorizontal = horizontalParts[0];
  const secondHorizontal = horizontalParts[1] ?? firstHorizontal;
  if (verticalRaw == null) return [firstHorizontal, secondHorizontal];

  const verticalParts = splitTopLevelWhitespace(verticalRaw);
  if (verticalParts.length === 0 || verticalParts.length > 2) return [value, value];
  const firstVertical = verticalParts[0];
  const secondVertical = verticalParts[1] ?? firstVertical;

  return [`${firstHorizontal} ${firstVertical}`, `${secondHorizontal} ${secondVertical}`];
}

function radiusDeclarationsForSuffix(suffix: string, value: string | number): CSSObject | undefined {
  const properties = RADIUS_PROPERTIES_BY_SUFFIX[suffix] ?? RADIUS_PROPERTIES_BY_SUFFIX[""];
  if (properties.length === 1) return { [properties[0]]: value };
  if (properties.length !== 2) return;
  const [firstValue, secondValue] = typeof value === "string" ? radiusPairValuesForSide(value) : [value, value];
  return {
    [properties[0]]: firstValue,
    [properties[1]]: secondValue,
  };
}

function cornerDeclaration(propertyByKey: Record<string, string>, key: string, value: string | number | undefined, suffix = ""): CSSObject | undefined {
  if (value == null) return;
  const property = propertyByKey[key];
  return property == null ? undefined : { [`${property}${suffix}`]: value };
}

function cornerShapeValue(value: string): string | undefined {
  if (SUPERELLIPSE_FUNCTION_RE.test(value)) return value;
  return h.bracket.cssvar.global(value);
}

function cornerValue(value: string, theme: Theme): string | number | undefined {
  return radiusValue(value, theme) ?? cornerShapeValue(value);
}

export const borders: Rule<Theme>[] = [
  ...borderShorthandStaticRules(),
  ...makeStaticRules("border-width", constants.borderWidthValues, { valueMap: borderWidthValue }),
  ...makeStaticRules("border-x-width", constants.borderWidthValues, { property: borderPropertyName("x", "width"), valueMap: borderWidthValue }),
  ...makeStaticRules("border-y-width", constants.borderWidthValues, { property: borderPropertyName("y", "width"), valueMap: borderWidthValue }),
  ...makeStaticRules("border-s-width", constants.borderWidthValues, { property: borderPropertyName("s", "width"), valueMap: borderWidthValue }),
  ...makeStaticRules("border-e-width", constants.borderWidthValues, { property: borderPropertyName("e", "width"), valueMap: borderWidthValue }),
  ...makeStaticRules("border-u-width", constants.borderWidthValues, { property: borderPropertyName("u", "width"), valueMap: borderWidthValue }),
  ...makeStaticRules("border-d-width", constants.borderWidthValues, { property: borderPropertyName("d", "width"), valueMap: borderWidthValue }),
  ...makeStaticRules("border-t-width", constants.borderWidthValues, { property: borderPropertyName("t", "width"), valueMap: borderWidthValue }),
  ...makeStaticRules("border-r-width", constants.borderWidthValues, { property: borderPropertyName("r", "width"), valueMap: borderWidthValue }),
  ...makeStaticRules("border-b-width", constants.borderWidthValues, { property: borderPropertyName("b", "width"), valueMap: borderWidthValue }),
  ...makeStaticRules("border-l-width", constants.borderWidthValues, { property: borderPropertyName("l", "width"), valueMap: borderWidthValue }),
  ...makeStaticRules("border-style", constants.borderStyleValues),
  ...makeStaticRules("border-x-style", constants.borderStyleValues, { property: borderPropertyName("x", "style") }),
  ...makeStaticRules("border-y-style", constants.borderStyleValues, { property: borderPropertyName("y", "style") }),
  ...makeStaticRules("border-s-style", constants.borderStyleValues, { property: borderPropertyName("s", "style") }),
  ...makeStaticRules("border-e-style", constants.borderStyleValues, { property: borderPropertyName("e", "style") }),
  ...makeStaticRules("border-u-style", constants.borderStyleValues, { property: borderPropertyName("u", "style") }),
  ...makeStaticRules("border-d-style", constants.borderStyleValues, { property: borderPropertyName("d", "style") }),
  ...makeStaticRules("border-t-style", constants.borderStyleValues, { property: borderPropertyName("t", "style") }),
  ...makeStaticRules("border-r-style", constants.borderStyleValues, { property: borderPropertyName("r", "style") }),
  ...makeStaticRules("border-b-style", constants.borderStyleValues, { property: borderPropertyName("b", "style") }),
  ...makeStaticRules("border-l-style", constants.borderStyleValues, { property: borderPropertyName("l", "style") }),
  // `border-repeat:` (v00.03) — short prefix aligning with bg-repeat/mask-repeat; property stays border-image-repeat.
  ...makeStaticRules("border-repeat", constants.borderImageRepeatValues, { property: "border-image-repeat" }),
  ...makeStaticRules("border-shape", constants.borderShapeValues),
  ...makeStaticRules("corner-shape", constants.cornerShapeValues),
  ...makeStaticRules("corner-t-shape", constants.cornerShapeValues, { property: "corner-top-shape" }),
  ...makeStaticRules("corner-r-shape", constants.cornerShapeValues, { property: "corner-right-shape" }),
  ...makeStaticRules("corner-b-shape", constants.cornerShapeValues, { property: "corner-bottom-shape" }),
  ...makeStaticRules("corner-l-shape", constants.cornerShapeValues, { property: "corner-left-shape" }),
  ...makeStaticRules("corner-s-shape", constants.cornerShapeValues, { property: "corner-inline-start-shape" }),
  ...makeStaticRules("corner-e-shape", constants.cornerShapeValues, { property: "corner-inline-end-shape" }),
  ...makeStaticRules("corner-u-shape", constants.cornerShapeValues, { property: "corner-block-start-shape" }),
  ...makeStaticRules("corner-d-shape", constants.cornerShapeValues, { property: "corner-block-end-shape" }),
  ...makeStaticRules("corner-tl-shape", constants.cornerShapeValues, { property: "corner-top-left-shape" }),
  ...makeStaticRules("corner-tr-shape", constants.cornerShapeValues, { property: "corner-top-right-shape" }),
  ...makeStaticRules("corner-br-shape", constants.cornerShapeValues, { property: "corner-bottom-right-shape" }),
  ...makeStaticRules("corner-bl-shape", constants.cornerShapeValues, { property: "corner-bottom-left-shape" }),
  ...makeStaticRules("corner-ss-shape", constants.cornerShapeValues, { property: "corner-start-start-shape" }),
  ...makeStaticRules("corner-se-shape", constants.cornerShapeValues, { property: "corner-start-end-shape" }),
  ...makeStaticRules("corner-es-shape", constants.cornerShapeValues, { property: "corner-end-start-shape" }),
  ...makeStaticRules("corner-ee-shape", constants.cornerShapeValues, { property: "corner-end-end-shape" }),
  ...makeStaticRules("corner", constants.cornerShapeValues),
  ...makeStaticRules("corner-t", constants.cornerShapeValues, { property: "corner-top" }),
  ...makeStaticRules("corner-r", constants.cornerShapeValues, { property: "corner-right" }),
  ...makeStaticRules("corner-b", constants.cornerShapeValues, { property: "corner-bottom" }),
  ...makeStaticRules("corner-l", constants.cornerShapeValues, { property: "corner-left" }),
  ...makeStaticRules("corner-s", constants.cornerShapeValues, { property: "corner-inline-start" }),
  ...makeStaticRules("corner-e", constants.cornerShapeValues, { property: "corner-inline-end" }),
  ...makeStaticRules("corner-u", constants.cornerShapeValues, { property: "corner-block-start" }),
  ...makeStaticRules("corner-d", constants.cornerShapeValues, { property: "corner-block-end" }),
  ...makeStaticRules("corner-tl", constants.cornerShapeValues, { property: "corner-top-left" }),
  ...makeStaticRules("corner-tr", constants.cornerShapeValues, { property: "corner-top-right" }),
  ...makeStaticRules("corner-br", constants.cornerShapeValues, { property: "corner-bottom-right" }),
  ...makeStaticRules("corner-bl", constants.cornerShapeValues, { property: "corner-bottom-left" }),
  ...makeStaticRules("corner-ss", constants.cornerShapeValues, { property: "corner-start-start" }),
  ...makeStaticRules("corner-se", constants.cornerShapeValues, { property: "corner-start-end" }),
  ...makeStaticRules("corner-es", constants.cornerShapeValues, { property: "corner-end-start" }),
  ...makeStaticRules("corner-ee", constants.cornerShapeValues, { property: "corner-end-end" }),

  // `border-width:`/`border-t-width:` etc — spacing / px / arbitrary / $var / global.
  [
    new RegExp(`^border(?:-(${OPTIONAL_BORDER_DIRECTION_PATTERN}))?-width:(.+)$`),
    (([, direction = "", value]: string[], { theme }: RuleContext<Theme>) => {
      if (!isDirectionKey(direction)) return;
      const width = resolveThemeVariable(theme, "spacing", value) ?? h.bracket.cssvar.global.px(value);
      return width == null ? undefined : borderPropertyDeclaration(direction, "width", width);
    }) as never,
    { autocomplete: ["border-width:<num>", "border-(x|y|s|e|u|d|t|r|b|l)-width:<num>"] },
  ],
  // `border-style:`/`border-t-style:` etc — enum keyword / arbitrary / $var / global.
  [
    new RegExp(`^border(?:-(${OPTIONAL_BORDER_DIRECTION_PATTERN}))?-style:(.+)$`),
    (([, direction = "", value]: string[]) => {
      if (!isDirectionKey(direction)) return;
      const style = h.bracket.cssvar.global(value);
      return style == null ? undefined : borderPropertyDeclaration(direction, "style", style);
    }) as never,
    { autocomplete: ["border-style:[]", "border-(x|y|s|e|u|d|t|r|b|l)-style:[]"] },
  ],
  [new RegExp(`^border(?:-(${OPTIONAL_BORDER_DIRECTION_PATTERN}))?-color:(.+)$`), (([, direction = "", value]: string[], ctx: RuleContext<Theme>) => borderColorDeclaration(direction, value, ctx)) as never, { autocomplete: ["border-color:$colors", "border-(x|y|s|e|u|d|t|r|b|l)-color:$colors"] }],
  // `border:` / `border-<dir>:` raw shorthand escape — only `[…]` / `$var` / globals resolve (single values
  // no longer dispatch; use `border-width:` / `border-style:` / `border-color:`).
  [
    /^border:(.+)$/,
    ([, value]) => {
      const borderValue = h.bracket.cssvar.global(value);
      return borderValue == null ? undefined : { border: borderValue };
    },
    { autocomplete: "border:[]" },
  ],
  [
    new RegExp(`^border-(${BORDER_DIRECTION_PATTERN}):(.+)$`),
    (([, direction, value]: string[]) => {
      if (!isDirectionKey(direction)) return;
      const borderValue = h.bracket.cssvar.global(value);
      return borderValue == null ? undefined : { [BORDER_PROPERTY_PREFIX_BY_DIRECTION[direction]]: borderValue };
    }) as never,
    { autocomplete: "border-(x|y|s|e|u|d|t|r|b|l):[]" },
  ],

  // ── CSS Borders 4 corner-shape / corner / border-shape ─────────────────────
  // Direct W3C property prefixes. Multi-value shorthand syntax uses `[...]` so spaces
  // stay explicit in TeaCSS class tokens; single shape keywords and superellipse() pass directly.
  [
    /^border-shape:(.+)$/,
    ([, value]) => {
      const shape = h.bracket.cssvar.global(value);
      return shape == null ? undefined : { "border-shape": shape };
    },
    { autocomplete: "border-shape:[circle(50%)]" },
  ],
  [
    /^corner-shape:(.+)$/,
    ([, value]) => {
      const shape = cornerShapeValue(value);
      return shape == null ? undefined : { "corner-shape": shape };
    },
    { autocomplete: ["corner-shape:[]", "corner-shape:$cornerShape"] },
  ],
  [
    new RegExp(`^corner-(${CORNER_SIDE_PATTERN})-shape:(.+)$`),
    (([, side, value]: string[]) => {
      const shape = cornerShapeValue(value);
      return cornerDeclaration(CORNER_SIDE_PROPERTY_BY_KEY, side, shape, "-shape");
    }) as never,
    { autocomplete: "corner-(t|r|b|l|s|e|u|d)-shape:$cornerShape" },
  ],
  [
    new RegExp(`^corner-(${CORNER_NAME_PATTERN})-shape:(.+)$`),
    (([, corner, value]: string[]) => {
      const shape = cornerShapeValue(value);
      return cornerDeclaration(CORNER_NAME_PROPERTY_BY_KEY, corner, shape, "-shape");
    }) as never,
    { autocomplete: "corner-(tl|tr|br|bl|ss|se|es|ee)-shape:$cornerShape" },
  ],
  [
    /^corner:(.+)$/,
    (([, value]: string[], { theme }: RuleContext<Theme>) => {
      const cornerResult = cornerValue(value, theme);
      return cornerResult == null ? undefined : { corner: cornerResult };
    }) as never,
    { autocomplete: ["corner:$radius", "corner:[]"] },
  ],
  [
    new RegExp(`^corner-(${CORNER_SIDE_PATTERN}):(.+)$`),
    (([, side, value]: string[], { theme }: RuleContext<Theme>) => {
      const cornerResult = cornerValue(value, theme);
      return cornerDeclaration(CORNER_SIDE_PROPERTY_BY_KEY, side, cornerResult);
    }) as never,
    { autocomplete: "corner-(t|r|b|l|s|e|u|d):[]" },
  ],
  [
    new RegExp(`^corner-(${CORNER_NAME_PATTERN}):(.+)$`),
    (([, corner, value]: string[], { theme }: RuleContext<Theme>) => {
      const cornerResult = cornerValue(value, theme);
      return cornerDeclaration(CORNER_NAME_PROPERTY_BY_KEY, corner, cornerResult);
    }) as never,
    { autocomplete: "corner-(tl|tr|br|bl|ss|se|es|ee):[]" },
  ],

  // ── radius — no bare `radius`, no legacy `rounded-*` aliases ───────────────
  // Side tokens emit the two browser-supported corner longhands they own;
  // corner tokens emit the corresponding single corner longhand.
  [
    new RegExp(`^radius(?:-(${RADIUS_SUFFIX_PATTERN}))?:(.+)$`),
    (([, suffix, value]: string[], { theme }: RuleContext<Theme>) => {
      const radius = radiusValue(value, theme);
      if (radius == null) return;
      if (!suffix) return { "border-radius": radius };
      return radiusDeclarationsForSuffix(suffix, radius);
    }) as never,
    { autocomplete: ["radius:$radius", "radius:full", "radius:none", "radius-(t|r|b|l|tl|tr|br|bl|s|e|u|d|ss|se|es|ee):$radius"] },
  ],

  // ── border-image (source / slice / width / outset / repeat + shorthand) ──────
  // Mostly arbitrary-value territory: `[…]` (underscores → spaces) carries the multi-value forms.
  [/^border-image-source:(.+)$/, ([, value]) => ({ "border-image-source": h.bracket.cssvar.none.global(value) }), { autocomplete: ["border-image-source:none", "border-image-source:[]"] }],
  [/^border-image-slice:(.+)$/, ([, value]) => ({ "border-image-slice": h.bracket.cssvar.global.number(value) }), { autocomplete: "border-image-slice:<num>" }],
  [/^border-image-width:(.+)$/, ([, value]) => ({ "border-image-width": h.bracket.cssvar.global.number(value) }), { autocomplete: "border-image-width:<num>" }],
  [/^border-image-outset:(.+)$/, ([, value]) => ({ "border-image-outset": h.bracket.cssvar.global.number(value) }), { autocomplete: "border-image-outset:<num>" }],
  [/^border-repeat:(.+)$/, ([, value]) => ({ "border-image-repeat": h.bracket.cssvar.global(value) }), { autocomplete: "border-repeat:[]" }],
  [/^border-image:(.+)$/, ([, value]) => ({ "border-image": h.bracket.cssvar.global(value) }), { autocomplete: "border-image:[]" }],
];
