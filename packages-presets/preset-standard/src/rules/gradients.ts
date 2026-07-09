import { type CSSObject, type CSSValueInput, LAYER_PRIMITIVES, type Rule, type RuleContext, symbols } from "@teacss/core";
import { defineProperty, gradientRadialShapeSizes, gradientRadialShapes, h, resolveGradientDirective, resolveStopColor } from "../helpers";
import type { Theme } from "../types";

const GRADIENT_TYPES = ["linear", "radial", "conic", "repeating-linear", "repeating-radial", "repeating-conic"] as const;
const SURFACES = ["bg", "border", "mask-border"] as const;
const MIDDLE_STOP_INDEXES = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const STOP_INDEXES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

type GradientType = (typeof GRADIENT_TYPES)[number];
type GradientKind = "linear" | "radial" | "conic";
type GradientSurface = (typeof SURFACES)[number];
type StopPositionKind = "lp" | "ap";

const TO_VALUES = new Set(["top", "right", "bottom", "left", "top-left", "top-right", "bottom-left", "bottom-right"]);
const AT_VALUES = new Set(["center", "top", "right", "bottom", "left", "top-left", "top-right", "bottom-left", "bottom-right"]);
const RECTANGULAR_COLOR_SPACES = new Set(["srgb", "srgb-linear", "display-p3", "display-p3-linear", "a98-rgb", "prophoto-rgb", "rec2020", "lab", "oklab", "xyz", "xyz-d50", "xyz-d65"]);
const POLAR_COLOR_SPACES = new Set(["hsl", "hwb", "lch", "oklch"]);
const HUE_METHODS = new Set(["shorter", "longer", "increasing", "decreasing"]);
const EXPLICIT_ANGLE_RE = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:deg|grad|rad|turn)$/;
const PERCENT_RE = /^-?(?:\d+(?:\.\d+)?|\.\d+)%$/;
const LENGTH_RE = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|ch|ex|lh|rlh|vw|vh|vmin|vmax|svw|svh|lvw|lvh|dvw|dvh|cm|mm|in|pt|pc|q)$/;

const allGradientProps: CSSValueInput[] = makeGradientProperties();

function makeGradientProperties(): CSSValueInput[] {
  const names = new Set<string>();
  const add = (name: string) => names.add(name);
  const addScoped = (scope: GradientSurface, name: string) => add(`--T-g-${scope}-${name}`);

  for (const name of ["linear", "conic", "at", "shape", "space"]) add(`--T-g-${name}`);
  for (const scope of SURFACES) {
    for (const name of ["linear", "conic", "at", "shape", "space"]) addScoped(scope, name);
  }

  for (const index of STOP_INDEXES) {
    for (const name of [`${index}-color`, `${index}-at-lp`, `${index}-at-ap`]) add(`--T-g-${name}`);
    for (const kind of ["lp", "ap"]) add(`--T-g-${index}-${kind}`);
    for (const scope of SURFACES) {
      for (const name of [`${index}-color`, `${index}-at-lp`, `${index}-at-ap`]) addScoped(scope, name);
      for (const kind of ["lp", "ap"]) addScoped(scope, `${index}-${kind}`);
    }
  }

  return [...names].map((name) => defineProperty(name));
}

function kindOf(type: GradientType): GradientKind {
  if (type.endsWith("linear")) return "linear";
  if (type.endsWith("radial")) return "radial";
  return "conic";
}

function scopedName(scope: GradientSurface, name: string): string {
  return `--T-g-${scope}-${name}`;
}

function globalName(name: string): string {
  return `--T-g-${name}`;
}

function scopedVar(scope: GradientSurface, name: string, global: string, fallback = ""): string {
  return `var(${scopedName(scope, name)},var(${globalName(global)},${fallback}))`;
}

function stopDefaultPosition(index: number): string {
  return index === 9 ? "100%" : `${index * 10}%`;
}

function stopColor(scope: GradientSurface, index: number): string {
  const fallback = scope === "mask-border" ? "var(--color-border, #D9D9D9)" : "transparent";
  return scopedVar(scope, `${index}-color`, `${index}-color`, fallback);
}

function stopAt(scope: GradientSurface, index: number, kind: StopPositionKind): string {
  return scopedVar(scope, `${index}-at-${kind}`, `${index}-at-${kind}`, stopDefaultPosition(index));
}

function stop(scope: GradientSurface, index: number, kind: StopPositionKind): string {
  return `${stopColor(scope, index)} ${stopAt(scope, index, kind)}`;
}

function middleStops(scope: GradientSurface, kind: StopPositionKind): string {
  return MIDDLE_STOP_INDEXES.map((index) => scopedVar(scope, `${index}-${kind}`, `${index}-${kind}`)).join("");
}

function gradientHead(scope: GradientSurface, type: GradientType): string {
  const kind = kindOf(type);
  const space = scopedVar(scope, "space", "space", "in oklab");
  if (kind === "linear") return `${scopedVar(scope, "linear", "linear")} ${space}`;
  if (kind === "radial") return `${scopedVar(scope, "shape", "shape")} ${scopedVar(scope, "at", "at")} ${space}`;
  return `${scopedVar(scope, "conic", "conic")} ${scopedVar(scope, "at", "at")} ${space}`;
}

function gradientValue(scope: GradientSurface, type: GradientType): string {
  const stopKind: StopPositionKind = kindOf(type) === "conic" ? "ap" : "lp";
  return `${type}-gradient(${gradientHead(scope, type)}, ${stop(scope, 0, stopKind)}${middleStops(scope, stopKind)}, ${stop(scope, 9, stopKind)})`;
}

function primitiveDeclaration(property: string, value: string): CSSValueInput {
  return {
    [symbols.layer]: LAYER_PRIMITIVES,
    [property]: value,
  } as CSSValueInput;
}

function surfaceGradient(surface: GradientSurface, type: GradientType): (CSSValueInput | string)[] {
  const css: CSSObject = surface === "bg" ? { "background-image": gradientValue(surface, type) } : surface === "border" ? { "border-image-source": gradientValue(surface, type) } : { "mask-border-source": gradientValue(surface, type) };

  const out: (CSSValueInput | string)[] = [css];
  if (surface === "border") out.push(primitiveDeclaration("border-image-slice", "1"));
  if (surface === "mask-border") out.push(primitiveDeclaration("mask-border-slice", "1"));
  out.push(...allGradientProps);
  return out;
}

function resolveTo(value: string): string | undefined {
  if (!TO_VALUES.has(value)) return;
  return resolveGradientDirective("to", value);
}

function resolveAt(value: string): string | undefined {
  if (value[0] === "[" || value[0] === "$") return resolveGradientDirective("at", value);
  if (!AT_VALUES.has(value)) return;
  return resolveGradientDirective("at", value);
}

function resolveAngle(value: string, prefix = ""): string | undefined {
  if (!EXPLICIT_ANGLE_RE.test(value)) return;
  return `${prefix}${value}`;
}

function resolveShape(value: string): string | undefined {
  if (value[0] === "[") return h.bracket(value);
  if (value[0] === "$") return h.cssvar(value);
  if (gradientRadialShapes.has(value) || gradientRadialShapeSizes.has(value)) return value;
  if (LENGTH_RE.test(value)) return value;
}

function resolveSpace(value: string): string | undefined {
  if (RECTANGULAR_COLOR_SPACES.has(value) || POLAR_COLOR_SPACES.has(value)) return `in ${value}`;
  const hue = value.match(/^(.+)-(shorter|longer|increasing|decreasing)$/);
  if (hue && POLAR_COLOR_SPACES.has(hue[1]) && HUE_METHODS.has(hue[2])) return `in ${hue[1]} ${hue[2]} hue`;
}

function scopedProperty(scope: string | undefined, name: string): string | undefined {
  if (scope != null && !SURFACES.includes(scope as GradientSurface)) return;
  return scope == null ? globalName(name) : scopedName(scope as GradientSurface, name);
}

function componentRule(scope: string | undefined, name: string, value: string): (CSSValueInput | string)[] | undefined {
  const property = scopedProperty(scope, name);
  if (property == null) return;
  return [{ [property]: value }, ...allGradientProps];
}

function splitStop(value: string): [string, string] | undefined {
  let depth = 0;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    else if (ch === "_" && depth === 0) return [value.slice(0, i), value.slice(i + 1)];
  }
}

function resolveStopPosition(value: string): Partial<Record<StopPositionKind, string>> | undefined {
  const raw = h.bracket.cssvar(value) ?? value;
  if (PERCENT_RE.test(raw)) return { lp: raw, ap: raw };
  if (EXPLICIT_ANGLE_RE.test(raw)) return { ap: raw };
  if (LENGTH_RE.test(raw)) return { lp: raw };
  if (raw.startsWith("var(")) return { lp: raw, ap: raw };
}

function middleStopFragment(scope: string | undefined, index: number, kind: StopPositionKind): string {
  const color = scope == null ? `var(${globalName(`${index}-color`)},transparent)` : `var(${scopedName(scope as GradientSurface, `${index}-color`)},var(${globalName(`${index}-color`)},transparent))`;
  const at = scope == null ? `var(${globalName(`${index}-at-${kind}`)},${stopDefaultPosition(index)})` : `var(${scopedName(scope as GradientSurface, `${index}-at-${kind}`)},var(${globalName(`${index}-at-${kind}`)},${stopDefaultPosition(index)}))`;
  return `, ${color} ${at}`;
}

function activateStop(css: CSSObject, scope: string | undefined, index: number, kinds: StopPositionKind[]): void {
  if (!MIDDLE_STOP_INDEXES.includes(index as (typeof MIDDLE_STOP_INDEXES)[number])) return;
  for (const kind of kinds) {
    const property = scopedProperty(scope, `${index}-${kind}`);
    if (property != null) css[property] = middleStopFragment(scope, index, kind);
  }
}

function deactivateStop(scope: string | undefined, index: number): (CSSValueInput | string)[] | undefined {
  if (!MIDDLE_STOP_INDEXES.includes(index as (typeof MIDDLE_STOP_INDEXES)[number])) return;
  const lp = scopedProperty(scope, `${index}-lp`);
  const ap = scopedProperty(scope, `${index}-ap`);
  if (lp == null || ap == null) return;
  return [{ [lp]: " ", [ap]: " " }, ...allGradientProps];
}

function stopRule([, rawIndex, field, rawScope, value]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  const index = Number(rawIndex);
  const scope = rawScope || undefined;
  if (value === "none" && field == null) return deactivateStop(scope, index);
  if (value === "none") return;

  const css: CSSObject = {};
  const setColor = (rawColor: string): boolean => {
    const color = resolveStopColor(rawColor, theme);
    if (color == null) return false;
    const property = scopedProperty(scope, `${index}-color`);
    if (property == null) return false;
    css[property] = color;
    return true;
  };
  const setPosition = (rawPosition: string): StopPositionKind[] | undefined => {
    const position = resolveStopPosition(rawPosition);
    if (position == null) return;
    const kinds: StopPositionKind[] = [];
    for (const kind of ["lp", "ap"] as const) {
      const pos = position[kind];
      if (pos == null) continue;
      const property = scopedProperty(scope, `${index}-at-${kind}`);
      if (property == null) return;
      css[property] = pos;
      kinds.push(kind);
    }
    return kinds.length ? kinds : undefined;
  };

  let activationKinds: StopPositionKind[] = ["lp", "ap"];

  if (field === "color") {
    if (!setColor(value)) return;
  } else if (field === "at") {
    const kinds = setPosition(value);
    if (kinds == null) return;
    activationKinds = kinds;
  } else {
    const stop = splitStop(value);
    if (stop == null) return;
    const [rawColor, rawPosition] = stop;
    if (!setColor(rawColor)) return;
    const kinds = setPosition(rawPosition);
    if (kinds == null) return;
    activationKinds = kinds;
  }

  activateStop(css, scope, index, activationKinds);
  return [css, ...allGradientProps];
}

export const gradients: Rule<Theme>[] = [
  ...GRADIENT_TYPES.map((type) => [`bg-gradient:${type}`, surfaceGradient("bg", type)] as Rule<Theme>),
  ...GRADIENT_TYPES.map((type) => [`border-gradient:${type}`, surfaceGradient("border", type)] as Rule<Theme>),
  ...GRADIENT_TYPES.map((type) => [`mask-border-gradient:${type}`, surfaceGradient("mask-border", type)] as Rule<Theme>),

  [
    /^g-to(?:\/(bg|border|mask-border))?:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveTo(value);
      return resolved == null ? undefined : componentRule(scope, "linear", resolved);
    }) as never,
    { autocomplete: ["g-to:(top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  [
    /^g-angle(?:\/(bg|border|mask-border))?:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveAngle(value);
      return resolved == null ? undefined : componentRule(scope, "linear", resolved);
    }) as never,
    { autocomplete: "g-angle:<angle>" },
  ],
  [
    /^g-from(?:\/(bg|border|mask-border))?:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveAngle(value, "from ");
      return resolved == null ? undefined : componentRule(scope, "conic", resolved);
    }) as never,
    { autocomplete: "g-from:<angle>" },
  ],
  [
    /^g-at(?:\/(bg|border|mask-border))?:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveAt(value);
      return resolved == null ? undefined : componentRule(scope, "at", resolved);
    }) as never,
    { autocomplete: ["g-at:(center|top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)", "g-at:[]"] },
  ],
  [
    /^g-shape(?:\/(bg|border|mask-border))?:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveShape(value);
      return resolved == null ? undefined : componentRule(scope, "shape", resolved);
    }) as never,
    { autocomplete: ["g-shape:(circle|ellipse|closest-side|closest-corner|farthest-side|farthest-corner)", "g-shape:[]"] },
  ],
  [
    /^g-space(?:\/(bg|border|mask-border))?:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveSpace(value);
      return resolved == null ? undefined : componentRule(scope, "space", resolved);
    }) as never,
    { autocomplete: ["g-space:(oklab|oklch|srgb|hsl)", "g-space:(oklch-longer|hsl-shorter)"] },
  ],
  [/^g-([0-9])(?:-(color|at))?(?:\/(bg|border|mask-border))?:(.+)$/, stopRule as never, { autocomplete: ["g-<index>:<color>_<position>", "g-<index>-color:$colors", "g-<index>-at:<length-percentage>"] }],
];
