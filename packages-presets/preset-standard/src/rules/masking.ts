import type { CSSObject, CSSValueInput, DynamicMatcher, Rule } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, defineProperty, h, makeStaticRules, placementMap, repeatMap, resolveStopColor } from "../helpers";
import { type MaskStopField, resolveMaskExplicitStopSyntax, resolveMaskInferredStopSyntax } from "../helpers/mask";
import type { Theme } from "../types";

/** Mask utilities. Generated gradients live in gradients.ts; only edge masks live here. */

const MASK_INITIAL = "linear-gradient(#fff, #fff)";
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

type MaskEdgeStopIndex = (typeof MASK_EDGE_STOP_INDEXES)[number];
type MaskEdge = (typeof MASK_EDGES)[number];
type PhysicalEdge = (typeof PHYSICAL_EDGES)[number];
type ResolvedMaskStop = readonly [field: "color" | "position", value: string];

interface MaskEdgeDefinition {
  directions: readonly PhysicalEdge[];
  properties: CSSValueInput[];
}

const BASE_MASK_IMAGE: CSSObject = {
  "mask-image": "var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top)",
  "mask-composite": "intersect",
};
const MASK_EDGE_STOP_INITIAL_POSITIONS: Record<MaskEdgeStopIndex, string> = { "1": "0%", "9": "100%" };

function createMaskStopProperties(prefix: string): CSSValueInput[] {
  return MASK_EDGE_STOP_INDEXES.flatMap((index) => {
    const position = defineProperty(`${prefix}-${index}-position`, { syntax: "<length-percentage>", initialValue: MASK_EDGE_STOP_INITIAL_POSITIONS[index] });
    const color = defineProperty(`${prefix}-${index}-color`, { syntax: "<color>", initialValue: index === "1" ? "black" : "transparent" });
    return [position, color];
  });
}

const MASK_EDGE_LAYER_PROPERTIES = PHYSICAL_EDGES.map((direction) => defineProperty(`--T-mask-${direction}`, { initialValue: MASK_INITIAL }));
const MASK_EDGE_STOP_PROPERTIES = Object.fromEntries(PHYSICAL_EDGES.map((direction) => [direction, createMaskStopProperties(`--T-mask-${direction}`)])) as Record<PhysicalEdge, CSSValueInput[]>;
const MASK_EDGE_DEFINITIONS = Object.fromEntries(
  MASK_EDGES.map((edge) => {
    const directions = MASK_EDGE_DIRECTIONS[edge];
    return [edge, { directions, properties: [...directions.flatMap((direction) => MASK_EDGE_STOP_PROPERTIES[direction]), ...MASK_EDGE_LAYER_PROPERTIES] }];
  }),
) as unknown as Record<MaskEdge, MaskEdgeDefinition>;
const MASK_EDGE_IMAGE = Object.fromEntries(PHYSICAL_EDGES.map((direction) => [direction, `linear-gradient(to ${direction}, var(--T-mask-${direction}-1-color) var(--T-mask-${direction}-1-position), var(--T-mask-${direction}-9-color) var(--T-mask-${direction}-9-position))`])) as Record<PhysicalEdge, string>;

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

function maskEdgeStop(edge: MaskEdge, index: MaskEdgeStopIndex, value: string, theme: Theme, field?: MaskStopField): (CSSValueInput | string)[] | undefined {
  const resolved = field == null ? resolveInferredMaskStop(value, theme) : resolveExplicitMaskStop(field, value, theme);
  if (resolved == null) return;
  const [resolvedField, resolvedValue] = resolved;
  const definition = MASK_EDGE_DEFINITIONS[edge];
  const css: CSSObject = { ...BASE_MASK_IMAGE };
  for (const direction of definition.directions) {
    css[`--T-mask-${direction}`] = MASK_EDGE_IMAGE[direction];
    css[`--T-mask-${direction}-${index}-${resolvedField}`] = resolvedValue;
  }
  return [css, ...definition.properties];
}

const indexedEdgeStop: DynamicMatcher<Theme> = ([, edge, index, field, value], { theme }) => maskEdgeStop(edge as MaskEdge, index as MaskEdgeStopIndex, value, theme, field as MaskStopField);
const legacyEdgeStop: DynamicMatcher<Theme> = ([, edge, endpoint, value], { theme }) => maskEdgeStop(edge as MaskEdge, endpoint === "from" ? "1" : "9", value, theme);

export const masking: Rule<Theme>[] = [
  ...makeStaticRules("mask-clip", constants.maskClipValues, { valueMap: { ...boxMap, none: "no-clip" } }),
  ...makeStaticRules("mask-origin", constants.maskOriginValues, { valueMap: boxMap }),
  ...makeStaticRules("mask-repeat", constants.maskRepeatValues, { valueMap: repeatMap }),
  ...makeStaticRules("mask-type", constants.maskTypeValues),
  ...makeStaticRules("mask-mode", constants.maskModeValues, { valueMap: { match: "match-source" } }),
  ...makeStaticRules("mask-composite", constants.maskCompositeValues),
  ...makeStaticRules("mask-size", constants.maskSizeValues, { valueMap: { full: "100%" } }),
  ...makeStaticRules("mask-position", constants.backgroundPositionValues, { valueMap: placementMap }),
  ...makeStaticRules("mask-image", constants.maskImageValues),
  [/^mask-(x|y|t|b|l|r)-([19])-(color|position):(.+)$/, indexedEdgeStop, { autocomplete: ["mask-(x|y|t|b|l|r)-(1|9)-color:$colors", "mask-(x|y|t|b|l|r)-(1|9)-position:(0%|50%|100%|24px)", "mask-(x|y|t|b|l|r)-(1|9)-position:[]"] }],
  [/^mask-(x|y|t|b|l|r)-(from|to):(.+)$/, legacyEdgeStop],
  [/^clip-path:(.+)$/, ([, value]) => ({ "clip-path": h.bracket.cssvar.none.global(value) }), { autocomplete: ["clip-path:none", "clip-path:[]"] }],
  [/^mask-clip:(.+)$/, ([, value]) => ({ "mask-clip": h.bracket.cssvar.global(value) }), { autocomplete: "mask-clip:[]" }],
  [/^mask-origin:(.+)$/, ([, value]) => ({ "mask-origin": h.bracket.cssvar.global(value) }), { autocomplete: "mask-origin:[]" }],
  [/^mask-repeat:(.+)$/, ([, value]) => ({ "mask-repeat": h.bracket.cssvar.global(value) }), { autocomplete: "mask-repeat:[]" }],
  [/^mask-type:(.+)$/, ([, value]) => ({ "mask-type": h.bracket.cssvar.global(value) }), { autocomplete: "mask-type:[]" }],
  [/^mask-mode:(.+)$/, ([, value]) => ({ "mask-mode": h.bracket.cssvar.global(value) }), { autocomplete: "mask-mode:[]" }],
  [/^mask-composite:(.+)$/, ([, value]) => ({ "mask-composite": h.bracket.cssvar.global(value) }), { autocomplete: "mask-composite:[]" }],
  [/^mask-size:(.+)$/, ([, value]) => ({ "mask-size": h.bracket.cssvar.global.rem(value) }), { autocomplete: "mask-size:[]" }],
  [/^mask-position:(.+)$/, ([, value]) => ({ "mask-position": h.bracket.cssvar.global.rem(value) }), { autocomplete: "mask-position:[]" }],
  [/^mask-image:(.+)$/, ([, value]) => ({ "mask-image": h.bracket.cssvar.global(value) }), { autocomplete: "mask-image:[]" }],
];
