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
const MASK_STOP_BY_INDEX = ["from", "via", "to"] as const;
const MASK_EDGE_STOP_BY_INDEX = ["from", "to"] as const;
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
const MASK_RADIAL_SHAPES = new Set(["circle", "ellipse"]);
const MASK_RADIAL_SIZES = new Set(["closest-side", "closest-corner", "farthest-side", "farthest-corner"]);

type MaskGradient = (typeof MASK_GRADIENTS)[number];
type MaskStop = (typeof MASK_STOP_BY_INDEX)[number];
type MaskEdgeStop = (typeof MASK_EDGE_STOP_BY_INDEX)[number];
type MaskEdge = (typeof MASK_EDGES)[number];
type PhysicalEdge = (typeof PHYSICAL_EDGES)[number];
type MaskStopField = "color" | "position" | "angle";
type ResolvedMaskStop = readonly [field: "color" | "position", value: string];

interface MaskGradientDefinition {
  setupImage: string;
  stopImage: string;
  stops: string;
  viaStops: string;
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
const MASK_STOP_INITIAL_POSITION: Record<MaskStop, string> = { from: "0%", via: "50%", to: "100%" };

function createMaskStopProperties(prefix: string, stops: readonly MaskStop[], positionSyntax: "<length-percentage>" | "<angle-percentage>"): CSSValueInput[] {
  return stops.flatMap((stop) => {
    const position = defineProperty(`${prefix}-${stop}-position`, { syntax: positionSyntax, initialValue: MASK_STOP_INITIAL_POSITION[stop] });
    const color = defineProperty(`${prefix}-${stop}-color`, { syntax: "<color>", initialValue: stop === "from" ? "black" : "transparent" });
    return [position, color];
  });
}

const MASK_EDGE_LAYER_PROPERTIES = PHYSICAL_EDGES.map((direction) => defineProperty(`--T-mask-${direction}`, { initialValue: MASK_INITIAL }));
const MASK_EDGE_STOP_PROPERTIES = Object.fromEntries(PHYSICAL_EDGES.map((direction) => [direction, createMaskStopProperties(`--T-mask-${direction}`, MASK_EDGE_STOP_BY_INDEX, "<length-percentage>")])) as Record<PhysicalEdge, CSSValueInput[]>;

function createGradientProperties(gradient: MaskGradient): CSSValueInput[] {
  const properties = [...MASK_IMAGE_PROPERTIES];
  if (gradient === "radial") properties.push(defineProperty("--T-mask-radial-shape", { initialValue: "ellipse" }), defineProperty("--T-mask-radial-size", { initialValue: "farthest-corner" }));
  if (gradient === "conic") properties.push(defineProperty("--T-mask-conic-at", { initialValue: "center" }));
  properties.push(gradient === "radial" ? defineProperty("--T-mask-radial-position", { initialValue: "center" }) : defineProperty(`--T-mask-${gradient}-position`, { syntax: "<angle>", initialValue: "0deg" }), defineProperty(`--T-mask-${gradient}-via-stops`));
  properties.push(...createMaskStopProperties(`--T-mask-${gradient}`, MASK_STOP_BY_INDEX, gradient === "conic" ? "<angle-percentage>" : "<length-percentage>"));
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
  const stop = (name: MaskStop) => `var(--T-mask-${gradient}-${name}-color) var(--T-mask-${gradient}-${name}-position)`;
  const setupFallback = gradient === "radial" ? "var(--T-mask-radial-size)" : `var(--T-mask-${gradient}-position)`;
  return {
    setupImage: `${gradient}-gradient(var(--T-mask-${gradient}-stops, ${setupFallback}))`,
    stopImage: `${gradient}-gradient(var(--T-mask-${gradient}-stops))`,
    stops: `var(--T-mask-${gradient}-via-stops, ${base}, ${stop("from")}, ${stop("to")})`,
    viaStops: `${base}, ${stop("from")}, ${stop("via")}, ${stop("to")}`,
    properties: createGradientProperties(gradient),
  };
}

const MASK_GRADIENT_DEFINITIONS: Record<MaskGradient, MaskGradientDefinition> = {
  linear: createGradientDefinition("linear"),
  radial: createGradientDefinition("radial"),
  conic: createGradientDefinition("conic"),
};
const MASK_EDGE_DEFINITIONS = Object.fromEntries(MASK_EDGES.map((edge) => [edge, createEdgeDefinition(edge)])) as Record<MaskEdge, MaskEdgeDefinition>;
const MASK_EDGE_IMAGE = Object.fromEntries(PHYSICAL_EDGES.map((direction) => [direction, `linear-gradient(to ${direction}, var(--T-mask-${direction}-from-color) var(--T-mask-${direction}-from-position), var(--T-mask-${direction}-to-color) var(--T-mask-${direction}-to-position))`])) as Record<PhysicalEdge, string>;

function resolveMaskGradientAngle(value: string): string | undefined {
  if (value === "") return "";
  if (numberResolver(value) != null) return `calc(1deg * ${h.bracket.cssvar.number(value)})`;
  if (angleRE.test(value)) return value;
  return h.bracket.cssvar.fraction(value);
}

function maskGradientSetup(gradient: MaskGradient, value = ""): (CSSValueInput | string)[] | undefined {
  const definition = MASK_GRADIENT_DEFINITIONS[gradient];
  const css: CSSObject = { ...BASE_MASK_IMAGE, [`--T-mask-${gradient}`]: definition.setupImage };
  if (gradient === "radial") {
    if (value === "") css["--T-mask-radial-size"] = "";
    else if (MASK_RADIAL_SHAPES.has(value)) css["--T-mask-radial-shape"] = value;
    else if (MASK_RADIAL_SIZES.has(value)) css["--T-mask-radial-size"] = value;
    else {
      const size = h.bracket.cssvar.rem(value);
      if (size == null) return;
      css["--T-mask-radial-size"] = size;
    }
  } else {
    const position = resolveMaskGradientAngle(value);
    if (position == null) return;
    css[`--T-mask-${gradient}-position`] = position;
  }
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

function maskGradientStop(gradient: MaskGradient, stop: MaskStop, value: string, theme: Theme, field?: MaskStopField): (CSSValueInput | string)[] | undefined {
  const resolved = field == null ? resolveInferredMaskStop(value, theme) : resolveExplicitMaskStop(field, value, theme);
  if (resolved == null) return;
  const [resolvedField, resolvedValue] = resolved;
  const definition = MASK_GRADIENT_DEFINITIONS[gradient];
  const css: CSSObject = { ...BASE_MASK_IMAGE };
  if (stop === "via") {
    css[`--T-mask-${gradient}-via-stops`] = definition.viaStops;
    css[`--T-mask-${gradient}-stops`] = `var(--T-mask-${gradient}-via-stops)`;
  } else {
    css[`--T-mask-${gradient}-stops`] = definition.stops;
  }
  css[`--T-mask-${gradient}`] = definition.stopImage;
  css[`--T-mask-${gradient}-${stop}-${resolvedField}`] = resolvedValue;
  return [css, ...definition.properties];
}

function maskEdgeStop(edge: MaskEdge, stop: MaskEdgeStop, value: string, theme: Theme, field?: MaskStopField): (CSSValueInput | string)[] | undefined {
  const resolved = field == null ? resolveInferredMaskStop(value, theme) : resolveExplicitMaskStop(field, value, theme);
  if (resolved == null) return;
  const [resolvedField, resolvedValue] = resolved;
  const definition = MASK_EDGE_DEFINITIONS[edge];
  const css: CSSObject = { ...BASE_MASK_IMAGE, "--T-mask-linear": "var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top)" };
  for (const direction of definition.directions) {
    css[`--T-mask-${direction}`] = MASK_EDGE_IMAGE[direction];
    css[`--T-mask-${direction}-${stop}-${resolvedField}`] = resolvedValue;
  }
  return [css, ...definition.properties];
}

const indexedGradientStop: DynamicMatcher<Theme> = ([, gradient, index, field, value], { theme }) => maskGradientStop(gradient as MaskGradient, MASK_STOP_BY_INDEX[Number(index)], value, theme, field as MaskStopField);
const indexedConicStop: DynamicMatcher<Theme> = ([, index, field, value], { theme }) => maskGradientStop("conic", MASK_STOP_BY_INDEX[Number(index)], value, theme, field as MaskStopField);
const indexedEdgeStop: DynamicMatcher<Theme> = ([, edge, index, field, value], { theme }) => maskEdgeStop(edge as MaskEdge, MASK_EDGE_STOP_BY_INDEX[Number(index)], value, theme, field as MaskStopField);
const legacyEndpointStop: DynamicMatcher<Theme> = ([, kind, stop, value], { theme }) => (kind in MASK_EDGE_DIRECTIONS ? maskEdgeStop(kind as MaskEdge, stop as MaskEdgeStop, value, theme) : maskGradientStop(kind as MaskGradient, stop as MaskStop, value, theme));
const legacyMiddleStop: DynamicMatcher<Theme> = ([, gradient, value], { theme }) => maskGradientStop(gradient as MaskGradient, "via", value, theme);
function createMaskPlacement(property: string): DynamicMatcher<Theme> {
  return ([, value]) => {
    const position = h.bracket.cssvar(value) ?? resolvePosition(value);
    return position == null ? undefined : { [property]: position };
  };
}
const radialPlacement = createMaskPlacement("--T-mask-radial-position");
const conicPlacement = createMaskPlacement("--T-mask-conic-at");
const dynamicMaskGradient: DynamicMatcher<Theme> = ([, gradient, value]) => maskGradientSetup(gradient as MaskGradient, value);

export const masking: Rule<Theme>[] = [
  // ── mask gradient image engine ───────────────────────────────────────────────
  // Canonical stops use an explicit index + field. The from/via/to matchers below
  // remain hidden compatibility aliases until the separately approved contract phase.
  //   position: mask-radial-at:<pos> / mask-conic-at:<pos> (placement keyword → spaced)
  //   gradient setup (bare/default + value): mask-linear · mask-linear:45 · mask-radial:closest-side · mask-conic:90
  ...MASK_GRADIENTS.map((gradient) => [`mask-${gradient}`, maskGradientSetup(gradient)!] as Rule<Theme>),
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
  [/^mask-(linear|radial)-([012])-(color|position):(.+)$/, indexedGradientStop, { autocomplete: ["mask-(linear|radial)-(0|1|2)-color:$colors", "mask-(linear|radial)-(0|1|2)-position:(0%|50%|100%|24px)", "mask-(linear|radial)-(0|1|2)-position:[]"] }],
  [/^mask-conic-([012])-(color|angle):(.+)$/, indexedConicStop, { autocomplete: ["mask-conic-(0|1|2)-color:$colors", "mask-conic-(0|1|2)-angle:(0%|50%|100%|0deg|180deg|360deg)", "mask-conic-(0|1|2)-angle:[]"] }],
  [/^mask-(x|y|t|b|l|r)-([01])-(color|position):(.+)$/, indexedEdgeStop, { autocomplete: ["mask-(x|y|t|b|l|r)-(0|1)-color:$colors", "mask-(x|y|t|b|l|r)-(0|1)-position:(0%|50%|100%|24px)", "mask-(x|y|t|b|l|r)-(0|1)-position:[]"] }],
  [/^mask-(linear|radial|conic|x|y|t|b|l|r)-(from|to):(.+)$/, legacyEndpointStop],
  [/^mask-(linear|radial|conic)-via:(.+)$/, legacyMiddleStop],
  [/^mask-radial-at:(.+)$/, radialPlacement, { autocomplete: "mask-radial-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)" }],
  [/^mask-conic-at:(.+)$/, conicPlacement, { autocomplete: "mask-conic-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)" }],
  [/^mask-(linear|radial|conic):(.+)$/, dynamicMaskGradient, { autocomplete: ["mask-(linear|radial|conic)", "mask-(linear|radial|conic):<num>"] }],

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
