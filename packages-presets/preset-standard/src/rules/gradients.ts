import { type CSSObject, type CSSValueInput, LAYER_PRIMITIVES, type Rule, type RuleContext, symbols } from "@teacss/core";
import { angleRE, defineProperty, h, lengthRE, percentRE } from "@teacss/rule-helpers";
import { resolveGradientAngleValue, resolveGradientAtComponent, resolveGradientFromComponent, resolveGradientInComponent, resolveGradientShapeComponent, resolveGradientSideComponent, resolveStopColor } from "../helpers";
import type { Theme } from "../types";

const GRADIENT_TYPES = ["linear", "radial", "conic", "repeating-linear", "repeating-radial", "repeating-conic"] as const;
const MASK_GRADIENT_TYPES = ["linear", "radial", "conic"] as const;
const SURFACES = ["bg", "border", "mask"] as const;
const STOP_INDEXES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const STOP_INDEX_AUTOCOMPLETE = "(1|2|3|4|5|6|7|8|9)";

type GradientType = (typeof GRADIENT_TYPES)[number];
type GradientKind = "linear" | "radial" | "conic";
type GradientSurface = (typeof SURFACES)[number];
type StopPositionKind = "position" | "angle";

const allGradientProps: CSSValueInput[] = makeGradientProperties();

function makeGradientProperties(): CSSValueInput[] {
  const names = new Set<string>();
  const add = (name: string) => names.add(name);
  const addScoped = (scope: GradientSurface, name: string) => add(`--T-g-${scope}-${name}`);

  for (const name of ["linear", "conic", "at", "pivot", "shape", "in"]) add(`--T-g-${name}`);
  for (const scope of SURFACES) {
    for (const name of ["linear", "conic", "at", "pivot", "shape", "in"]) addScoped(scope, name);
  }

  for (const index of STOP_INDEXES) {
    for (const name of [`${index}-color`, `${index}-at-position`, `${index}-at-angle`]) add(`--T-g-${name}`);
    for (const kind of ["position", "angle"]) add(`--T-g-${index}-${kind}`);
    for (const scope of SURFACES) {
      for (const name of [`${index}-color`, `${index}-at-position`, `${index}-at-angle`]) addScoped(scope, name);
      for (const kind of ["position", "angle"]) addScoped(scope, `${index}-${kind}`);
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
  if (index === 1) return "0%";
  return index === 9 ? "100%" : `${index * 10}%`;
}

function stopColor(scope: GradientSurface, index: number): string {
  return scopedVar(scope, `${index}-color`, `${index}-color`, "transparent");
}

function stopAt(scope: GradientSurface, index: number, kind: StopPositionKind): string {
  return scopedVar(scope, `${index}-at-${kind}`, `${index}-at-${kind}`, stopDefaultPosition(index));
}

function stop(scope: GradientSurface, index: number, kind: StopPositionKind): string {
  return `${stopColor(scope, index)} ${stopAt(scope, index, kind)}`;
}

function stopFragment(scope: GradientSurface, index: number, kind: StopPositionKind): string {
  const fallback = index === 1 || index === 9 ? `, ${stop(scope, index, kind)}` : "";
  return scopedVar(scope, `${index}-${kind}`, `${index}-${kind}`, fallback);
}

function stopFragments(scope: GradientSurface, kind: StopPositionKind): string {
  return STOP_INDEXES.map((index) => stopFragment(scope, index, kind)).join("");
}

function gradientHead(scope: GradientSurface, type: GradientType): string {
  const kind = kindOf(type);
  const interpolation = scopedVar(scope, "in", "in", "in oklab");
  if (kind === "linear") return `${scopedVar(scope, "linear", "linear")} ${interpolation}`;
  if (kind === "radial") return `${scopedVar(scope, "shape", "shape")} ${scopedVar(scope, "at", "at")} ${interpolation}`;
  return `${scopedVar(scope, "conic", "conic")} ${scopedVar(scope, "pivot", "pivot")} ${interpolation}`;
}

function gradientValue(scope: GradientSurface, type: GradientType): string {
  const stopKind: StopPositionKind = kindOf(type) === "conic" ? "angle" : "position";
  return `${type}-gradient(${gradientHead(scope, type)}${stopFragments(scope, stopKind)})`;
}

function primitiveDeclaration(property: string, value: string): CSSValueInput {
  return {
    [symbols.layer]: LAYER_PRIMITIVES,
    [property]: value,
  } as CSSValueInput;
}

function surfaceGradient(surface: GradientSurface, type: GradientType): (CSSValueInput | string)[] {
  const css: CSSObject = surface === "bg" ? { "background-image": gradientValue(surface, type) } : surface === "border" ? { "border-image-source": gradientValue(surface, type) } : { "mask-image": gradientValue(surface, type) };

  const out: (CSSValueInput | string)[] = [css];
  if (surface === "border") out.push(primitiveDeclaration("border-image-slice", "1"));
  out.push(...allGradientProps);
  return out;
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

function resolveStopPosition(kind: StopPositionKind, value: string): string | undefined {
  const raw = h.bracket.cssvar(value) ?? value;
  if (raw.startsWith("var(") || percentRE.test(raw)) return raw;
  if (kind === "angle") return angleRE.test(raw) ? raw : undefined;
  return lengthRE.test(raw) ? raw : undefined;
}

function authoredStopFragment(scope: string | undefined, index: number, kind: StopPositionKind): string {
  const color = scope == null ? `var(${globalName(`${index}-color`)},transparent)` : `var(${scopedName(scope as GradientSurface, `${index}-color`)},var(${globalName(`${index}-color`)},transparent))`;
  const at = scope == null ? `var(${globalName(`${index}-at-${kind}`)},${stopDefaultPosition(index)})` : `var(${scopedName(scope as GradientSurface, `${index}-at-${kind}`)},var(${globalName(`${index}-at-${kind}`)},${stopDefaultPosition(index)}))`;
  return `, ${color} ${at}`;
}

function activateStop(css: CSSObject, scope: string | undefined, index: number, kinds: StopPositionKind[]): void {
  if (!STOP_INDEXES.includes(index as (typeof STOP_INDEXES)[number])) return;
  for (const kind of kinds) {
    const property = scopedProperty(scope, `${index}-${kind}`);
    if (property != null) css[property] = authoredStopFragment(scope, index, kind);
  }
}

function deactivateStop(scope: string | undefined, index: number): (CSSValueInput | string)[] | undefined {
  if (!STOP_INDEXES.includes(index as (typeof STOP_INDEXES)[number])) return;
  const position = scopedProperty(scope, `${index}-position`);
  const angle = scopedProperty(scope, `${index}-angle`);
  if (position == null || angle == null) return;
  return [{ [position]: " ", [angle]: " " }, ...allGradientProps];
}

function stopRule([, rawScope, rawIndex, field, value]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  const index = Number(rawIndex);
  const scope = rawScope || undefined;
  if (field == null) return value === "none" ? deactivateStop(scope, index) : undefined;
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
  const setPosition = (kind: StopPositionKind, rawPosition: string): boolean => {
    const position = resolveStopPosition(kind, rawPosition);
    if (position == null) return false;
    const property = scopedProperty(scope, `${index}-at-${kind}`);
    if (property == null) return false;
    css[property] = position;
    return true;
  };

  let activationKinds: StopPositionKind[] = ["position", "angle"];

  if (field === "color") {
    if (!setColor(value)) return;
  } else {
    const kind = field as StopPositionKind;
    if (!setPosition(kind, value)) return;
    activationKinds = [kind];
  }

  activateStop(css, scope, index, activationKinds);
  return [css, ...allGradientProps];
}

export const gradients: Rule<Theme>[] = [
  ...GRADIENT_TYPES.map((type) => [`bg-g:${type}`, surfaceGradient("bg", type)] as Rule<Theme>),
  ...GRADIENT_TYPES.map((type) => [`border-g:${type}`, surfaceGradient("border", type)] as Rule<Theme>),
  ...MASK_GRADIENT_TYPES.map((type) => [`mask-g:${type}`, surfaceGradient("mask", type)] as Rule<Theme>),

  [
    /^(?:(bg|border|mask)-)?g-to:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveGradientSideComponent(value);
      return resolved == null ? undefined : componentRule(scope, "linear", resolved);
    }) as never,
    {
      autocomplete: [
        "g-to:(top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "g-to:$to",
        "bg-g-to:(top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "bg-g-to:$to",
        "border-g-to:(top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "border-g-to:$to",
        "mask-g-to:(top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "mask-g-to:$to",
      ],
    },
  ],
  [
    /^(?:(bg|border|mask)-)?g-angle:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveGradientAngleValue(value);
      return resolved == null ? undefined : componentRule(scope, "linear", resolved);
    }) as never,
    { autocomplete: ["g-angle:<angle>", "g-angle:$angle", "bg-g-angle:<angle>", "bg-g-angle:$angle", "border-g-angle:<angle>", "border-g-angle:$angle", "mask-g-angle:<angle>", "mask-g-angle:$angle"] },
  ],
  [
    /^(?:(bg|border|mask)-)?g-from:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveGradientFromComponent(value);
      return resolved == null ? undefined : componentRule(scope, "conic", resolved);
    }) as never,
    { autocomplete: ["g-from:<angle>", "g-from:$from", "bg-g-from:<angle>", "bg-g-from:$from", "border-g-from:<angle>", "border-g-from:$from", "mask-g-from:<angle>", "mask-g-from:$from"] },
  ],
  [
    /^(?:(bg|border|mask)-)?g-at:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveGradientAtComponent(value);
      return resolved == null ? undefined : componentRule(scope, "at", resolved);
    }) as never,
    {
      autocomplete: [
        "g-at:(center|top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "g-at:[]",
        "g-at:$at",
        "bg-g-at:(center|top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "bg-g-at:[]",
        "bg-g-at:$at",
        "border-g-at:(center|top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "border-g-at:[]",
        "border-g-at:$at",
        "mask-g-at:(center|top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "mask-g-at:[]",
        "mask-g-at:$at",
      ],
    },
  ],
  [
    /^(?:(bg|border|mask)-)?g-pivot:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveGradientAtComponent(value);
      return resolved == null ? undefined : componentRule(scope, "pivot", resolved);
    }) as never,
    {
      autocomplete: [
        "g-pivot:(center|top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "g-pivot:[]",
        "g-pivot:$pivot",
        "bg-g-pivot:(center|top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "bg-g-pivot:[]",
        "bg-g-pivot:$pivot",
        "border-g-pivot:(center|top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "border-g-pivot:[]",
        "border-g-pivot:$pivot",
        "mask-g-pivot:(center|top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)",
        "mask-g-pivot:[]",
        "mask-g-pivot:$pivot",
      ],
    },
  ],
  [
    /^(?:(bg|border|mask)-)?g-shape:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveGradientShapeComponent(value);
      return resolved == null ? undefined : componentRule(scope, "shape", resolved);
    }) as never,
    {
      autocomplete: [
        "g-shape:(circle|ellipse|closest-side|closest-corner|farthest-side|farthest-corner)",
        "g-shape:[]",
        "g-shape:$shape",
        "bg-g-shape:(circle|ellipse|closest-side|closest-corner|farthest-side|farthest-corner)",
        "bg-g-shape:[]",
        "bg-g-shape:$shape",
        "border-g-shape:(circle|ellipse|closest-side|closest-corner|farthest-side|farthest-corner)",
        "border-g-shape:[]",
        "border-g-shape:$shape",
        "mask-g-shape:(circle|ellipse|closest-side|closest-corner|farthest-side|farthest-corner)",
        "mask-g-shape:[]",
        "mask-g-shape:$shape",
      ],
    },
  ],
  [
    /^(?:(bg|border|mask)-)?g-in:(.+)$/,
    (([, scope, value]: string[]) => {
      const resolved = resolveGradientInComponent(value);
      return resolved == null ? undefined : componentRule(scope, "in", resolved);
    }) as never,
    {
      autocomplete: [
        "g-in:(oklab|oklch|srgb|hsl)",
        "g-in:(oklch-longer|hsl-shorter)",
        "g-in:$in",
        "bg-g-in:(oklab|oklch|srgb|hsl)",
        "bg-g-in:(oklch-longer|hsl-shorter)",
        "bg-g-in:$in",
        "border-g-in:(oklab|oklch|srgb|hsl)",
        "border-g-in:(oklch-longer|hsl-shorter)",
        "border-g-in:$in",
        "mask-g-in:(oklab|oklch|srgb|hsl)",
        "mask-g-in:(oklch-longer|hsl-shorter)",
        "mask-g-in:$in",
      ],
    },
  ],
  [
    /^(?:(bg|border|mask)-)?g-([1-9])(?:-(color|position|angle))?:(.+)$/,
    stopRule as never,
    {
      autocomplete: [
        `g-${STOP_INDEX_AUTOCOMPLETE}-color:$colors`,
        `g-${STOP_INDEX_AUTOCOMPLETE}-position:(0%|50%|100%|24px)`,
        `g-${STOP_INDEX_AUTOCOMPLETE}-position:[]`,
        `g-${STOP_INDEX_AUTOCOMPLETE}-angle:(0%|50%|100%|0deg|180deg|360deg)`,
        `g-${STOP_INDEX_AUTOCOMPLETE}-angle:[]`,
        `g-${STOP_INDEX_AUTOCOMPLETE}:none`,
        `bg-g-${STOP_INDEX_AUTOCOMPLETE}-color:$colors`,
        `bg-g-${STOP_INDEX_AUTOCOMPLETE}-position:(0%|50%|100%|24px)`,
        `bg-g-${STOP_INDEX_AUTOCOMPLETE}-position:[]`,
        `bg-g-${STOP_INDEX_AUTOCOMPLETE}-angle:(0%|50%|100%|0deg|180deg|360deg)`,
        `bg-g-${STOP_INDEX_AUTOCOMPLETE}-angle:[]`,
        `bg-g-${STOP_INDEX_AUTOCOMPLETE}:none`,
        `border-g-${STOP_INDEX_AUTOCOMPLETE}-color:$colors`,
        `border-g-${STOP_INDEX_AUTOCOMPLETE}-position:(0%|50%|100%|24px)`,
        `border-g-${STOP_INDEX_AUTOCOMPLETE}-position:[]`,
        `border-g-${STOP_INDEX_AUTOCOMPLETE}-angle:(0%|50%|100%|0deg|180deg|360deg)`,
        `border-g-${STOP_INDEX_AUTOCOMPLETE}-angle:[]`,
        `border-g-${STOP_INDEX_AUTOCOMPLETE}:none`,
        `mask-g-${STOP_INDEX_AUTOCOMPLETE}-color:$colors`,
        `mask-g-${STOP_INDEX_AUTOCOMPLETE}-position:(0%|50%|100%|24px)`,
        `mask-g-${STOP_INDEX_AUTOCOMPLETE}-position:[]`,
        `mask-g-${STOP_INDEX_AUTOCOMPLETE}-angle:(0%|50%|100%|0deg|180deg|360deg)`,
        `mask-g-${STOP_INDEX_AUTOCOMPLETE}-angle:[]`,
        `mask-g-${STOP_INDEX_AUTOCOMPLETE}:none`,
      ],
    },
  ],
];
