import { type CSSObject, type CSSValueInput, type DynamicMatcher, LAYER_PRIMITIVES, type Rule, type RuleContext, symbols } from "@teacss/core";
import { angleRE, defineProperty, h, lengthRE, percentRE } from "@teacss/rule-helpers";
import { resolveGradientAngleValue, resolveGradientAtComponent, resolveGradientFromComponent, resolveGradientInComponent, resolveGradientShapeComponent, resolveGradientSideComponent, resolveStopColor } from "../helpers";
import { type MaskStopField, resolveMaskExplicitStopSyntax, resolveMaskInferredStopSyntax } from "../helpers/mask";
import type { Theme } from "../types";

const GRADIENT_TYPES = ["linear", "radial", "conic", "repeating-linear", "repeating-radial", "repeating-conic"] as const;
const MASK_GRADIENT_TYPES = ["linear", "radial", "conic"] as const;
const SURFACES = ["bg", "border", "mask"] as const;
const STOP_INDEXES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const STOP_INDEX_AUTOCOMPLETE = "(1|2|3|4|5|6|7|8|9)";
const MASK_NEUTRAL_LAYER = "linear-gradient(#fff, #fff)";
const MASK_EDGE_STOP_INDEXES = ["1", "9"] as const;
const MASK_EDGES = ["x", "y", "t", "b", "l", "r"] as const;
const PHYSICAL_EDGES = ["t", "r", "b", "l"] as const;
const MASK_EDGE_DIRECTIONS = {
  x: ["l", "r"],
  y: ["t", "b"],
  t: ["t"],
  b: ["b"],
  l: ["l"],
  r: ["r"],
} as const;
const MASK_EDGE_CSS_DIRECTIONS: Record<PhysicalEdge, string> = { t: "top", r: "right", b: "bottom", l: "left" };

type GradientType = (typeof GRADIENT_TYPES)[number];
type GradientKind = "linear" | "radial" | "conic";
type GradientSurface = (typeof SURFACES)[number];
type MaskGradientType = (typeof MASK_GRADIENT_TYPES)[number];
type StopPositionKind = "position" | "angle";
type MaskEdgeStopIndex = (typeof MASK_EDGE_STOP_INDEXES)[number];
type MaskEdge = (typeof MASK_EDGES)[number];
type PhysicalEdge = (typeof PHYSICAL_EDGES)[number];
type ResolvedMaskStop = readonly [field: "color" | "position", value: string];

interface MaskEdgeDefinition {
  directions: readonly PhysicalEdge[];
  properties: CSSValueInput[];
}

const allGradientProps: CSSValueInput[] = makeGradientProperties();
const MASK_EDGE_BASE_IMAGE: CSSObject = {
  "mask-image": "var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t)",
  "mask-composite": "intersect",
};
const MASK_EDGE_STOP_INITIAL_POSITIONS: Record<MaskEdgeStopIndex, string> = { "1": "0%", "9": "100%" };

function createMaskEdgeStopProperties(prefix: string): CSSValueInput[] {
  return MASK_EDGE_STOP_INDEXES.flatMap((index) => {
    const position = defineProperty(`${prefix}-${index}-position`, { syntax: "<length-percentage>", initialValue: MASK_EDGE_STOP_INITIAL_POSITIONS[index] });
    const color = defineProperty(`${prefix}-${index}-color`, { syntax: "<color>", initialValue: index === "1" ? "black" : "transparent" });
    return [position, color];
  });
}

const MASK_EDGE_LAYER_PROPERTIES = PHYSICAL_EDGES.map((direction) => defineProperty(`--T-mask-${direction}`, { initialValue: MASK_NEUTRAL_LAYER }));
const MASK_EDGE_STOP_PROPERTIES = Object.fromEntries(PHYSICAL_EDGES.map((direction) => [direction, createMaskEdgeStopProperties(`--T-mask-${direction}`)])) as Record<PhysicalEdge, CSSValueInput[]>;
const MASK_EDGE_DEFINITIONS = Object.fromEntries(
  MASK_EDGES.map((edge) => {
    const directions = MASK_EDGE_DIRECTIONS[edge];
    return [edge, { directions, properties: [...directions.flatMap((direction) => MASK_EDGE_STOP_PROPERTIES[direction]), ...MASK_EDGE_LAYER_PROPERTIES] }];
  }),
) as unknown as Record<MaskEdge, MaskEdgeDefinition>;
const MASK_EDGE_IMAGE = Object.fromEntries(PHYSICAL_EDGES.map((direction) => [direction, `linear-gradient(to ${MASK_EDGE_CSS_DIRECTIONS[direction]}, var(--T-mask-${direction}-1-color) var(--T-mask-${direction}-1-position), var(--T-mask-${direction}-9-color) var(--T-mask-${direction}-9-position))`])) as Record<
  PhysicalEdge,
  string
>;

function resolveInferredMaskEdgeStop(value: string, theme: Theme): ResolvedMaskStop | undefined {
  const syntax = resolveMaskInferredStopSyntax(value);
  if (syntax == null) return;
  const [field, resolvedValue] = syntax;
  if (field === "color") {
    const color = resolveStopColor(value, theme);
    return color == null ? undefined : ["color", color];
  }
  return resolvedValue == null ? undefined : ["position", resolvedValue];
}

function resolveExplicitMaskEdgeStop(field: MaskStopField, value: string, theme: Theme): ResolvedMaskStop | undefined {
  const syntax = resolveMaskExplicitStopSyntax(field, value);
  if (syntax == null) return;
  const [resolvedField, resolvedValue] = syntax;
  if (resolvedField === "color") {
    const color = resolveStopColor(value, theme);
    return color == null ? undefined : ["color", color];
  }
  return resolvedValue == null ? undefined : ["position", resolvedValue];
}

function maskEdgeStop(edge: MaskEdge, index: MaskEdgeStopIndex, value: string, theme: Theme, field?: MaskStopField): (CSSValueInput | string)[] | undefined {
  const resolved = field == null ? resolveInferredMaskEdgeStop(value, theme) : resolveExplicitMaskEdgeStop(field, value, theme);
  if (resolved == null) return;
  const [resolvedField, resolvedValue] = resolved;
  const definition = MASK_EDGE_DEFINITIONS[edge];
  const css: CSSObject = { ...MASK_EDGE_BASE_IMAGE };
  for (const direction of definition.directions) {
    css[`--T-mask-${direction}`] = MASK_EDGE_IMAGE[direction];
    css[`--T-mask-${direction}-${index}-${resolvedField}`] = resolvedValue;
  }
  return [css, ...definition.properties];
}

const indexedEdgeStop: DynamicMatcher<Theme> = ([, edge, index, field, value], { theme }) => maskEdgeStop(edge as MaskEdge, index as MaskEdgeStopIndex, value, theme, field as MaskStopField);
const legacyEdgeStop: DynamicMatcher<Theme> = ([, edge, endpoint, value], { theme }) => maskEdgeStop(edge as MaskEdge, endpoint === "from" ? "1" : "9", value, theme);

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

  for (const family of MASK_GRADIENT_TYPES) {
    const components = family === "linear" ? ["linear", "in"] : family === "radial" ? ["shape", "at", "in"] : ["conic", "pivot", "in"];
    for (const component of components) add(`--T-g-mask-${family}-${component}`);

    const kind = family === "conic" ? "angle" : "position";
    for (const index of STOP_INDEXES) {
      for (const name of [`${index}-color`, `${index}-at-${kind}`, `${index}-${kind}`]) add(`--T-g-mask-${family}-${name}`);
    }
  }

  return [...names].map((name) => defineProperty(name)).concat(MASK_GRADIENT_TYPES.map((family) => defineProperty(`--T-g-mask-${family}`, { initialValue: MASK_NEUTRAL_LAYER })));
}

function kindOf(type: GradientType): GradientKind {
  if (type.endsWith("linear")) return "linear";
  if (type.endsWith("radial")) return "radial";
  return "conic";
}

function scopedName(scope: GradientSurface, name: string): string {
  if (scope === "mask" && name === "linear") return "--T-g-mask-linear-direction";
  if (scope === "mask" && name === "conic") return "--T-g-mask-conic-start";
  return `--T-g-${scope}-${name}`;
}

function globalName(name: string): string {
  return `--T-g-${name}`;
}

function maskFamilyName(family: MaskGradientType, name: string): string {
  return `--T-g-mask-${family}-${name}`;
}

function scopedVar(scope: GradientSurface, name: string, global: string, fallback = ""): string {
  return `var(${scopedName(scope, name)},var(${globalName(global)},${fallback}))`;
}

function maskFamilyVar(family: MaskGradientType, name: string, surface: string, global: string, fallback = ""): string {
  return `var(${maskFamilyName(family, name)},var(${scopedName("mask", surface)},var(${globalName(global)},${fallback})))`;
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

function maskFamilyHead(family: MaskGradientType): string {
  const interpolation = maskFamilyVar(family, "in", "in", "in", "in oklab");
  if (family === "linear") return `${maskFamilyVar(family, "linear", "linear", "linear")} ${interpolation}`;
  if (family === "radial") return `${maskFamilyVar(family, "shape", "shape", "shape")} ${maskFamilyVar(family, "at", "at", "at")} ${interpolation}`;
  return `${maskFamilyVar(family, "conic", "conic", "conic")} ${maskFamilyVar(family, "pivot", "pivot", "pivot")} ${interpolation}`;
}

function maskFamilyStop(family: MaskGradientType, index: number, kind: StopPositionKind): string {
  const color = maskFamilyVar(family, `${index}-color`, `${index}-color`, `${index}-color`, "transparent");
  const at = maskFamilyVar(family, `${index}-at-${kind}`, `${index}-at-${kind}`, `${index}-at-${kind}`, stopDefaultPosition(index));
  return `${color} ${at}`;
}

function maskFamilyStopFragment(family: MaskGradientType, index: number, kind: StopPositionKind): string {
  const fallback = index === 1 || index === 9 ? `, ${maskFamilyStop(family, index, kind)}` : "";
  return maskFamilyVar(family, `${index}-${kind}`, `${index}-${kind}`, `${index}-${kind}`, fallback);
}

function maskFamilyGradientValue(family: MaskGradientType): string {
  const kind: StopPositionKind = family === "conic" ? "angle" : "position";
  const stops = STOP_INDEXES.map((index) => maskFamilyStopFragment(family, index, kind)).join("");
  return `${family}-gradient(${maskFamilyHead(family)}${stops})`;
}

function generatedMaskSource(family: MaskGradientType): (CSSValueInput | string)[] {
  const css: CSSObject = {
    "mask-image": MASK_GRADIENT_TYPES.map((type) => `var(--T-g-mask-${type},${MASK_NEUTRAL_LAYER})`).join(", "),
    "mask-composite": "intersect",
    [`--T-g-mask-${family}`]: maskFamilyGradientValue(family),
  };
  return [css, ...allGradientProps];
}

function primitiveDeclaration(property: string, value: string): CSSValueInput {
  return {
    [symbols.layer]: LAYER_PRIMITIVES,
    [property]: value,
  } as CSSValueInput;
}

function surfaceGradient(surface: GradientSurface, type: GradientType): (CSSValueInput | string)[] {
  if (surface === "mask") return generatedMaskSource(type as MaskGradientType);
  const css: CSSObject = surface === "bg" ? { "background-image": gradientValue(surface, type) } : surface === "border" ? { "border-image-source": gradientValue(surface, type) } : { "mask-image": gradientValue(surface, type) };

  const out: (CSSValueInput | string)[] = [css];
  if (surface === "border") out.push(primitiveDeclaration("border-image-slice", "1"));
  out.push(...allGradientProps);
  return out;
}

function maskFamilyComponentRule(family: MaskGradientType, name: string, value: string): (CSSValueInput | string)[] {
  return [{ [maskFamilyName(family, name)]: value }, ...allGradientProps];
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

function authoredMaskFamilyStopFragment(family: MaskGradientType, index: number, kind: StopPositionKind): string {
  return `, ${maskFamilyStop(family, index, kind)}`;
}

function maskFamilyStopRule([, rawFamily, rawIndex, field, value]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  const family = rawFamily as MaskGradientType;
  const index = Number(rawIndex);
  const kind: StopPositionKind = family === "conic" ? "angle" : "position";
  if (!STOP_INDEXES.includes(index as (typeof STOP_INDEXES)[number])) return;

  if (field == null) {
    if (value !== "none") return;
    return [{ [maskFamilyName(family, `${index}-${kind}`)]: " " }, ...allGradientProps];
  }
  if (value === "none" || (field !== "color" && field !== kind)) return;

  const css: CSSObject = {};
  if (field === "color") {
    const color = resolveStopColor(value, theme);
    if (color == null) return;
    css[maskFamilyName(family, `${index}-color`)] = color;
  } else {
    const position = resolveStopPosition(kind, value);
    if (position == null) return;
    css[maskFamilyName(family, `${index}-at-${kind}`)] = position;
  }
  css[maskFamilyName(family, `${index}-${kind}`)] = authoredMaskFamilyStopFragment(family, index, kind);
  return [css, ...allGradientProps];
}

export const gradients: Rule<Theme>[] = [
  [/^mask-(x|y|t|b|l|r)-([19])-(color|position):(.+)$/, indexedEdgeStop, { autocomplete: ["mask-(x|y|t|b|l|r)-(1|9)-color:$colors", "mask-(x|y|t|b|l|r)-(1|9)-position:(0%|50%|100%|24px)", "mask-(x|y|t|b|l|r)-(1|9)-position:[]"] }],
  [/^mask-(x|y|t|b|l|r)-(from|to):(.+)$/, legacyEdgeStop],
  ...GRADIENT_TYPES.map((type) => [`bg-g:${type}`, surfaceGradient("bg", type)] as Rule<Theme>),
  ...GRADIENT_TYPES.map((type) => [`border-g:${type}`, surfaceGradient("border", type)] as Rule<Theme>),
  ...MASK_GRADIENT_TYPES.map((type) => [`mask-g:${type}`, surfaceGradient("mask", type)] as Rule<Theme>),

  [
    /^mask-g-linear-to:(.+)$/,
    (([, value]: string[]) => {
      const resolved = resolveGradientSideComponent(value);
      return resolved == null ? undefined : maskFamilyComponentRule("linear", "linear", resolved);
    }) as never,
    { autocomplete: ["mask-g-linear-to:(top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)", "mask-g-linear-to:$to"] },
  ],
  [
    /^mask-g-linear-angle:(.+)$/,
    (([, value]: string[]) => {
      const resolved = resolveGradientAngleValue(value);
      return resolved == null ? undefined : maskFamilyComponentRule("linear", "linear", resolved);
    }) as never,
    { autocomplete: ["mask-g-linear-angle:<angle>", "mask-g-linear-angle:$angle"] },
  ],
  [
    /^mask-g-radial-shape:(.+)$/,
    (([, value]: string[]) => {
      const resolved = resolveGradientShapeComponent(value);
      return resolved == null ? undefined : maskFamilyComponentRule("radial", "shape", resolved);
    }) as never,
    { autocomplete: ["mask-g-radial-shape:(circle|ellipse|closest-side|closest-corner|farthest-side|farthest-corner)", "mask-g-radial-shape:[]", "mask-g-radial-shape:$shape"] },
  ],
  [
    /^mask-g-radial-at:(.+)$/,
    (([, value]: string[]) => {
      const resolved = resolveGradientAtComponent(value);
      return resolved == null ? undefined : maskFamilyComponentRule("radial", "at", resolved);
    }) as never,
    { autocomplete: ["mask-g-radial-at:(center|top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)", "mask-g-radial-at:[]", "mask-g-radial-at:$at"] },
  ],
  [
    /^mask-g-conic-from:(.+)$/,
    (([, value]: string[]) => {
      const resolved = resolveGradientFromComponent(value);
      return resolved == null ? undefined : maskFamilyComponentRule("conic", "conic", resolved);
    }) as never,
    { autocomplete: ["mask-g-conic-from:<angle>", "mask-g-conic-from:$from"] },
  ],
  [
    /^mask-g-conic-pivot:(.+)$/,
    (([, value]: string[]) => {
      const resolved = resolveGradientAtComponent(value);
      return resolved == null ? undefined : maskFamilyComponentRule("conic", "pivot", resolved);
    }) as never,
    { autocomplete: ["mask-g-conic-pivot:(center|top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)", "mask-g-conic-pivot:[]", "mask-g-conic-pivot:$pivot"] },
  ],
  [
    /^mask-g-(linear|radial|conic)-in:(.+)$/,
    (([, family, value]: string[]) => {
      const resolved = resolveGradientInComponent(value);
      return resolved == null ? undefined : maskFamilyComponentRule(family as MaskGradientType, "in", resolved);
    }) as never,
    { autocomplete: ["mask-g-(linear|radial|conic)-in:(oklab|oklch|srgb|hsl)", "mask-g-(linear|radial|conic)-in:(oklch-longer|hsl-shorter)", "mask-g-(linear|radial|conic)-in:$in"] },
  ],
  [
    /^mask-g-(linear|radial|conic)-([1-9])(?:-(color|position|angle))?:(.+)$/,
    maskFamilyStopRule as never,
    {
      autocomplete: [
        `mask-g-(linear|radial)-${STOP_INDEX_AUTOCOMPLETE}-color:$colors`,
        `mask-g-(linear|radial)-${STOP_INDEX_AUTOCOMPLETE}-position:(0%|50%|100%|24px)`,
        `mask-g-(linear|radial)-${STOP_INDEX_AUTOCOMPLETE}-position:[]`,
        `mask-g-(linear|radial)-${STOP_INDEX_AUTOCOMPLETE}:none`,
        `mask-g-conic-${STOP_INDEX_AUTOCOMPLETE}-color:$colors`,
        `mask-g-conic-${STOP_INDEX_AUTOCOMPLETE}-angle:(0%|50%|100%|0deg|180deg|360deg)`,
        `mask-g-conic-${STOP_INDEX_AUTOCOMPLETE}-angle:[]`,
        `mask-g-conic-${STOP_INDEX_AUTOCOMPLETE}:none`,
      ],
    },
  ],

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
