import { type CSSObject, LAYER_PRIMITIVES, type Rule, type RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { applyColor, cornerMap, type DirectionKey, directionMap, h, isDirectionKey, makeStaticRules, radiusConflictKeys, radiusCornersForConflict, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

const BORDER_DIRS = ["x", "y", "s", "e", "u", "d", "t", "r", "b", "l"] as const satisfies readonly Exclude<DirectionKey, "">[];
const BORDER_STATIC_DIRS = ["", ...BORDER_DIRS] as const satisfies readonly DirectionKey[];
const dirPattern = `(?:${BORDER_DIRS.join("|")})?`;
const reqDirPattern = `(?:${BORDER_DIRS.join("|")})`; // required direction (no all-sides empty match)
const cornerSideKeys = radiusConflictKeys.filter((key) => key.length === 1);
const cornerNameKeys = radiusConflictKeys.filter((key) => key.length === 2);
const cornerSidePattern = `(?:${cornerSideKeys.join("|")})`;
const cornerNamePattern = `(?:${cornerNameKeys.join("|")})`;
const radiusSuffixPattern = `(?:${radiusConflictKeys.filter((key) => key !== "").join("|")})`;
const superellipsePattern = /^superellipse\((?:-?(?:\d+(?:\.\d+)?|\.\d+)|-?infinity)\)$/;

function borderShorthandDeclaration(dir: DirectionKey, value: string): Record<string, string> {
  return { [`border${directionMap[dir][0]}`]: value };
}

function borderProperty(dir: DirectionKey, property: "width" | "style"): string {
  return `border${directionMap[dir][0]}-${property}`;
}

function borderPropertyDeclaration(dir: DirectionKey, property: "width" | "style", value: string | number): Record<string, string | number> {
  return { [borderProperty(dir, property)]: value };
}

function borderWidthValue(value: string): string {
  return value === "px" ? "1px" : `${value}px`;
}

function borderWidthStaticRules(): Rule<Theme>[] {
  return BORDER_STATIC_DIRS.flatMap((dir) => makeStaticRules(`border${dir ? `-${dir}` : ""}-width`, constants.borderWidthValues, { property: borderProperty(dir, "width"), valueMap: borderWidthValue }) as Rule<Theme>[]);
}

function borderStyleStaticRules(): Rule<Theme>[] {
  return BORDER_STATIC_DIRS.flatMap((dir) => makeStaticRules(`border${dir ? `-${dir}` : ""}-style`, constants.borderStyleValues, { property: borderProperty(dir, "style") }) as Rule<Theme>[]);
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

function radiusSideCornerValues(value: string): [string, string] {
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

function radiusPropertiesForSuffix(suffix: string): string[] {
  return radiusCornersForConflict(suffix).map((corner) => `border-${corner}-radius`);
}

function radiusDeclarations(suffix: string, value: string | number): CSSObject | undefined {
  const properties = radiusPropertiesForSuffix(suffix);
  if (properties.length === 1) return { [properties[0]]: value };
  if (properties.length !== 2) return;
  const [firstValue, secondValue] = typeof value === "string" ? radiusSideCornerValues(value) : [value, value];
  return {
    [properties[0]]: firstValue,
    [properties[1]]: secondValue,
  };
}

function cornerNameDeclaration(corner: string, value: string | number | undefined, suffix = ""): CSSObject | undefined {
  if (value == null) return;
  const propertySuffix = cornerMap[corner]?.[0];
  return propertySuffix == null ? undefined : { [`corner${propertySuffix}${suffix}`]: value };
}

function cornerSideDeclaration(side: string, value: string | number | undefined, suffix = ""): CSSObject | undefined {
  if (value == null) return;
  if (!isDirectionKey(side) || side === "" || side === "x" || side === "y") return;
  return { [`corner${directionMap[side][0]}${suffix}`]: value };
}

function cornerShapeValue(value: string): string | undefined {
  if ((constants.cornerShapeValues as readonly string[]).includes(value)) return value;
  if (superellipsePattern.test(value)) return value;
  return h.bracket.cssvar.global(value);
}

function cornerValue(value: string, theme: Theme): string | number | undefined {
  return radiusValue(value, theme) ?? cornerShapeValue(value);
}

export const borders: Rule<Theme>[] = [
  ...BORDER_STATIC_DIRS.map((d) => [`border${d ? `-${d}` : ""}`, borderShorthandDeclaration(d, "1px solid var(--color-border, #D9D9D9)"), { layer: LAYER_PRIMITIVES }] as Rule<Theme>),
  ...borderWidthStaticRules(),
  ...borderStyleStaticRules(),
  // `border-repeat:` (v00.03) — short prefix aligning with bg-repeat/mask-repeat; property stays border-image-repeat.
  ...makeStaticRules("border-repeat", constants.borderImageRepeatValues, { property: "border-image-repeat" }),

  // `border-width:`/`border-t-width:` etc — spacing / px / arbitrary / $var / global.
  [
    new RegExp(`^border(?:-(${dirPattern}))?-width:(.+)$`),
    (([, d = "", s]: string[], { theme }: RuleContext<Theme>) => {
      if (!isDirectionKey(d)) return;
      const width = resolveThemeVariable(theme, "spacing", s) ?? h.bracket.cssvar.global.px(s);
      return width == null ? undefined : borderPropertyDeclaration(d, "width", width);
    }) as never,
    { autocomplete: ["border-width:<num>", "border-(x|y|s|e|u|d|t|r|b|l)-width:<num>"] },
  ],
  // `border-style:`/`border-t-style:` etc — enum keyword / arbitrary / $var / global.
  [
    new RegExp(`^border(?:-(${dirPattern}))?-style:(.+)$`),
    (([, d = "", s]: string[]) => {
      if (!isDirectionKey(d)) return;
      const val = (constants.borderStyleValues as readonly string[]).includes(s) ? s : h.bracket.cssvar.global(s);
      return val == null ? undefined : borderPropertyDeclaration(d, "style", val);
    }) as never,
    { autocomplete: ["border-style:(solid|dashed|dotted|double)", "border-(x|y|s|e|u|d|t|r|b|l)-style:(solid|dashed|dotted|double)"] },
  ],
  [new RegExp(`^border(?:-(${dirPattern}))?-color:(.+)$`), (([, d = "", v]: string[], ctx: RuleContext<Theme>) => colorHandlerForDirs(d, v, ctx)) as never, { autocomplete: ["border-color:$colors", "border-(x|y|s|e|u|d|t|r|b|l)-color:$colors"] }],
  // `border:` / `border-<dir>:` raw shorthand escape — only `[…]` / `$var` / globals resolve (single values
  // no longer dispatch; use `border-width:` / `border-style:` / `border-color:`).
  [
    /^border:(.+)$/,
    ([, v]) => {
      const out = h.bracket.cssvar.global(v);
      return out == null ? undefined : { border: out };
    },
    { autocomplete: "border:[]" },
  ],
  [
    new RegExp(`^border-(${reqDirPattern}):(.+)$`),
    (([, d, v]: string[]) => {
      if (!isDirectionKey(d)) return;
      const out = h.bracket.cssvar.global(v);
      return out == null ? undefined : Object.fromEntries(directionMap[d].map((i) => [`border${i}`, out]));
    }) as never,
    { autocomplete: "border-(x|y|s|e|u|d|t|r|b|l):[]" },
  ],

  // ── CSS Borders 4 corner-shape / corner / border-shape ─────────────────────
  // Direct W3C property prefixes. Multi-value shorthand syntax uses `[...]` so spaces
  // stay explicit in TeaCSS class tokens; single shape keywords and superellipse() pass directly.
  [
    /^border-shape:(.+)$/,
    ([, s]) => {
      const v = h.bracket.cssvar.none.global(s);
      return v == null ? undefined : { "border-shape": v };
    },
    { autocomplete: ["border-shape:none", "border-shape:[circle(50%)]"] },
  ],
  [
    /^corner-shape:(.+)$/,
    ([, s]) => {
      const v = cornerShapeValue(s);
      return v == null ? undefined : { "corner-shape": v };
    },
    { autocomplete: "corner-shape:(round|scoop|bevel|notch|square|squircle)" },
  ],
  [
    new RegExp(`^corner-(${cornerSidePattern})-shape:(.+)$`),
    (([, side, s]: string[]) => {
      const v = cornerShapeValue(s);
      return cornerSideDeclaration(side, v, "-shape");
    }) as never,
    { autocomplete: "corner-(t|r|b|l|s|e|u|d)-shape:$cornerShape" },
  ],
  [
    new RegExp(`^corner-(${cornerNamePattern})-shape:(.+)$`),
    (([, corner, s]: string[]) => {
      const v = cornerShapeValue(s);
      return cornerNameDeclaration(corner, v, "-shape");
    }) as never,
    { autocomplete: "corner-(tl|tr|br|bl|ss|se|es|ee)-shape:$cornerShape" },
  ],
  [
    /^corner:(.+)$/,
    (([, s]: string[], { theme }: RuleContext<Theme>) => {
      const v = cornerValue(s, theme);
      return v == null ? undefined : { corner: v };
    }) as never,
    { autocomplete: ["corner:$radius", "corner:(round|scoop|bevel|notch|square|squircle)", "corner:[]"] },
  ],
  [
    new RegExp(`^corner-(${cornerSidePattern}):(.+)$`),
    (([, side, s]: string[], { theme }: RuleContext<Theme>) => {
      const v = cornerValue(s, theme);
      return cornerSideDeclaration(side, v);
    }) as never,
    { autocomplete: "corner-(t|r|b|l|s|e|u|d):[]" },
  ],
  [
    new RegExp(`^corner-(${cornerNamePattern}):(.+)$`),
    (([, corner, s]: string[], { theme }: RuleContext<Theme>) => {
      const v = cornerValue(s, theme);
      return cornerNameDeclaration(corner, v);
    }) as never,
    { autocomplete: "corner-(tl|tr|br|bl|ss|se|es|ee):[]" },
  ],

  // ── radius — no bare `radius`, no legacy `rounded-*` aliases ───────────────
  // Side tokens emit the two browser-supported corner longhands they own;
  // corner tokens emit the corresponding single corner longhand.
  [
    new RegExp(`^radius(?:-(${radiusSuffixPattern}))?:(.+)$`),
    (([, suffix, s]: string[], { theme }: RuleContext<Theme>) => {
      const v = radiusValue(s, theme);
      if (v == null) return;
      if (!suffix) return { "border-radius": v };
      return radiusDeclarations(suffix, v);
    }) as never,
    { autocomplete: ["radius:$radius", "radius:full", "radius:none", "radius-(t|r|b|l|tl|tr|br|bl|s|e|u|d|ss|se|es|ee):$radius"] },
  ],

  // ── border-image (source / slice / width / outset / repeat + shorthand) ──────
  // Mostly arbitrary-value territory: `[…]` (underscores → spaces) carries the multi-value forms.
  [/^border-image-source:(.+)$/, ([, s]) => ({ "border-image-source": h.bracket.cssvar.none.global(s) }), { autocomplete: ["border-image-source:none", "border-image-source:[]"] }],
  [/^border-image-slice:(.+)$/, ([, s]) => ({ "border-image-slice": h.bracket.cssvar.global.number(s) }), { autocomplete: "border-image-slice:<num>" }],
  [/^border-image-width:(.+)$/, ([, s]) => ({ "border-image-width": h.bracket.cssvar.global.number(s) }), { autocomplete: "border-image-width:<num>" }],
  [/^border-image-outset:(.+)$/, ([, s]) => ({ "border-image-outset": h.bracket.cssvar.global.number(s) }), { autocomplete: "border-image-outset:<num>" }],
  [/^border-repeat:(.+)$/, ([, s]) => ({ "border-image-repeat": h.bracket.cssvar.global(s) }), { autocomplete: "border-repeat:[]" }],
  [/^border-image:(.+)$/, ([, s]) => ({ "border-image": h.bracket.cssvar.global(s) }), { autocomplete: "border-image:[]" }],
];

// Apply a color to one-or-more border-direction color properties.
function colorHandlerForDirs(dir: string, value: string, ctx: RuleContext<Theme>) {
  if (!isDirectionKey(dir)) return;
  const dirs = directionMap[dir];
  const out: Record<string, string> = {};
  for (const i of dirs) {
    const r = applyColor(`border${i}-color`, value, ctx.theme);
    if (r) Object.assign(out, r);
  }
  return Object.keys(out).length ? out : undefined;
}
