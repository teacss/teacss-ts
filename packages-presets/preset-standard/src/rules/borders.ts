import { type CSSObject, type Rule, type RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { applyColor, cornerMap, type DirectionKey, directionKeys, directionMap, h, isDirectionKey, makeGlobalStaticRules, makeGlobalValueRule, radiusConflictKeys, radiusCornersForConflict, resolveThemeVariable, withGlobalKeywords } from "../helpers";
import { cssPercentageRe, inferNumericFunction, isNegativeNumericLiteral, isNonnegativeCssLengthPercentageValue, nonnegativeCssLengthPercentageRe, nonnegativeCssNumberRe, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

type BorderComponent = "width" | "style";
type BorderPropertyComponent = BorderComponent | "color";

interface BorderProperties {
  shorthand: readonly string[];
  width: readonly string[];
  style: readonly string[];
  color: readonly string[];
}

const BORDER_PROPERTIES_BY_DIRECTION = {} as Record<DirectionKey, BorderProperties>;
for (const direction of directionKeys) {
  const shorthand = directionMap[direction].map((suffix) => `border${suffix}`);
  BORDER_PROPERTIES_BY_DIRECTION[direction] = {
    shorthand,
    width: shorthand.map((property) => `${property}-width`),
    style: shorthand.map((property) => `${property}-style`),
    color: shorthand.map((property) => `${property}-color`),
  };
}

const RADIUS_PROPERTIES_BY_SUFFIX: Record<string, readonly string[]> = {};
const CORNER_PROPERTY_BY_KEY: Record<string, string> = {};
for (const suffix of radiusConflictKeys) {
  RADIUS_PROPERTIES_BY_SUFFIX[suffix] = radiusCornersForConflict(suffix).map((corner) => `border-${corner}-radius`);
  if (!suffix) continue;

  const propertySuffix = suffix.length === 1 && isDirectionKey(suffix) ? directionMap[suffix][0] : cornerMap[suffix]?.[0];
  if (propertySuffix != null) CORNER_PROPERTY_BY_KEY[suffix] = `corner${propertySuffix}`;
}
const SUPERELLIPSE_FUNCTION_RE = /^superellipse\((?:-?(?:\d+(?:\.\d+)?|\.\d+)|-?infinity)\)$/;
const borderStyleValues: ReadonlySet<string> = new Set(withGlobalKeywords(constants.borderStyleValues));
const borderImageRepeatValues: ReadonlySet<string> = new Set(withGlobalKeywords(constants.borderImageRepeatValues));
const lineWidthValues: ReadonlySet<string> = new Set(constants.lineWidthKeywords);

function borderPropertyPrefixes(direction: DirectionKey): readonly string[] {
  return BORDER_PROPERTIES_BY_DIRECTION[direction].shorthand;
}

function borderPropertyNames(direction: DirectionKey, component: BorderPropertyComponent): readonly string[] {
  return BORDER_PROPERTIES_BY_DIRECTION[direction][component];
}

function propertyDeclaration(property: string, value: string | number | undefined): CSSObject {
  return { [property]: value };
}

function propertiesDeclaration(properties: readonly string[], value: string | number | undefined): CSSObject {
  const declaration: CSSObject = {};
  for (const property of properties) declaration[property] = value;
  return declaration;
}

function globalValueDeclarations(properties: readonly string[], value: string): CSSObject {
  return propertiesDeclaration(properties, h.bracket.cssvar.global(value));
}

function borderPropertyDeclaration(direction: DirectionKey, component: BorderComponent, value: string | number): CSSObject {
  return propertiesDeclaration(borderPropertyNames(direction, component), value);
}

function borderColorDeclaration(direction: string, value: string, { theme }: RuleContext<Theme>): CSSObject | undefined {
  if (!isDirectionKey(direction)) return;
  const resolved = applyColor("border-color", value, theme);
  if (resolved == null) return;
  return propertiesDeclaration(borderPropertyNames(direction, "color"), resolved["border-color"]);
}

function borderWidthValue(value: string): string {
  return `${value}px`;
}

function borderStaticRules(component: BorderComponent, values: readonly string[], valueFor: (value: string) => string | number = (value) => value): Rule<Theme>[] {
  const rules: Rule<Theme>[] = [];
  const ruleValues = [...new Set(values)];
  const resolvedValues = ruleValues.map(valueFor);
  for (const direction of directionKeys) {
    const prefix = `border-${direction ? `${direction}-` : ""}${component}`;
    const properties = borderPropertyNames(direction, component);
    for (let index = 0; index < ruleValues.length; index++) {
      const value = ruleValues[index];
      rules.push([value ? `${prefix}:${value}` : prefix, propertiesDeclaration(properties, resolvedValues[index])]);
    }
  }
  return rules;
}

function isNonnegativeLength(value: string): boolean {
  if (isNegativeNumericLiteral(value)) return false;
  if (nonnegativeCssNumberRe.test(value)) return Number(value) === 0;
  if (nonnegativeCssLengthPercentageRe.test(value)) return !value.endsWith("%");
  const type = inferNumericFunction(value, new Set());
  return type === "length" || type === "unknown";
}

function isNonnegativeNumber(value: string): boolean {
  if (nonnegativeCssNumberRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "number" || type === "unknown";
}

function isNonnegativeNumberOrPercentage(value: string): boolean {
  if (isNonnegativeNumber(value)) return true;
  if (cssPercentageRe.test(value)) return !isNegativeNumericLiteral(value);
  const type = inferNumericFunction(value, new Set());
  return type === "percentage";
}

function isValidRadiusSyntax(value: string, maxComponents: number, allowSlash: boolean): boolean {
  if (h.global(value) != null) return true;
  const [horizontal, vertical] = splitTopLevelSlash(value);
  if (vertical != null && (!allowSlash || splitTopLevelSlash(vertical)[1] != null)) return false;
  const horizontalComponents = splitTopLevelWhitespace(horizontal);
  if (horizontalComponents.length < 1 || horizontalComponents.length > maxComponents || !horizontalComponents.every(isNonnegativeCssLengthPercentageValue)) return false;
  if (vertical == null) return true;
  const verticalComponents = splitTopLevelWhitespace(vertical);
  return verticalComponents.length >= 1 && verticalComponents.length <= maxComponents && verticalComponents.every(isNonnegativeCssLengthPercentageValue);
}

function resolveRadiusValue(value: string, theme: Theme, maxComponents: number, allowSlash: boolean): string | number | undefined {
  if (value === "full") return "calc(infinity * 1px)";
  if (value === "none") return "0px";
  const themed = resolveThemeVariable(theme, "radius", value);
  if (themed != null) return themed;
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isValidRadiusSyntax(arbitrary, maxComponents, allowSlash) ? arbitrary : undefined;
  if (value.startsWith("-") || /rpx$/i.test(value)) return;
  const resolved = h.fraction(value) ?? h.rem(value);
  return resolved != null && isValidRadiusSyntax(String(resolved), maxComponents, allowSlash) ? resolved : undefined;
}

function radiusValue(value: string, theme: Theme): string | number | undefined {
  return resolveRadiusValue(value, theme, 4, true);
}

function radiusSideValue(value: string, theme: Theme): string | number | undefined {
  return resolveRadiusValue(value, theme, 2, true);
}

function radiusCornerValue(value: string, theme: Theme): string | number | undefined {
  return resolveRadiusValue(value, theme, 2, false);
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

function cornerDeclaration(key: string, value: string | number | undefined, suffix = ""): CSSObject | undefined {
  if (value == null) return;
  const property = CORNER_PROPERTY_BY_KEY[key];
  return property == null ? undefined : { [`${property}${suffix}`]: value };
}

function cornerShapeValue(value: string): string | undefined {
  if (SUPERELLIPSE_FUNCTION_RE.test(value)) return value;
  return h.bracket.cssvar.global(value);
}

function cornerValue(value: string, theme: Theme): string | number | undefined {
  return radiusValue(value, theme) ?? cornerShapeValue(value);
}

function resolveBorderWidth(value: string, theme: Theme): string | number | undefined {
  const themed = resolveThemeVariable(theme, "spacing", value);
  if (themed != null) return themed;
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    if (h.global(arbitrary) != null) return arbitrary;
    const components = splitTopLevelWhitespace(arbitrary);
    return components.length === 1 && (lineWidthValues.has(components[0]) || isNonnegativeLength(components[0])) ? arbitrary : undefined;
  }
  if (value === "px" || value.startsWith("-") || value.endsWith("%") || /rpx$/i.test(value)) return;
  const resolved = h.px(value);
  return resolved != null && isNonnegativeLength(String(resolved)) ? resolved : undefined;
}

function resolveBorderStyle(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  return borderStyleValues.has(candidate) ? candidate : undefined;
}

function resolveBorderImageSlice(value: string): string | number | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return nonnegativeCssNumberRe.test(value) ? h.number(value) : undefined;
  if (h.global(arbitrary) != null) return arbitrary;
  const components = splitTopLevelWhitespace(arbitrary);
  const fillCount = components.filter((component) => component === "fill").length;
  const slices = components.filter((component) => component !== "fill");
  return fillCount <= 1 && slices.length >= 1 && slices.length <= 4 && slices.every(isNonnegativeNumberOrPercentage) ? arbitrary : undefined;
}

function resolveBorderImageWidth(value: string): string | number | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return nonnegativeCssNumberRe.test(value) ? h.number(value) : undefined;
  if (h.global(arbitrary) != null) return arbitrary;
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length >= 1 && components.length <= 4 && components.every((component) => component === "auto" || isNonnegativeNumber(component) || isNonnegativeCssLengthPercentageValue(component)) ? arbitrary : undefined;
}

function resolveBorderImageOutset(value: string): string | number | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return nonnegativeCssNumberRe.test(value) ? h.number(value) : undefined;
  if (h.global(arbitrary) != null) return arbitrary;
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length >= 1 && components.length <= 4 && components.every((component) => isNonnegativeNumber(component) || isNonnegativeLength(component)) ? arbitrary : undefined;
}

function resolveBorderImageRepeat(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  const components = splitTopLevelWhitespace(candidate);
  return components.length >= 1 && components.length <= 2 && components.every((component) => borderImageRepeatValues.has(component)) ? candidate : undefined;
}

export const borders: Rule<Theme>[] = [
  ...borderStaticRules("width", constants.borderWidthValues, borderWidthValue),
  ...borderStaticRules("style", withGlobalKeywords(constants.borderStyleValues)),
  // `border-repeat:` aligns with `bg-repeat:` and `mask-repeat:` while emitting `border-image-repeat`.
  ...makeGlobalStaticRules("border-repeat", constants.borderImageRepeatValues, { property: "border-image-repeat" }),
  ...makeGlobalStaticRules("border-shape", constants.borderShapeValues),
  ...makeGlobalStaticRules("corner-shape", constants.cornerShapeValues),
  ...makeGlobalStaticRules("corner-t-shape", constants.cornerShapeValues, { property: "corner-top-shape" }),
  ...makeGlobalStaticRules("corner-r-shape", constants.cornerShapeValues, { property: "corner-right-shape" }),
  ...makeGlobalStaticRules("corner-b-shape", constants.cornerShapeValues, { property: "corner-bottom-shape" }),
  ...makeGlobalStaticRules("corner-l-shape", constants.cornerShapeValues, { property: "corner-left-shape" }),
  ...makeGlobalStaticRules("corner-s-shape", constants.cornerShapeValues, { property: "corner-inline-start-shape" }),
  ...makeGlobalStaticRules("corner-e-shape", constants.cornerShapeValues, { property: "corner-inline-end-shape" }),
  ...makeGlobalStaticRules("corner-u-shape", constants.cornerShapeValues, { property: "corner-block-start-shape" }),
  ...makeGlobalStaticRules("corner-n-shape", constants.cornerShapeValues, { property: "corner-block-end-shape" }),
  ...makeGlobalStaticRules("corner-tl-shape", constants.cornerShapeValues, { property: "corner-top-left-shape" }),
  ...makeGlobalStaticRules("corner-tr-shape", constants.cornerShapeValues, { property: "corner-top-right-shape" }),
  ...makeGlobalStaticRules("corner-br-shape", constants.cornerShapeValues, { property: "corner-bottom-right-shape" }),
  ...makeGlobalStaticRules("corner-bl-shape", constants.cornerShapeValues, { property: "corner-bottom-left-shape" }),
  ...makeGlobalStaticRules("corner-ss-shape", constants.cornerShapeValues, { property: "corner-start-start-shape" }),
  ...makeGlobalStaticRules("corner-se-shape", constants.cornerShapeValues, { property: "corner-start-end-shape" }),
  ...makeGlobalStaticRules("corner-es-shape", constants.cornerShapeValues, { property: "corner-end-start-shape" }),
  ...makeGlobalStaticRules("corner-ee-shape", constants.cornerShapeValues, { property: "corner-end-end-shape" }),
  ...makeGlobalStaticRules("corner", constants.cornerShapeValues),
  ...makeGlobalStaticRules("corner-t", constants.cornerShapeValues, { property: "corner-top" }),
  ...makeGlobalStaticRules("corner-r", constants.cornerShapeValues, { property: "corner-right" }),
  ...makeGlobalStaticRules("corner-b", constants.cornerShapeValues, { property: "corner-bottom" }),
  ...makeGlobalStaticRules("corner-l", constants.cornerShapeValues, { property: "corner-left" }),
  ...makeGlobalStaticRules("corner-s", constants.cornerShapeValues, { property: "corner-inline-start" }),
  ...makeGlobalStaticRules("corner-e", constants.cornerShapeValues, { property: "corner-inline-end" }),
  ...makeGlobalStaticRules("corner-u", constants.cornerShapeValues, { property: "corner-block-start" }),
  ...makeGlobalStaticRules("corner-n", constants.cornerShapeValues, { property: "corner-block-end" }),
  ...makeGlobalStaticRules("corner-tl", constants.cornerShapeValues, { property: "corner-top-left" }),
  ...makeGlobalStaticRules("corner-tr", constants.cornerShapeValues, { property: "corner-top-right" }),
  ...makeGlobalStaticRules("corner-br", constants.cornerShapeValues, { property: "corner-bottom-right" }),
  ...makeGlobalStaticRules("corner-bl", constants.cornerShapeValues, { property: "corner-bottom-left" }),
  ...makeGlobalStaticRules("corner-ss", constants.cornerShapeValues, { property: "corner-start-start" }),
  ...makeGlobalStaticRules("corner-se", constants.cornerShapeValues, { property: "corner-start-end" }),
  ...makeGlobalStaticRules("corner-es", constants.cornerShapeValues, { property: "corner-end-start" }),
  ...makeGlobalStaticRules("corner-ee", constants.cornerShapeValues, { property: "corner-end-end" }),

  // `border-width:`/`border-t-width:` etc — spacing / numeric px / arbitrary / $var / global.
  [
    /^border(?:-((?:x|y|a|c|s|e|u|n|t|r|b|l)?))?-width:(.+)$/,
    ([, direction = "", value]: string[], { theme }: RuleContext<Theme>) => {
      if (!isDirectionKey(direction)) return;
      if (value === "px") return;
      const width = resolveBorderWidth(value, theme);
      return width == null ? undefined : borderPropertyDeclaration(direction, "width", width);
    },
    { autocomplete: ["border-width:<num>", "border-(x|y|a|c|s|e|u|n|t|r|b|l)-width:<num>"] },
  ],
  // `border-style:`/`border-t-style:` etc — enum keyword / arbitrary / $var / global.
  [/^border(?:-((?:x|y|a|c|s|e|u|n|t|r|b|l)?))?-style:(.+)$/, ([, direction = "", value]: string[]) => (isDirectionKey(direction) ? propertiesDeclaration(borderPropertyNames(direction, "style"), resolveBorderStyle(value)) : undefined), { autocomplete: ["border-style:[]", "border-(x|y|a|c|s|e|u|n|t|r|b|l)-style:[]"] }],
  [/^border(?:-((?:x|y|a|c|s|e|u|n|t|r|b|l)?))?-color:(.+)$/, ([, direction = "", value]: string[], ctx: RuleContext<Theme>) => borderColorDeclaration(direction, value, ctx), { autocomplete: ["border-color:$colors", "border-(x|y|a|c|s|e|u|n|t|r|b|l)-color:$colors"] }],
  // `border:` / `border-<dir>:` raw shorthand escape — only `[…]` / `$var` / globals resolve (single values
  // no longer dispatch; use `border-width:` / `border-style:` / `border-color:`).
  makeGlobalValueRule(/^border:(.+)$/, "border", "border:[]"),
  [/^border-(x|y|a|c|s|e|u|n|t|r|b|l):(.+)$/, ([, direction, value]: string[]) => (isDirectionKey(direction) ? globalValueDeclarations(borderPropertyPrefixes(direction), value) : undefined), { autocomplete: "border-(x|y|a|c|s|e|u|n|t|r|b|l):[]" }],

  // ── CSS Borders 4 corner-shape / corner / border-shape ─────────────────────
  // Direct W3C property prefixes. Multi-value shorthand syntax uses `[...]` so spaces
  // stay explicit in TeaCSS class tokens; single shape keywords and superellipse() pass directly.
  makeGlobalValueRule(/^border-shape:(.+)$/, "border-shape", "border-shape:[circle(50%)]"),
  [/^corner-shape:(.+)$/, ([, value]) => propertyDeclaration("corner-shape", cornerShapeValue(value)), { autocomplete: ["corner-shape:[]", "corner-shape:<cssvar>"] }],
  [
    /^corner-(t|r|b|l|s|e|u|n)-shape:(.+)$/,
    ([, side, value]: string[]) => {
      const shape = cornerShapeValue(value);
      return cornerDeclaration(side, shape, "-shape");
    },
    { autocomplete: "corner-(t|r|b|l|s|e|u|n)-shape:<cssvar>" },
  ],
  [
    /^corner-(tl|tr|br|bl|ss|se|es|ee)-shape:(.+)$/,
    ([, corner, value]: string[]) => {
      const shape = cornerShapeValue(value);
      return cornerDeclaration(corner, shape, "-shape");
    },
    { autocomplete: "corner-(tl|tr|br|bl|ss|se|es|ee)-shape:<cssvar>" },
  ],
  [
    /^corner:(.+)$/,
    ([, value]: string[], { theme }: RuleContext<Theme>) => {
      const cornerResult = cornerValue(value, theme);
      return cornerResult == null ? undefined : { corner: cornerResult };
    },
    { autocomplete: ["corner:$radius", "corner:[]"] },
  ],
  [
    /^corner-(t|r|b|l|s|e|u|n):(.+)$/,
    ([, side, value]: string[], { theme }: RuleContext<Theme>) => {
      const cornerResult = cornerValue(value, theme);
      return cornerDeclaration(side, cornerResult);
    },
    { autocomplete: "corner-(t|r|b|l|s|e|u|n):[]" },
  ],
  [
    /^corner-(tl|tr|br|bl|ss|se|es|ee):(.+)$/,
    ([, corner, value]: string[], { theme }: RuleContext<Theme>) => {
      const cornerResult = cornerValue(value, theme);
      return cornerDeclaration(corner, cornerResult);
    },
    { autocomplete: "corner-(tl|tr|br|bl|ss|se|es|ee):[]" },
  ],

  // ── radius — no bare `radius`, no legacy `rounded-*` aliases ───────────────
  // Side tokens emit the two browser-supported corner longhands they own;
  // corner tokens emit the corresponding single corner longhand.
  [
    /^radius:(.+)$/,
    ([, value]: string[], { theme }: RuleContext<Theme>) => {
      const radius = radiusValue(value, theme);
      return radius == null ? undefined : { "border-radius": radius };
    },
    { autocomplete: ["radius:$radius", "radius:full", "radius:none", "radius:[]"] },
  ],
  [
    /^radius-(t|r|b|l|s|e|u|n):(.+)$/,
    ([, side, value]: string[], { theme }: RuleContext<Theme>) => {
      const radius = radiusSideValue(value, theme);
      return radius == null ? undefined : radiusDeclarationsForSuffix(side, radius);
    },
    { autocomplete: ["radius-(t|r|b|l|s|e|u|n):$radius", "radius-(t|r|b|l|s|e|u|n):[]"] },
  ],
  [
    /^radius-(tl|tr|br|bl|ss|se|es|ee):(.+)$/,
    ([, corner, value]: string[], { theme }: RuleContext<Theme>) => {
      const radius = radiusCornerValue(value, theme);
      return radius == null ? undefined : radiusDeclarationsForSuffix(corner, radius);
    },
    { autocomplete: ["radius-(tl|tr|br|bl|ss|se|es|ee):$radius", "radius-(tl|tr|br|bl|ss|se|es|ee):[]"] },
  ],

  // ── border-image (source / slice / width / outset / repeat + shorthand) ──────
  // Mostly arbitrary-value territory: `[…]` (underscores → spaces) carries the multi-value forms.
  [/^border-image-source:(.+)$/, ([, value]) => ({ "border-image-source": h.bracket.cssvar.none.global(value) }), { autocomplete: ["border-image-source:none", "border-image-source:[]"] }],
  [/^border-image-slice:(.+)$/, ([, value]) => ({ "border-image-slice": resolveBorderImageSlice(value) }), { autocomplete: "border-image-slice:<num>" }],
  [/^border-image-width:(.+)$/, ([, value]) => ({ "border-image-width": resolveBorderImageWidth(value) }), { autocomplete: "border-image-width:<num>" }],
  [/^border-image-outset:(.+)$/, ([, value]) => ({ "border-image-outset": resolveBorderImageOutset(value) }), { autocomplete: "border-image-outset:<num>" }],
  [/^border-repeat:(.+)$/, ([, value]) => ({ "border-image-repeat": resolveBorderImageRepeat(value) }), { autocomplete: "border-repeat:[]" }],
  makeGlobalValueRule(/^border-image:(.+)$/, "border-image", "border-image:[]"),
];
