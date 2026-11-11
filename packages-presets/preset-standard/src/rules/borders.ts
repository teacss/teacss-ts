import { type CSSObject, type DynamicMatcher, type Rule, type RuleContext } from "@teacss/core";
import { h, makeGlobalRules, makeGlobalValueRule } from "@teacss/rule-helpers";
import { findFirstTopLevelDelimiter } from "@teacss/rule-helpers/css-syntax";
import { cssPercentageRe, inferNumericFunction, isNegativeNumericLiteral, isNonnegativeCssLengthPercentageValue, nonnegativeCssLengthPercentageRe, nonnegativeCssNumberRe, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { applyColor, cornerMap, type DirectionKey, directionKeys, directionMap, directionMaximumComponents, directionSort, isDirectionKey, radiusConflictKeys, radiusCornersForConflict, resolveStandardThemeVariable } from "../helpers";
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

// Declaration order is reading order (start-to-end per side), so a two-value
// side like `rd-b:[a_b]` always assigns left/top/start first — unlike the
// clockwise canonical order used for merge conflicts, which would flip `b`.
const RADIUS_DECLARATION_ORDER = ["top-left", "top-right", "bottom-left", "bottom-right", "start-start", "start-end", "end-start", "end-end"];
const RADIUS_PROPERTIES_BY_SUFFIX: Record<string, readonly string[]> = {};
const CORNER_PROPERTY_BY_KEY: Record<string, string> = {};
for (const suffix of radiusConflictKeys) {
  RADIUS_PROPERTIES_BY_SUFFIX[suffix] = radiusCornersForConflict(suffix)
    .slice()
    .sort((a, b) => RADIUS_DECLARATION_ORDER.indexOf(a) - RADIUS_DECLARATION_ORDER.indexOf(b))
    .map((corner) => `border-${corner}-radius`);
  if (!suffix) continue;

  const propertySuffix = suffix.length === 1 && isDirectionKey(suffix) ? directionMap[suffix][0] : cornerMap[suffix]?.[0];
  if (propertySuffix != null) CORNER_PROPERTY_BY_KEY[suffix] = `corner${propertySuffix}`;
}
const CORNER_SIDE_KEYS = ["t", "r", "b", "l", "s", "e", "u", "n"] as const;
const CORNER_KEYS = ["tl", "tr", "br", "bl", "ss", "se", "es", "ee"] as const;
const SUPERELLIPSE_FUNCTION_RE = /^superellipse\((?:-?(?:\d+(?:\.\d+)?|\.\d+)|-?infinity)\)$/;
const borderStyleValues: ReadonlySet<string> = new Set(constants.borderStyleValues);
const borderImageRepeatValues: ReadonlySet<string> = new Set(constants.borderImageRepeatValues);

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

function borderStaticRules(component: BorderComponent, values: readonly string[], sort: number, valueFor: (value: string) => string | number = (value) => value): Rule<Theme>[] {
  const rules: Rule<Theme>[] = [];
  const ruleValues = [...new Set(values)];
  const resolvedValues = ruleValues.map(valueFor);
  for (const direction of directionKeys) {
    if (directionSort(direction) !== sort) continue;
    const prefix = `border-${direction ? `${direction}-` : ""}${component}`;
    const properties = borderPropertyNames(direction, component);
    for (let index = 0; index < ruleValues.length; index++) {
      const value = ruleValues[index];
      rules.push([value ? `${prefix}:${value}` : prefix, propertiesDeclaration(properties, resolvedValues[index])]);
    }
  }
  return rules;
}

function borderStyleStaticRules(sort: number): Rule<Theme>[] {
  const rules: Rule<Theme>[] = [];
  for (const direction of directionKeys) {
    if (directionSort(direction) !== sort) continue;
    const prefix = `border-${direction ? `${direction}-` : ""}style`;
    const properties = borderPropertyNames(direction, "style");
    rules.push(...makeGlobalRules(prefix, constants.borderStyleValues, { valueMap: (value) => propertiesDeclaration(properties, value) }));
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
  if (value === "none") return "0px";
  const themed = resolveStandardThemeVariable(theme, "radius", value);
  if (themed != null) return themed;
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    // Raw escape hatch: structural checks plus the native component budget
    // (per slash half where the shorthand allows one).
    const [first, second] = splitTopLevelSlash(arbitrary);
    if (!allowSlash && second != null) return undefined;
    const withinBudget = (part: string | undefined) => part == null || (part.length > 0 && splitTopLevelWhitespace(part).length <= maxComponents);
    return withinBudget(first) && withinBudget(second) && first.length > 0 ? arbitrary : undefined;
  }
  if (value.startsWith("-")) return;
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
  const slash = findFirstTopLevelDelimiter(value, "/");
  if (slash >= 0) return [value.slice(0, slash).trim(), value.slice(slash + 1).trim()];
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

function cornerStaticRules(keys: readonly string[], suffix = ""): Rule<Theme>[] {
  const rules: Rule<Theme>[] = [];
  for (const key of keys) {
    rules.push(...makeGlobalRules(`corner-${key}${suffix}`, constants.cornerShapeValues, { property: `${CORNER_PROPERTY_BY_KEY[key]}${suffix}` }));
  }
  return rules;
}

function cornerShapeRule(matcher: RegExp, autocomplete: string): Rule<Theme> {
  return [matcher, ([, key, value]: string[]) => cornerDeclaration(key, cornerShapeValue(value), "-shape"), { autocomplete }];
}

function cornerValueRule(matcher: RegExp, autocomplete: string): Rule<Theme> {
  return [matcher, ([, key, value]: string[], { theme }: RuleContext<Theme>) => cornerDeclaration(key, cornerValue(value, theme)), { autocomplete }];
}

const borderWidthKeywords = new Set(["thin", "medium", "thick"]);

function resolveBorderWidth(value: string, theme: Theme, maxComponents: number): string | number | undefined {
  const themed = resolveStandardThemeVariable(theme, "spacing", value);
  if (themed != null) return themed;
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    // Raw escape hatch: structural checks plus the native component budget
    // (css-backgrounds-3 border-width takes 1-4 components; sides take one).
    return splitTopLevelWhitespace(arbitrary).length <= maxComponents ? arbitrary : undefined;
  }
  if (borderWidthKeywords.has(value)) return value;
  if (value === "px" || value.startsWith("-") || value.endsWith("%")) return;
  const resolved = h.px(value);
  return resolved != null && isNonnegativeLength(String(resolved)) ? resolved : undefined;
}

function resolveBorderStyle(value: string, maxComponents: number): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    // Raw escape hatch: structural checks plus the native component budget
    // (css-backgrounds-3 border-style takes 1-4 keywords; sides take one).
    return splitTopLevelWhitespace(arbitrary).length <= maxComponents ? arbitrary : undefined;
  }
  return borderStyleValues.has(value) ? value : undefined;
}

const matchBorderWidth: DynamicMatcher<Theme> = ([, directionOrValue = "", matchedValue], { symbols, theme }) => {
  const direction = matchedValue == null ? "" : directionOrValue;
  const value = matchedValue ?? directionOrValue;
  if (!isDirectionKey(direction) || value === "px") return;
  const width = resolveBorderWidth(value, theme, directionMaximumComponents(direction));
  return width == null ? undefined : { [symbols.sort]: directionSort(direction), ...borderPropertyDeclaration(direction, "width", width) };
};

const matchBorderStyle: DynamicMatcher<Theme> = ([, directionOrValue = "", matchedValue], { symbols }) => {
  const direction = matchedValue == null ? "" : directionOrValue;
  const value = matchedValue ?? directionOrValue;
  if (!isDirectionKey(direction)) return;
  const style = resolveBorderStyle(value, directionMaximumComponents(direction));
  return style == null ? undefined : { [symbols.sort]: directionSort(direction), ...propertiesDeclaration(borderPropertyNames(direction, "style"), style) };
};

function resolveBorderImageSlice(value: string): string | number | undefined {
  const indirect = h.cssvar.global(value);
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
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return nonnegativeCssNumberRe.test(value) ? h.number(value) : undefined;
  if (h.global(arbitrary) != null) return arbitrary;
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length >= 1 && components.length <= 4 && components.every((component) => component === "auto" || isNonnegativeNumber(component) || isNonnegativeCssLengthPercentageValue(component)) ? arbitrary : undefined;
}

function resolveBorderImageOutset(value: string): string | number | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return nonnegativeCssNumberRe.test(value) ? h.number(value) : undefined;
  if (h.global(arbitrary) != null) return arbitrary;
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length >= 1 && components.length <= 4 && components.every((component) => isNonnegativeNumber(component) || isNonnegativeLength(component)) ? arbitrary : undefined;
}

function resolveBorderImageRepeat(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    // Raw escape hatch: structural checks plus the native component budget
    // (css-backgrounds-3 border-image-repeat takes 1-2 components).
    return splitTopLevelWhitespace(arbitrary).length <= 2 ? arbitrary : undefined;
  }
  return borderImageRepeatValues.has(value) ? value : undefined;
}

export const borders: Rule<Theme>[] = [
  // Native shorthands precede their component overrides, including exact rules.
  makeGlobalValueRule(/^border:(.+)$/, "border", "border:[]"),
  [
    /^border-(x|y|inline|block|s|e|u|n|t|r|b|l):(.+)$/,
    ([, direction, value]: string[], { symbols }: RuleContext<Theme>) => (isDirectionKey(direction) ? { [symbols.sort]: directionSort(direction), ...globalValueDeclarations(borderPropertyPrefixes(direction), value) } : undefined),
    { autocomplete: "border-(x|y|inline|block|s|e|u|n|t|r|b|l):[]" },
  ],
  makeGlobalValueRule(/^border-image:(.+)$/, "border-image", "border-image:[]"),
  // Interleave exact and fallback rules by directional scope so rule-index
  // ordering remains root → axis → edge across every value grammar.
  ...borderStaticRules("width", constants.borderWidthValues, 0, borderWidthValue),
  [/^border-width:(.+)$/, matchBorderWidth, { autocomplete: ["border-width:<num>", "border-width:(thin|medium|thick)"] }],
  ...borderStaticRules("width", constants.borderWidthValues, 1, borderWidthValue),
  [/^border-(x|y|inline|block)-width:(.+)$/, matchBorderWidth, { autocomplete: ["border-(x|y|inline|block)-width:<num>", "border-(x|y|inline|block)-width:(thin|medium|thick)"] }],
  ...borderStaticRules("width", constants.borderWidthValues, 2, borderWidthValue),
  [/^border-(s|e|u|n|t|r|b|l)-width:(.+)$/, matchBorderWidth, { autocomplete: ["border-(s|e|u|n|t|r|b|l)-width:<num>", "border-(s|e|u|n|t|r|b|l)-width:(thin|medium|thick)"] }],

  ...borderStyleStaticRules(0),
  [/^border-style:(.+)$/, matchBorderStyle, { autocomplete: "border-style:[]" }],
  ...borderStyleStaticRules(1),
  [/^border-(x|y|inline|block)-style:(.+)$/, matchBorderStyle, { autocomplete: "border-(x|y|inline|block)-style:[]" }],
  ...borderStyleStaticRules(2),
  [/^border-(s|e|u|n|t|r|b|l)-style:(.+)$/, matchBorderStyle, { autocomplete: "border-(s|e|u|n|t|r|b|l)-style:[]" }],

  // `border-image-repeat:` aligns with `bg-repeat:` and `mask-repeat:` while emitting `border-image-repeat`.
  ...makeGlobalRules("border-image-repeat", constants.borderImageRepeatValues, { property: "border-image-repeat" }),
  ...makeGlobalRules("border-shape", constants.borderShapeValues),

  [
    /^border(?:-(x|y|inline|block|s|e|u|n|t|r|b|l))?-color:(.+)$/,
    ([, direction = "", value]: string[], context: RuleContext<Theme>) => {
      if (!isDirectionKey(direction)) return;
      const declaration = borderColorDeclaration(direction, value, context);
      return declaration == null ? undefined : { [context.symbols.sort]: directionSort(direction), ...declaration };
    },
    { autocomplete: ["border-color:$colors", "border-(x|y|inline|block|s|e|u|n|t|r|b|l)-color:$colors"] },
  ],

  // ── CSS Borders 4 corner-shape / corner / border-shape ─────────────────────
  // Direct W3C property prefixes. Multi-value shorthand syntax uses `[...]` so spaces
  // stay explicit in TeaCSS class tokens; single shape keywords and superellipse() pass directly.
  makeGlobalValueRule(/^border-shape:(.+)$/, "border-shape", "border-shape:[circle(50%)]"),
  // Complete corners precede shape/radius overrides; each scope includes its exact rules.
  ...makeGlobalRules("corner", constants.cornerShapeValues),
  [
    /^corner:(.+)$/,
    ([, value]: string[], { theme }: RuleContext<Theme>) => {
      const cornerResult = cornerValue(value, theme);
      return cornerResult == null ? undefined : { corner: cornerResult };
    },
    { autocomplete: ["corner:$radius", "corner:[]"] },
  ],
  ...cornerStaticRules(CORNER_SIDE_KEYS),
  cornerValueRule(/^corner-(t|r|b|l|s|e|u|n):(.+)$/, "corner-(t|r|b|l|s|e|u|n):[]"),
  ...cornerStaticRules(CORNER_KEYS),
  cornerValueRule(/^corner-(tl|tr|br|bl|ss|se|es|ee):(.+)$/, "corner-(tl|tr|br|bl|ss|se|es|ee):[]"),

  ...makeGlobalRules("corner-shape", constants.cornerShapeValues),
  [/^corner-shape:(.+)$/, ([, value]) => propertyDeclaration("corner-shape", cornerShapeValue(value)), { autocomplete: ["corner-shape:[]", "corner-shape:<cssvar>"] }],
  ...cornerStaticRules(CORNER_SIDE_KEYS, "-shape"),
  cornerShapeRule(/^corner-(t|r|b|l|s|e|u|n)-shape:(.+)$/, "corner-(t|r|b|l|s|e|u|n)-shape:<cssvar>"),
  ...cornerStaticRules(CORNER_KEYS, "-shape"),
  cornerShapeRule(/^corner-(tl|tr|br|bl|ss|se|es|ee)-shape:(.+)$/, "corner-(tl|tr|br|bl|ss|se|es|ee)-shape:<cssvar>"),

  // ── rd — no bare `rd`, no legacy `radius-*` or `rounded-*` aliases ─────────
  // Side tokens emit the two browser-supported corner longhands they own;
  // corner tokens emit the corresponding single corner longhand.
  [
    /^rd:(.+)$/,
    ([, value]: string[], { theme }: RuleContext<Theme>) => {
      const radius = radiusValue(value, theme);
      return radius == null ? undefined : { "border-radius": radius };
    },
    { autocomplete: ["rd:$radius", "rd:none", "rd:[]"] },
  ],
  [
    /^rd-(t|r|b|l|s|e|u|n):(.+)$/,
    ([, side, value]: string[], { theme }: RuleContext<Theme>) => {
      const radius = radiusSideValue(value, theme);
      return radius == null ? undefined : radiusDeclarationsForSuffix(side, radius);
    },
    { autocomplete: ["rd-(t|r|b|l|s|e|u|n):$radius", "rd-(t|r|b|l|s|e|u|n):[]"] },
  ],
  [
    /^rd-(tl|tr|br|bl|ss|se|es|ee):(.+)$/,
    ([, corner, value]: string[], { theme }: RuleContext<Theme>) => {
      const radius = radiusCornerValue(value, theme);
      return radius == null ? undefined : radiusDeclarationsForSuffix(corner, radius);
    },
    { autocomplete: ["rd-(tl|tr|br|bl|ss|se|es|ee):$radius", "rd-(tl|tr|br|bl|ss|se|es|ee):[]"] },
  ],
];

/** The `border-image-*` longhands; `rules/index.ts` places them after `border-g:*` so they adjust a generated border image. */
export const borderImages: Rule<Theme>[] = [
  // Mostly arbitrary-value territory: `[…]` (underscores → spaces) carries the multi-value forms.
  [/^border-image-source:(.+)$/, ([, value]) => ({ "border-image-source": h.bracket.cssvar.none.global(value) }), { autocomplete: ["border-image-source:none", "border-image-source:[]"] }],
  [/^border-image-slice:(.+)$/, ([, value]) => ({ "border-image-slice": resolveBorderImageSlice(value) }), { autocomplete: "border-image-slice:<num>" }],
  [/^border-image-width:(.+)$/, ([, value]) => ({ "border-image-width": resolveBorderImageWidth(value) }), { autocomplete: "border-image-width:<num>" }],
  [/^border-image-outset:(.+)$/, ([, value]) => ({ "border-image-outset": resolveBorderImageOutset(value) }), { autocomplete: "border-image-outset:<num>" }],
  [/^border-image-repeat:(.+)$/, ([, value]) => ({ "border-image-repeat": resolveBorderImageRepeat(value) }), { autocomplete: "border-image-repeat:[]" }],
];
