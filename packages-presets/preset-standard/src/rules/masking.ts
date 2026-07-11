import type { CSSObject, CSSValueInput, DynamicMatcher, Rule } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, defineProperty, h, makeStaticRules, placementMap, repeatMap, resolveStopColor } from "../helpers";
import { type MaskStopField, resolveMaskExplicitStopSyntax, resolveMaskGradientPlacement, resolveMaskGradientSetup, resolveMaskGradientSlot, resolveMaskInferredStopSyntax } from "../helpers/mask";
import type { Theme } from "../types";

/**
 * Masking utilities: composable gradient masks followed by static mask properties
 * and `clip-path`. Indexed stop fields are canonical for typed gradients;
 * from/to remain compatibility aliases only for edge masks.
 */

const MASK_INITIAL = "linear-gradient(#fff, #fff)";
const MASK_GRADIENTS = ["linear", "radial", "conic"] as const;
const MASK_STOP_INDEXES = ["1", "5", "9"] as const;
const MASK_EDGE_STOP_INDEXES = ["1", "9"] as const;
const MASK_EDGES = ["x", "y", "t", "b", "l", "r"] as const;
const PHYSICAL_EDGES = ["top", "right", "bottom", "left"] as const;
const MASK_EDGE_DIRECTIONS = {
  x: ["left", "right"],
  y: ["top", "bottom"],
  t: ["top"],
  b: ["bottom"],
  l: ["left"],
  r: ["right"],
} as const;

type MaskGradient = (typeof MASK_GRADIENTS)[number];
type MaskStopIndex = (typeof MASK_STOP_INDEXES)[number];
type MaskEdgeStopIndex = (typeof MASK_EDGE_STOP_INDEXES)[number];
type MaskEdge = (typeof MASK_EDGES)[number];
type PhysicalEdge = (typeof PHYSICAL_EDGES)[number];
type ResolvedMaskStop = readonly [field: "color" | "position", value: string];

interface MaskGradientDefinition {
  stopImage: string;
  stops: string;
  stopsWithMiddle: string;
  properties: CSSValueInput[];
}

interface MaskEdgeDefinition {
  directions: readonly PhysicalEdge[];
  properties: CSSValueInput[];
}

const BASE_MASK_IMAGE: CSSObject = {
  "mask-image": "var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic)",
  "mask-composite": "intersect",
};
const MASK_IMAGE_PROPERTIES = MASK_GRADIENTS.map((gradient) => defineProperty(`--T-mask-${gradient}`, { initialValue: MASK_INITIAL }));
const MASK_STOP_INITIAL_POSITIONS: Record<MaskStopIndex, string> = { "1": "0%", "5": "50%", "9": "100%" };
const MASK_EDGE_STOP_INITIAL_POSITIONS: Record<MaskEdgeStopIndex, string> = { "1": "0%", "9": "100%" };

function createMaskStopProperties<Index extends MaskStopIndex>(prefix: string, indexes: readonly Index[], initialPositions: Readonly<Record<Index, string>>, positionSyntax: "<length-percentage>" | "*"): CSSValueInput[] {
  return indexes.flatMap((index) => {
    const position = defineProperty(`${prefix}-${index}-position`, { syntax: positionSyntax, initialValue: initialPositions[index] });
    const color = defineProperty(`${prefix}-${index}-color`, { syntax: "<color>", initialValue: index === "1" ? "black" : "transparent" });
    return [position, color];
  });
}

const MASK_EDGE_LAYER_PROPERTIES = PHYSICAL_EDGES.map((direction) => defineProperty(`--T-mask-${direction}`, { initialValue: MASK_INITIAL }));
const MASK_EDGE_STOP_PROPERTIES = Object.fromEntries(PHYSICAL_EDGES.map((direction) => [direction, createMaskStopProperties(`--T-mask-${direction}`, MASK_EDGE_STOP_INDEXES, MASK_EDGE_STOP_INITIAL_POSITIONS, "<length-percentage>")])) as Record<PhysicalEdge, CSSValueInput[]>;

function createGradientProperties(gradient: MaskGradient): CSSValueInput[] {
  const properties = [...MASK_IMAGE_PROPERTIES];
  if (gradient === "radial") properties.push(defineProperty("--T-mask-radial-shape", { initialValue: "ellipse farthest-corner" }));
  if (gradient === "conic") properties.push(defineProperty("--T-mask-conic-at", { initialValue: "center" }));
  properties.push(gradient === "radial" ? defineProperty("--T-mask-radial-position", { initialValue: "center" }) : defineProperty(`--T-mask-${gradient}-position`, { syntax: gradient === "linear" ? "*" : "<angle>", initialValue: "0deg" }), defineProperty(`--T-mask-${gradient}-5-stops`));
  properties.push(...createMaskStopProperties(`--T-mask-${gradient}`, MASK_STOP_INDEXES, MASK_STOP_INITIAL_POSITIONS, gradient === "conic" ? "*" : "<length-percentage>"));
  return properties;
}

function createEdgeDefinition(edge: MaskEdge): MaskEdgeDefinition {
  const directions = MASK_EDGE_DIRECTIONS[edge];
  return {
    directions,
    properties: [...MASK_IMAGE_PROPERTIES, ...directions.flatMap((direction) => MASK_EDGE_STOP_PROPERTIES[direction]), ...MASK_EDGE_LAYER_PROPERTIES],
  };
}

function gradientSetupProperty(gradient: MaskGradient): string {
  return gradient === "radial" ? "--T-mask-radial-shape" : `--T-mask-${gradient}-position`;
}

function createGradientDefinition(gradient: MaskGradient): MaskGradientDefinition {
  const base = gradient === "radial" ? "var(--T-mask-radial-shape) at var(--T-mask-radial-position)" : gradient === "conic" ? "from var(--T-mask-conic-position) at var(--T-mask-conic-at)" : "var(--T-mask-linear-position)";
  const stop = (index: MaskStopIndex) => `var(--T-mask-${gradient}-${index}-color) var(--T-mask-${gradient}-${index}-position)`;
  return {
    stopImage: `${gradient}-gradient(var(--T-mask-${gradient}-stops))`,
    stops: `var(--T-mask-${gradient}-5-stops, ${base}, ${stop("1")}, ${stop("9")})`,
    stopsWithMiddle: `${base}, ${stop("1")}, ${stop("5")}, ${stop("9")}`,
    properties: createGradientProperties(gradient),
  };
}

const MASK_GRADIENT_DEFINITIONS: Record<MaskGradient, MaskGradientDefinition> = {
  linear: createGradientDefinition("linear"),
  radial: createGradientDefinition("radial"),
  conic: createGradientDefinition("conic"),
};
const MASK_EDGE_DEFINITIONS = Object.fromEntries(MASK_EDGES.map((edge) => [edge, createEdgeDefinition(edge)])) as Record<MaskEdge, MaskEdgeDefinition>;
const MASK_EDGE_IMAGE = Object.fromEntries(PHYSICAL_EDGES.map((direction) => [direction, `linear-gradient(to ${direction}, var(--T-mask-${direction}-1-color) var(--T-mask-${direction}-1-position), var(--T-mask-${direction}-9-color) var(--T-mask-${direction}-9-position))`])) as Record<PhysicalEdge, string>;

function maskGradientSetup(gradient: MaskGradient, value?: string): CSSValueInput[] {
  const definition = MASK_GRADIENT_DEFINITIONS[gradient];
  const css: CSSObject = { ...BASE_MASK_IMAGE, [`--T-mask-${gradient}-stops`]: definition.stops, [`--T-mask-${gradient}`]: definition.stopImage };
  if (value != null) css[gradientSetupProperty(gradient)] = value;
  return [css, ...definition.properties];
}

function maskGradientSlot(gradient: MaskGradient, value: string): CSSValueInput[] | undefined {
  const args = resolveMaskGradientSlot(value);
  if (args == null) return;
  return [{ ...BASE_MASK_IMAGE, [`--T-mask-${gradient}`]: `${gradient}-gradient(${args})` }, ...MASK_IMAGE_PROPERTIES];
}

function resolveInferredMaskStop(value: string, theme: Theme): ResolvedMaskStop | undefined {
  const syntax = resolveMaskInferredStopSyntax(value);
  if (syntax == null) return;
  const [field, resolvedValue] = syntax;
  if (field === "color") {
    const color = resolveStopColor(value, theme);
    return color == null ? undefined : ["color", color];
  }
  return resolvedValue == null ? undefined : ["position", resolvedValue];
}

function resolveExplicitMaskStop(field: MaskStopField, value: string, theme: Theme): ResolvedMaskStop | undefined {
  const syntax = resolveMaskExplicitStopSyntax(field, value);
  if (syntax == null) return;
  const [resolvedField, resolvedValue] = syntax;
  if (resolvedField === "color") {
    const color = resolveStopColor(value, theme);
    return color == null ? undefined : ["color", color];
  }
  return resolvedValue == null ? undefined : ["position", resolvedValue];
}

function maskGradientStop(gradient: MaskGradient, index: MaskStopIndex, value: string, theme: Theme, field?: MaskStopField): (CSSValueInput | string)[] | undefined {
  const resolved = field == null ? resolveInferredMaskStop(value, theme) : resolveExplicitMaskStop(field, value, theme);
  if (resolved == null) return;
  const [resolvedField, resolvedValue] = resolved;
  const definition = MASK_GRADIENT_DEFINITIONS[gradient];
  const css: CSSObject = { ...BASE_MASK_IMAGE };
  if (index === "5") {
    css[`--T-mask-${gradient}-5-stops`] = definition.stopsWithMiddle;
    css[`--T-mask-${gradient}-stops`] = `var(--T-mask-${gradient}-5-stops)`;
  } else {
    css[`--T-mask-${gradient}-stops`] = definition.stops;
  }
  css[`--T-mask-${gradient}`] = definition.stopImage;
  css[`--T-mask-${gradient}-${index}-${resolvedField}`] = resolvedValue;
  return [css, ...definition.properties];
}

function maskEdgeStop(edge: MaskEdge, index: MaskEdgeStopIndex, value: string, theme: Theme, field?: MaskStopField): (CSSValueInput | string)[] | undefined {
  const resolved = field == null ? resolveInferredMaskStop(value, theme) : resolveExplicitMaskStop(field, value, theme);
  if (resolved == null) return;
  const [resolvedField, resolvedValue] = resolved;
  const definition = MASK_EDGE_DEFINITIONS[edge];
  const css: CSSObject = { ...BASE_MASK_IMAGE, "--T-mask-linear": "var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top)" };
  for (const direction of definition.directions) {
    css[`--T-mask-${direction}`] = MASK_EDGE_IMAGE[direction];
    css[`--T-mask-${direction}-${index}-${resolvedField}`] = resolvedValue;
  }
  return [css, ...definition.properties];
}

const indexedGradientStop: DynamicMatcher<Theme> = ([, gradient, index, field, value], { theme }) => maskGradientStop(gradient as MaskGradient, index as MaskStopIndex, value, theme, field as MaskStopField);
const indexedConicStop: DynamicMatcher<Theme> = ([, index, field, value], { theme }) => maskGradientStop("conic", index as MaskStopIndex, value, theme, field as MaskStopField);
const indexedEdgeStop: DynamicMatcher<Theme> = ([, edge, index, field, value], { theme }) => maskEdgeStop(edge as MaskEdge, index as MaskEdgeStopIndex, value, theme, field as MaskStopField);
const legacyEdgeStop: DynamicMatcher<Theme> = ([, kind, endpoint, value], { theme }) => {
  const first = endpoint === "from";
  return maskEdgeStop(kind as MaskEdge, first ? "1" : "9", value, theme);
};
function createMaskPlacement(property: string): DynamicMatcher<Theme> {
  return ([, value]) => {
    const position = resolveMaskGradientPlacement(value);
    return position == null ? undefined : { [property]: position };
  };
}
const radialPlacement = createMaskPlacement("--T-mask-radial-position");
const conicPlacement = createMaskPlacement("--T-mask-conic-at");

export const masking: Rule<Theme>[] = [
  // ── mask gradient image engine ───────────────────────────────────────────────
  // Canonical typed stops use an explicit index + field; edge from/to aliases remain.
  //   position: mask-radial-at:<pos> / mask-conic-at:<pos> (placement keyword → spaced)
  //   setup: bare activators or mask-linear-to / mask-radial-shape / mask-conic-from
  ...MASK_GRADIENTS.map((gradient) => [`mask-${gradient}`, maskGradientSetup(gradient)] as Rule<Theme>),
  ...makeStaticRules("mask-clip", constants.maskClipValues, { valueMap: { ...boxMap, none: "no-clip" } }),
  ...makeStaticRules("mask-origin", constants.maskOriginValues, { valueMap: boxMap }),
  ...makeStaticRules("mask-repeat", constants.maskRepeatValues, { valueMap: repeatMap }),
  ...makeStaticRules("mask-type", constants.maskTypeValues),
  ...makeStaticRules("mask-mode", constants.maskModeValues, { valueMap: { match: "match-source" } }),
  ...makeStaticRules("mask-composite", constants.maskCompositeValues),
  ...makeStaticRules("mask-size", constants.maskSizeValues, { valueMap: { full: "100%" } }),
  ...makeStaticRules("mask-position", constants.backgroundPositionValues, { valueMap: placementMap }),
  // mask-image: `none | <image>`; image via `[…]`, `$var`, globals.
  ...makeStaticRules("mask-image", constants.maskImageValues),
  [/^mask-(linear|radial|conic):(\[.+\])$/, ([, gradient, value]) => maskGradientSlot(gradient as MaskGradient, value), { autocomplete: "mask-(linear|radial|conic):[]" }],
  [
    /^mask-linear-to:(.+)$/,
    ([, value]) => {
      const direction = resolveMaskGradientSetup("linear", value);
      return direction == null ? undefined : maskGradientSetup("linear", direction);
    },
    { autocomplete: ["mask-linear-to:(top|right|bottom|left|top-left|top-right|bottom-left|bottom-right)", "mask-linear-to:<angle>", "mask-linear-to:[]", "mask-linear-to:$direction"] },
  ],
  [
    /^mask-radial-shape:(.+)$/,
    ([, value]) => {
      const shape = resolveMaskGradientSetup("radial", value);
      return shape == null ? undefined : maskGradientSetup("radial", shape);
    },
    { autocomplete: ["mask-radial-shape:(circle|ellipse|closest-side|closest-corner|farthest-side|farthest-corner)", "mask-radial-shape:[]", "mask-radial-shape:$shape"] },
  ],
  [
    /^mask-conic-from:(.+)$/,
    ([, value]) => {
      const from = resolveMaskGradientSetup("conic", value);
      return from == null ? undefined : maskGradientSetup("conic", from);
    },
    { autocomplete: ["mask-conic-from:<angle>", "mask-conic-from:[]", "mask-conic-from:$from"] },
  ],
  [/^mask-(linear|radial)-([159])-(color|position):(.+)$/, indexedGradientStop, { autocomplete: ["mask-(linear|radial)-(1|5|9)-color:$colors", "mask-(linear|radial)-(1|5|9)-position:(0%|50%|100%|24px)", "mask-(linear|radial)-(1|5|9)-position:[]"] }],
  [/^mask-conic-([159])-(color|angle):(.+)$/, indexedConicStop, { autocomplete: ["mask-conic-(1|5|9)-color:$colors", "mask-conic-(1|5|9)-angle:(0%|50%|100%|0deg|180deg|360deg)", "mask-conic-(1|5|9)-angle:[]"] }],
  [/^mask-(x|y|t|b|l|r)-([19])-(color|position):(.+)$/, indexedEdgeStop, { autocomplete: ["mask-(x|y|t|b|l|r)-(1|9)-color:$colors", "mask-(x|y|t|b|l|r)-(1|9)-position:(0%|50%|100%|24px)", "mask-(x|y|t|b|l|r)-(1|9)-position:[]"] }],
  [/^mask-(x|y|t|b|l|r)-(from|to):(.+)$/, legacyEdgeStop],
  [/^mask-radial-at:(.+)$/, radialPlacement, { autocomplete: "mask-radial-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)" }],
  [/^mask-conic-at:(.+)$/, conicPlacement, { autocomplete: "mask-conic-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)" }],

  // ── mask static (non-gradient) properties ────────────────────────────────────
  // clip-path: `none | <basic-shape> | <geometry-box> | url(…)`. `none`/`$var`/globals direct; shapes via `[…]`.
  [/^clip-path:(.+)$/, ([, s]) => ({ "clip-path": h.bracket.cssvar.none.global(s) }), { autocomplete: ["clip-path:none", "clip-path:[]"] }],
  [/^mask-clip:(.+)$/, ([, s]) => ({ "mask-clip": h.bracket.cssvar.global(s) }), { autocomplete: "mask-clip:[]" }],
  [/^mask-origin:(.+)$/, ([, s]) => ({ "mask-origin": h.bracket.cssvar.global(s) }), { autocomplete: "mask-origin:[]" }],
  [/^mask-repeat:(.+)$/, ([, s]) => ({ "mask-repeat": h.bracket.cssvar.global(s) }), { autocomplete: "mask-repeat:[]" }],
  [/^mask-type:(.+)$/, ([, s]) => ({ "mask-type": h.bracket.cssvar.global(s) }), { autocomplete: "mask-type:[]" }],
  [/^mask-mode:(.+)$/, ([, s]) => ({ "mask-mode": h.bracket.cssvar.global(s) }), { autocomplete: "mask-mode:[]" }],
  [/^mask-composite:(.+)$/, ([, s]) => ({ "mask-composite": h.bracket.cssvar.global(s) }), { autocomplete: "mask-composite:[]" }],
  [/^mask-size:(.+)$/, ([, s]) => ({ "mask-size": h.bracket.cssvar.global.rem(s) }), { autocomplete: "mask-size:[]" }],
  [/^mask-position:(.+)$/, ([, s]) => ({ "mask-position": h.bracket.cssvar.global.rem(s) }), { autocomplete: "mask-position:[]" }],
  [/^mask-image:(.+)$/, ([, v]) => ({ "mask-image": h.bracket.cssvar.global(v) }), { autocomplete: "mask-image:[]" }],
];
