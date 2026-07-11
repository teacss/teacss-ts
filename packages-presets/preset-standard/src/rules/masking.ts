import type { CSSObject, CSSValueInput, DynamicMatcher, Rule } from "@teacss/core";
import * as constants from "../constants";
import { angleRE, boxMap, defineProperty, h, makeStaticRules, numberResolver, percentRE, placementMap, repeatMap, resolvePosition, resolveStopColor } from "../helpers";
import type { Theme } from "../types";

/**
 * Masking utilities: composable gradient masks followed by static mask properties
 * and `clip-path`. Indexed stop fields are canonical; from/via/to remain hidden
 * compatibility aliases until the contract phase.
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
type MaskStopField = "color" | "position" | "angle";
type ResolvedMaskStop = readonly [field: "color" | "position", value: string];

interface MaskGradientDefinition {
  setupImage: string;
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
  if (gradient === "radial") properties.push(defineProperty("--T-mask-radial-shape", { initialValue: "ellipse" }), defineProperty("--T-mask-radial-size", { initialValue: "farthest-corner" }));
  if (gradient === "conic") properties.push(defineProperty("--T-mask-conic-at", { initialValue: "center" }));
  properties.push(gradient === "radial" ? defineProperty("--T-mask-radial-position", { initialValue: "center" }) : defineProperty(`--T-mask-${gradient}-position`, { syntax: "<angle>", initialValue: "0deg" }), defineProperty(`--T-mask-${gradient}-5-stops`));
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

function createGradientDefinition(gradient: MaskGradient): MaskGradientDefinition {
  const base = gradient === "radial" ? "var(--T-mask-radial-shape) var(--T-mask-radial-size) at var(--T-mask-radial-position)" : gradient === "conic" ? "from var(--T-mask-conic-position) at var(--T-mask-conic-at)" : "var(--T-mask-linear-position)";
  const stop = (index: MaskStopIndex) => `var(--T-mask-${gradient}-${index}-color) var(--T-mask-${gradient}-${index}-position)`;
  const setupFallback = gradient === "radial" ? "var(--T-mask-radial-size)" : `var(--T-mask-${gradient}-position)`;
  return {
    setupImage: `${gradient}-gradient(var(--T-mask-${gradient}-stops, ${setupFallback}))`,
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

function maskGradientSetup(gradient: MaskGradient): CSSValueInput[] {
  const definition = MASK_GRADIENT_DEFINITIONS[gradient];
  const setupProperty = gradient === "radial" ? "--T-mask-radial-size" : `--T-mask-${gradient}-position`;
  const css: CSSObject = { ...BASE_MASK_IMAGE, [`--T-mask-${gradient}`]: definition.setupImage, [setupProperty]: "" };
  return [css, ...definition.properties];
}

function resolveInferredMaskStop(value: string, theme: Theme): ResolvedMaskStop | undefined {
  if (!value) return;
  if (numberResolver(value) != null) return ["position", `calc(var(--spacing) * ${h.bracket.cssvar.fraction.number(value)})`];
  const color = value.endsWith("%") ? undefined : resolveStopColor(value, theme);
  return color == null ? ["position", h.bracket.cssvar.fraction.rem(value) ?? ""] : ["color", color];
}

function resolveExplicitMaskStop(field: MaskStopField, value: string, theme: Theme): ResolvedMaskStop | undefined {
  if (field === "color") {
    if (numberResolver(value) != null || percentRE.test(value) || angleRE.test(value) || h.rem(value) != null) return;
    const color = resolveStopColor(value, theme);
    return color == null ? undefined : ["color", color];
  }
  if (field === "position") {
    const position = numberResolver(value) != null ? `calc(var(--spacing) * ${h.bracket.cssvar.fraction.number(value)})` : h.bracket.cssvar.fraction.rem(value);
    return position == null ? undefined : ["position", position];
  }
  const angle = h.bracket.cssvar(value) ?? (percentRE.test(value) || angleRE.test(value) ? value : undefined);
  return angle == null ? undefined : ["position", angle];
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
const legacyEndpointStop: DynamicMatcher<Theme> = ([, kind, endpoint, value], { theme }) => {
  const first = endpoint === "from";
  return kind in MASK_EDGE_DIRECTIONS ? maskEdgeStop(kind as MaskEdge, first ? "1" : "9", value, theme) : maskGradientStop(kind as MaskGradient, first ? "1" : "9", value, theme);
};
const legacyMiddleStop: DynamicMatcher<Theme> = ([, gradient, value], { theme }) => maskGradientStop(gradient as MaskGradient, "5", value, theme);
function createMaskPlacement(property: string): DynamicMatcher<Theme> {
  return ([, value]) => {
    const position = h.bracket.cssvar(value) ?? resolvePosition(value);
    return position == null ? undefined : { [property]: position };
  };
}
const radialPlacement = createMaskPlacement("--T-mask-radial-position");
const conicPlacement = createMaskPlacement("--T-mask-conic-at");

export const masking: Rule<Theme>[] = [
  // ── mask gradient image engine ───────────────────────────────────────────────
  // Canonical stops use an explicit index + field. The from/via/to matchers below
  // remain hidden compatibility aliases until the separately approved contract phase.
  //   position: mask-radial-at:<pos> / mask-conic-at:<pos> (placement keyword → spaced)
  //   gradient setup: bare activators only (mask-linear · mask-radial · mask-conic)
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
  [/^mask-(linear|radial)-([159])-(color|position):(.+)$/, indexedGradientStop, { autocomplete: ["mask-(linear|radial)-(1|5|9)-color:$colors", "mask-(linear|radial)-(1|5|9)-position:(0%|50%|100%|24px)", "mask-(linear|radial)-(1|5|9)-position:[]"] }],
  [/^mask-conic-([159])-(color|angle):(.+)$/, indexedConicStop, { autocomplete: ["mask-conic-(1|5|9)-color:$colors", "mask-conic-(1|5|9)-angle:(0%|50%|100%|0deg|180deg|360deg)", "mask-conic-(1|5|9)-angle:[]"] }],
  [/^mask-(x|y|t|b|l|r)-([19])-(color|position):(.+)$/, indexedEdgeStop, { autocomplete: ["mask-(x|y|t|b|l|r)-(1|9)-color:$colors", "mask-(x|y|t|b|l|r)-(1|9)-position:(0%|50%|100%|24px)", "mask-(x|y|t|b|l|r)-(1|9)-position:[]"] }],
  [/^mask-(linear|radial|conic|x|y|t|b|l|r)-(from|to):(.+)$/, legacyEndpointStop],
  [/^mask-(linear|radial|conic)-via:(.+)$/, legacyMiddleStop],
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
