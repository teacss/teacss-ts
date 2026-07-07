import { type CSSObject, type CSSValueInput, LAYER_PRIMITIVES, type Rule, type RuleContext } from "@teacss/core";
import * as constants from "../constants";
import {
  applyColor,
  type DirectionKey,
  defineProperty,
  directionMap,
  gradientAnglePattern,
  gradientRadialShapeSizes,
  gradientRadialShapes,
  h,
  isDirectionKey,
  isGradientAngle,
  makeStaticRules,
  resolveGradientAngle,
  resolveGradientDirective,
  resolveGradientInterpolation,
  resolveStopColor,
  resolveThemeVariable,
} from "../helpers";
import type { Theme } from "../types";

const BORDER_DIRS = ["x", "y", "s", "e", "u", "d", "t", "r", "b", "l"] as const satisfies readonly Exclude<DirectionKey, "">[];
const BORDER_STATIC_DIRS = ["", ...BORDER_DIRS] as const satisfies readonly DirectionKey[];
const dirPattern = `(?:${BORDER_DIRS.join("|")})?`;
const reqDirPattern = `(?:${BORDER_DIRS.join("|")})`; // required direction (no all-sides empty match)
const cornerSidePropertyMap = {
  t: "top",
  r: "right",
  b: "bottom",
  l: "left",
  u: "block-start",
  d: "block-end",
  s: "inline-start",
  e: "inline-end",
} as const;
type CornerSide = keyof typeof cornerSidePropertyMap;
const cornerSidePattern = `(?:${Object.keys(cornerSidePropertyMap).join("|")})`;
const cornerNamePropertyMap = {
  tl: "top-left",
  tr: "top-right",
  br: "bottom-right",
  bl: "bottom-left",
  ss: "start-start",
  se: "start-end",
  es: "end-start",
  ee: "end-end",
} as const;
type CornerName = keyof typeof cornerNamePropertyMap;
const cornerNamePattern = `(?:${Object.keys(cornerNamePropertyMap).join("|")})`;
const radiusSideCornerPropertyMap = {
  t: ["border-top-left-radius", "border-top-right-radius"],
  r: ["border-top-right-radius", "border-bottom-right-radius"],
  b: ["border-bottom-right-radius", "border-bottom-left-radius"],
  l: ["border-top-left-radius", "border-bottom-left-radius"],
  s: ["border-start-start-radius", "border-end-start-radius"],
  e: ["border-start-end-radius", "border-end-end-radius"],
  u: ["border-start-start-radius", "border-start-end-radius"],
  d: ["border-end-start-radius", "border-end-end-radius"],
} as const;
type RadiusSideSuffix = keyof typeof radiusSideCornerPropertyMap;
const radiusCornerPropertyMap = {
  tl: "border-top-left-radius",
  tr: "border-top-right-radius",
  br: "border-bottom-right-radius",
  bl: "border-bottom-left-radius",
  ss: "border-start-start-radius",
  se: "border-start-end-radius",
  es: "border-end-start-radius",
  ee: "border-end-end-radius",
} as const;
type RadiusCornerSuffix = keyof typeof radiusCornerPropertyMap;
const radiusSuffixPattern = "(?:t|r|b|l|tl|tr|br|bl|s|e|u|d|ss|se|es|ee)";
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

function radiusSideDeclarations(suffix: RadiusSideSuffix, value: string | number): Record<string, string | number> {
  const properties = radiusSideCornerPropertyMap[suffix];
  const [firstValue, secondValue] = typeof value === "string" ? radiusSideCornerValues(value) : [value, value];
  return {
    [properties[0]]: firstValue,
    [properties[1]]: secondValue,
  };
}

function cornerNameDeclaration(corner: string, value: string | number | undefined, suffix = ""): CSSObject | undefined {
  if (value == null) return;
  const propertyCorner = cornerNamePropertyMap[corner as CornerName];
  return propertyCorner == null ? undefined : { [`corner-${propertyCorner}${suffix}`]: value };
}

function cornerSideDeclaration(side: string, value: string | number | undefined, suffix = ""): CSSObject | undefined {
  if (value == null) return;
  const propertySide = cornerSidePropertyMap[side as CornerSide];
  return propertySide == null ? undefined : { [`corner-${propertySide}${suffix}`]: value };
}

function cornerShapeValue(value: string): string | undefined {
  if ((constants.cornerShapeValues as readonly string[]).includes(value)) return value;
  if (superellipsePattern.test(value)) return value;
  return h.bracket.cssvar.global(value);
}

function cornerValue(value: string, theme: Theme): string | number | undefined {
  return radiusValue(value, theme) ?? cornerShapeValue(value);
}

// ── border gradient engine ──────────────────────────────────────────────────────
// A composable gradient-border engine, mirroring the background gradient engine but
// targeting `border-image-source` (with `border-image-slice: 1` so it shows on the
// border). Independent `--T-border-gradient-*` component vars so utilities stack
// instead of overwriting — and separate from `--T-bg-gradient-*`, so a background
// gradient and a border gradient can coexist on the same element. A visible gradient
// border still needs a width: pair with `border` / `border-<n>`.
const borderGradientProps: CSSValueInput[] = [
  defineProperty("--T-border-gradient-position"),
  defineProperty("--T-border-gradient-shape"),
  defineProperty("--T-border-gradient-size"),
  defineProperty("--T-border-gradient-at"),
  defineProperty("--T-border-gradient-interp"),
  defineProperty("--T-border-gradient-from", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-border-gradient-via", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-border-gradient-to", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-border-gradient-stops"),
  defineProperty("--T-border-gradient-via-stops"),
  defineProperty("--T-border-gradient-from-position", { syntax: "<length-percentage>", initialValue: "0%" }),
  defineProperty("--T-border-gradient-via-position", { syntax: "<length-percentage>", initialValue: "50%" }),
  defineProperty("--T-border-gradient-to-position", { syntax: "<length-percentage>", initialValue: "100%" }),
];

const BG_FIRST = "var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab)";
const BG_STOPS = `var(--T-border-gradient-via-stops, ${BG_FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position))`;
const BG_VIA_STOPS = `${BG_FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position)`;

// The gradient image on the border. `slice: 1` makes the gradient fill the border box.
const borderGradientImage = (type: string): Record<string, string> => ({ "border-image-source": `${type}-gradient(var(--T-border-gradient-stops))`, "border-image-slice": "1" });

const isAnglePosition = (pos: string): boolean => isGradientAngle(pos);
const isRadialPosition = (pos: string): boolean => pos[0] === "[" || gradientRadialShapeSizes.has(pos);

function addBorderGradientInterpolation(css: CSSObject, modifier: string | undefined): boolean {
  if (modifier == null) return true;
  const interpolation = resolveGradientInterpolation(modifier);
  if (interpolation == null) return false;
  css["--T-border-gradient-interp"] = interpolation;
  return true;
}

function borderGradientColor([, pos, raw]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  const asPos = h.bracket.cssvar.percent(raw);
  if (asPos != null && raw.endsWith("%")) return [{ [`--T-border-gradient-${pos}-position`]: asPos }, ...borderGradientProps];
  const color = resolveStopColor(raw, theme);
  if (!color) return;
  const css: Record<string, string> = { [`--T-border-gradient-${pos}`]: color };
  if (pos === "from" || pos === "to") css["--T-border-gradient-stops"] = BG_STOPS;
  else if (pos === "via") {
    css["--T-border-gradient-via-stops"] = BG_VIA_STOPS;
    css["--T-border-gradient-stops"] = "var(--T-border-gradient-via-stops)";
  }
  return [css, ...borderGradientProps];
}

const borderGradientMatcher = new RegExp(`^border-(linear|radial|conic):(${gradientAnglePattern}|\\[.+?\\]|[a-z][a-z0-9-]*)(?:\\/(.+))?$`);

export const borders: Rule<Theme>[] = [
  ...BORDER_STATIC_DIRS.map((d) => [`border${d ? `-${d}` : ""}`, borderShorthandDeclaration(d, "1px solid var(--color-border, #D9D9D9)"), { layer: LAYER_PRIMITIVES }] as Rule<Theme>),
  ...borderWidthStaticRules(),
  ...borderStyleStaticRules(),
  // `border-repeat:` (v00.03) — short prefix aligning with bg-repeat/mask-repeat; property stays border-image-repeat.
  ...makeStaticRules("border-repeat", constants.borderImageRepeatValues, { property: "border-image-repeat" }),

  // ── gradient borders (composable engine; → border-image-source + slice:1) ─────
  // Pair with a width: `border` / `border-<n>`. Geometry classes emit the image;
  // `border-from:` / `-via:` / `-to:` set the color stops (each its own component var).
  //   linear: border-linear · border-linear:45 · border-linear-to:right
  //   radial: border-radial:circle · border-radial:closest-side · border-radial-at:center
  //   conic:  border-conic:90 · border-conic-at:center      interpolation: border-linear:oklch
  ...(["linear", "radial", "conic"] as const).map((type) => [`border-${type}`, borderGradientImage(type)] as Rule<Theme>),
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
      const side = radiusSideCornerPropertyMap[suffix as RadiusSideSuffix];
      if (side) return radiusSideDeclarations(suffix as RadiusSideSuffix, v);
      const property = radiusCornerPropertyMap[suffix as RadiusCornerSuffix];
      return property == null ? undefined : { [property]: v };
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
  [
    /^border-linear-to:([^/]+)(?:\/(.+))?$/,
    (([, side, mod]: string[]) => {
      const position = resolveGradientDirective("to", side);
      if (position == null) return;
      const css: Record<string, string> = { "--T-border-gradient-position": position, ...borderGradientImage("linear") };
      if (!addBorderGradientInterpolation(css, mod)) return;
      return css;
    }) as never,
    { autocomplete: ["border-linear-to:(top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  [
    /^border-(radial|conic)-at:([^/]+)(?:\/(.+))?$/,
    (([, type, pos, mod]: string[]) => {
      const at = resolveGradientDirective("at", pos);
      if (at == null) return;
      const css: Record<string, string> = { "--T-border-gradient-at": at, ...borderGradientImage(type) };
      if (!addBorderGradientInterpolation(css, mod)) return;
      return css;
    }) as never,
    { autocomplete: ["border-(radial|conic)-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  [
    borderGradientMatcher,
    (([, type, pos, mod]: string[]) => {
      const css: Record<string, string> = {};
      if (pos != null) {
        const isPos = type === "radial" ? isRadialPosition : isAnglePosition;
        if (!isPos(pos)) {
          const interp = resolveGradientInterpolation(pos);
          if (interp == null) return;
          css["--T-border-gradient-interp"] = interp;
        } else if (type === "radial") {
          if (pos[0] === "[") css["--T-border-gradient-size"] = h.bracket(pos) ?? "";
          else if (gradientRadialShapes.has(pos)) css["--T-border-gradient-shape"] = pos;
          else css["--T-border-gradient-size"] = pos;
        } else {
          const angle = resolveGradientAngle(pos, type === "conic");
          if (angle == null) return;
          css["--T-border-gradient-position"] = angle;
        }
      }
      if (!addBorderGradientInterpolation(css, mod)) return;
      Object.assign(css, borderGradientImage(type));
      return css;
    }) as never,
    { autocomplete: ["border-(linear|radial|conic)", "border-(linear|radial|conic):<num>", "border-radial:(circle|ellipse|closest-side|farthest-corner)"] },
  ],
  [/^border-(from|via|to):(.+)$/, borderGradientColor as never, { autocomplete: ["border-(from|via|to):$colors"] }],
  [/^border-(from|via|to)-position:(.+)$/, (([, pos, v]: string[]) => ({ [`--T-border-gradient-${pos}-position`]: h.bracket.cssvar.percent(v) })) as never, { autocomplete: ["border-(from|via|to)-position:<percent>"] }],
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
