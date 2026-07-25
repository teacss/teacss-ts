import type { ConflictAtoms, ConflictMeta } from "@teacss/classes";
import { type DirectionConflictSide, type DirectionKey, directionConflictMap, directionKeys, radiusConflictKeys, radiusCornersForConflict } from "./helpers/mappings";
import {
  backdropFilterComponentAtoms,
  borderImageAtoms,
  filterComponentAtoms,
  positionAtoms,
  rawTransformAtoms,
  scaleXAtom,
  scaleYAtom,
  scaleZAtom,
  scrollbarColorAtoms,
  shadowInsetOutlineWidthAtom,
  shadowOutlineWidthAtom,
  shadowValueAtom,
  standardAtom,
  transitionAtoms,
  translateXAtom,
  translateYAtom,
  translateZAtom,
} from "./merge/vocabulary";

type Overlaps = Record<string, string[]>;
const sameAtom = Symbol("same conflict atom");
type OverlapDefinitions = Record<string, string | string[] | typeof sameAtom>;

/**
 * `sameAtom` and string aliases stay terse at the call site while the public
 * metadata retains the historical array shape.
 */
function defineOverlaps(definitions: OverlapDefinitions): Overlaps {
  for (const prefix of Object.keys(definitions)) {
    const atoms = definitions[prefix];
    if (atoms === sameAtom) definitions[prefix] = [prefix];
    else if (typeof atoms === "string") definitions[prefix] = [atoms];
  }
  return definitions as Overlaps;
}

function sideAtoms(family: string, sides: readonly DirectionConflictSide[]): string[] {
  return sides.map((side) => `${family}-${side}`);
}

function spacingAtoms(family: string): string[] {
  return sideAtoms(family, directionConflictMap[""]);
}

function prefixDirection(prefix: string, direction: string): string {
  return direction ? `${prefix}-${direction}` : prefix;
}

function directional(prefixFor: (direction: DirectionKey) => string, family: string): Overlaps {
  const out: Overlaps = {};
  for (const key of directionKeys) out[prefixFor(key)] = sideAtoms(family, directionConflictMap[key]);
  return out;
}

function spacingBox(prefix: string, family: string): Overlaps {
  return directional((direction) => prefixDirection(prefix, direction), family);
}

function borderLonghand(kind: "width" | "style" | "color"): Overlaps {
  return directional((direction) => `${prefixDirection("border", direction)}-${kind}`, `border-${kind}`);
}

const borderShorthandKinds = ["width", "style", "color"] as const;

function borderShorthand(): Overlaps {
  const out: Overlaps = {};
  for (const key of directionKeys) {
    const atoms = borderShorthandKinds.flatMap((kind) => sideAtoms(`border-${kind}`, directionConflictMap[key]));
    if (key === "") atoms.push(...borderImageAtoms);
    out[prefixDirection("border", key)] = atoms;
  }
  return out;
}

const allRadiusCorners = ["top-left", "top-right", "bottom-right", "bottom-left", "start-start", "start-end", "end-start", "end-end"];

function radiusAndCornerOverlaps(): [Overlaps, Overlaps, Overlaps] {
  const radii: Overlaps = {};
  const shapes: Overlaps = {};
  const corners: Overlaps = {};
  for (const key of radiusConflictKeys) {
    const source = key === "" ? allRadiusCorners : radiusCornersForConflict(key);
    const radiusAtoms = source.map((corner) => `border-${corner}-radius`);
    const shapeAtoms = source.map((corner) => `corner-${corner}-shape`);
    const corner = prefixDirection("corner", key);
    radii[prefixDirection("radius", key)] = radiusAtoms;
    shapes[`${corner}-shape`] = shapeAtoms;
    corners[corner] = [...radiusAtoms, ...shapeAtoms];
  }
  return [radii, shapes, corners];
}

const [radiusOverlaps, cornerShapeOverlaps, cornerOverlaps] = radiusAndCornerOverlaps();

function size(prefix: "" | "min-" | "max-", atomPrefix: "" | "min-" | "max-"): Overlaps {
  return {
    [`${prefix}w`]: [`${atomPrefix}width`],
    [`${prefix}h`]: [`${atomPrefix}height`],
    [`${prefix}inline-size`]: [`${atomPrefix}inline-size`],
    [`${prefix}block-size`]: [`${atomPrefix}block-size`],
  };
}

const axisPropertyKeys = ["x", "y", "a", "c"] as const;
const axisPropertyPart = {
  x: "x",
  y: "y",
  a: "inline",
  c: "block",
} as const;
type AxisPropertyKey = (typeof axisPropertyKeys)[number];

function axisPropertyAtoms(property: string, keys: readonly AxisPropertyKey[]): string[] {
  return keys.map((key) => `${property}-${axisPropertyPart[key]}`);
}

function axisPropertyOverlaps(prefix: string, property: string, rootKeys: readonly AxisPropertyKey[] = axisPropertyKeys): Overlaps {
  const out: Overlaps = { [prefix]: axisPropertyAtoms(property, rootKeys) };
  for (const key of axisPropertyKeys) out[`${prefix}-${key}`] = [`${property}-${axisPropertyPart[key]}`];
  return out;
}

const flexAtoms = ["flex-grow", "flex-shrink", "flex-basis"];
const columnAtoms = ["column-width", "column-count"];
const overflowAtoms = axisPropertyAtoms("overflow", ["x", "y", "c", "a"]);
const textWrapAtoms = ["text-wrap-mode", "text-wrap-style"];
const whiteSpaceAtoms = ["white-space-collapse", "text-wrap-mode", "white-space-trim"];
const screenReaderAtoms = ["position", "position-anchor", "width", "height", ...spacingAtoms("padding"), ...spacingAtoms("margin"), ...overflowAtoms, "clip", ...whiteSpaceAtoms, ...sideAtoms("border-width", directionConflictMap[""])];
const animationAtoms = ["animation-name", "animation-duration", "animation-timing-function", "animation-delay", "animation-iteration-count", "animation-direction", "animation-fill-mode", "animation-play-state", "animation-composition", "animation-timeline", "animation-range-start", "animation-range-end"];
const positionTryAtoms = ["position-try-order", "position-try-fallbacks"];
const textSpacingAtoms = ["text-spacing-trim", "text-autospace"];
const verticalAlignAtoms = ["baseline-source", "alignment-baseline", "baseline-shift"];

const insetRootSides: readonly DirectionConflictSide[] = ["inline-start", "inline-end", "block-start", "block-end", "top", "right", "bottom", "left"];

function insetAtom(side: DirectionConflictSide): string {
  return side === "top" || side === "right" || side === "bottom" || side === "left" ? side : `inset-${side}`;
}

function insetOverlaps(): Overlaps {
  const out: Overlaps = {};
  for (const key of directionKeys) {
    const sides = key === "" ? insetRootSides : directionConflictMap[key];
    out[prefixDirection("i", key)] = sides.map(insetAtom);
  }
  return out;
}

const ruleAxes = ["column", "row"] as const;
const ruleShorthandFacets = ["width", "style", "color"] as const;
const ruleLonghandFacetProperty = {
  break: "break",
  color: "color",
  inset: "inset",
  style: "style",
  vis: "visibility-items",
  width: "width",
} as const;
type RuleAxis = (typeof ruleAxes)[number];
type RuleLonghandFacet = keyof typeof ruleLonghandFacetProperty;

function ruleProperty(axis: RuleAxis, facet: RuleLonghandFacet): string {
  return `${axis}-rule-${ruleLonghandFacetProperty[facet]}`;
}

function ruleAxisAtoms(axis: RuleAxis): string[] {
  return ruleShorthandFacets.map((facet) => ruleProperty(axis, facet));
}

function ruleFacetAtoms(facet: RuleLonghandFacet): string[] {
  return ruleAxes.map((axis) => ruleProperty(axis, facet));
}

function ruleFacetOverlaps(): Overlaps {
  const out: Overlaps = {};
  for (const facet of Object.keys(ruleLonghandFacetProperty) as RuleLonghandFacet[]) {
    out[`rule-${facet}`] = ruleFacetAtoms(facet);
    for (const axis of ruleAxes) out[`rule-${axis}-${facet}`] = [ruleProperty(axis, facet)];
  }
  return out;
}

const columnRuleAtoms = ruleAxisAtoms("column");
const rowRuleAtoms = ruleAxisAtoms("row");
const ruleAtoms = [...columnRuleAtoms, ...rowRuleAtoms];

const overlaps = defineOverlaps({
  // Layout
  d: "display",
  "box-sizing": sameAtom,
  position: [...positionAtoms],
  "position-anchor": sameAtom,
  vis: "visibility",
  flex: flexAtoms,
  "flex-grow": sameAtom,
  "flex-shrink": sameAtom,
  "flex-basis": sameAtom,
  "flex-direction": sameAtom,
  "flex-wrap": sameAtom,
  "border-collapse": sameAtom,

  ...spacingBox("p", "padding"),
  ...spacingBox("m", "margin"),
  ...directional((direction) => (direction ? `scroll-m-${direction}` : "scroll-m"), "scroll-margin"),
  ...directional((direction) => (direction ? `scroll-p-${direction}` : "scroll-p"), "scroll-padding"),

  ...size("", ""),
  ...size("min-", "min-"),
  ...size("max-", "max-"),
  "min-intrinsic-sizing": sameAtom,
  "interpolate-size": sameAtom,
  ...insetOverlaps(),

  gap: ["column-gap", "row-gap"],
  "gap-column": "column-gap",
  "gap-row": "row-gap",
  rule: ruleAtoms,
  "rule-column": columnRuleAtoms,
  "rule-row": rowRuleAtoms,
  "rule-overlap": sameAtom,
  ...ruleFacetOverlaps(),
  "place-content": ["align-content", "justify-content"],
  "align-content": sameAtom,
  "justify-content": sameAtom,
  "place-items": ["align-items", "justify-items"],
  "align-items": sameAtom,
  "justify-items": sameAtom,
  "place-self": ["align-self", "justify-self"],
  "align-self": sameAtom,
  "justify-self": sameAtom,

  "grid-columns": "grid-template-columns",
  "grid-rows": "grid-template-rows",
  "grid-column": ["grid-column-start", "grid-column-end"],
  "grid-column-span": ["grid-column-start", "grid-column-end"],
  "grid-column-start": sameAtom,
  "grid-column-end": sameAtom,
  "grid-row": ["grid-row-start", "grid-row-end"],
  "grid-row-span": ["grid-row-start", "grid-row-end"],
  "grid-row-start": sameAtom,
  "grid-row-end": sameAtom,
  "grid-area": ["grid-row-start", "grid-column-start", "grid-row-end", "grid-column-end"],

  columns: columnAtoms,
  "column-count": sameAtom,
  "column-width": sameAtom,
  "column-fill": sameAtom,
  page: sameAtom,
  orphans: sameAtom,
  widows: sameAtom,
  reset: standardAtom("reset"),
  "shape-inside": sameAtom,
  "border-boundary": sameAtom,
  "wrap-flow": sameAtom,
  "wrap-through": sameAtom,

  "bg-position": "background-position",
  ...axisPropertyOverlaps("overflow", "overflow", ["x", "y", "c", "a"]),
  ...directional((direction) => (direction ? `overflow-m-${direction}` : "overflow-m"), "overflow-clip-margin"),
  ...axisPropertyOverlaps("overscroll", "overscroll-behavior", ["x", "y", "c", "a"]),
  "scroll-marker-group": sameAtom,
  "scroll-target-group": sameAtom,
  "scroll-initial-target": sameAtom,
  "marker-side": sameAtom,
  "string-set": sameAtom,
  "bookmark-level": sameAtom,
  "bookmark-label": sameAtom,
  "bookmark-state": sameAtom,
  running: sameAtom,
  "footnote-display": sameAtom,
  "footnote-policy": sameAtom,

  // Typography
  "line-clamp": ["-webkit-line-clamp", ...overflowAtoms, "display", "-webkit-box-orient"],
  sr: screenReaderAtoms,
  "text-overflow": sameAtom,
  "text-wrap": textWrapAtoms,
  "text-wrap-mode": sameAtom,
  "text-wrap-style": sameAtom,
  "text-align": ["text-align-all", "text-align-last"],
  "text-align-all": sameAtom,
  "text-align-last": sameAtom,
  "text-group-align": sameAtom,
  "text-justify": sameAtom,
  "text-autospace": sameAtom,
  "text-spacing-trim": sameAtom,
  "text-spacing": textSpacingAtoms,
  "white-space": whiteSpaceAtoms,
  "white-space-collapse": sameAtom,
  "white-space-trim": sameAtom,
  "word-space-transform": sameAtom,
  "line-padding": sameAtom,
  "vertical-align": verticalAlignAtoms,
  "dominant-baseline": sameAtom,
  "baseline-source": sameAtom,
  "alignment-baseline": sameAtom,
  "baseline-shift": sameAtom,
  "line-fit-edge": sameAtom,
  "line-grid": sameAtom,
  "line-snap": sameAtom,
  "box-snap": sameAtom,
  "block-step": ["block-step-size", "block-step-insert", "block-step-align", "block-step-round"],
  "block-step-size": sameAtom,
  "block-step-insert": sameAtom,
  "block-step-align": sameAtom,
  "block-step-round": sameAtom,
  "line-height-step": sameAtom,
  "text-box-trim": sameAtom,
  "text-box-edge": sameAtom,
  "inline-sizing": sameAtom,
  "initial-letter": sameAtom,
  "initial-letter-align": sameAtom,
  "initial-letter-wrap": sameAtom,
  "wrap-before": sameAtom,
  "wrap-after": sameAtom,
  "wrap-inside": sameAtom,
  "hyphenate-limit-zone": sameAtom,
  "hyphenate-limit-chars": sameAtom,
  "hyphenate-limit-lines": sameAtom,
  "hyphenate-limit-last": sameAtom,
  "unicode-bidi": sameAtom,
  "ruby-position": sameAtom,
  "ruby-merge": sameAtom,
  "ruby-align": sameAtom,
  "ruby-overhang": sameAtom,

  "font-stretch": sameAtom,
  "font-language-override": sameAtom,
  "font-palette": sameAtom,
  "font-synthesis-weight": sameAtom,
  "font-synthesis-style": sameAtom,
  "font-synthesis-small-caps": sameAtom,
  "font-variant-caps": sameAtom,
  "font-variant-emoji": sameAtom,
  "font-variant-ligatures": sameAtom,
  "font-variant-numeric": sameAtom,
  "font-variant-east-asian": sameAtom,
  "font-variant-alternates": sameAtom,
  "font-variant-position": sameAtom,
  "text-stroke": ["-webkit-text-stroke-width", "-webkit-text-stroke-color"],
  "text-stroke-width": "-webkit-text-stroke-width",
  "text-stroke-color": "-webkit-text-stroke-color",
  "underline-position": "text-underline-position",
  "decoration-skip-box": "text-decoration-skip-box",
  "decoration-skip-self": "text-decoration-skip-self",
  "decoration-skip-spaces": "text-decoration-skip-spaces",
  "decoration-skip-ink": "text-decoration-skip-ink",
  "text-emphasis": ["text-emphasis-style", "text-emphasis-color"],
  "text-emphasis-style": sameAtom,
  "text-emphasis-color": sameAtom,
  "text-emphasis-position": sameAtom,
  "text-emphasis-skip": sameAtom,
  "fill-color": "fill",
  "stroke-color": "stroke",

  // Visual
  ...borderLonghand("width"),
  ...borderLonghand("style"),
  ...borderLonghand("color"),
  ...borderShorthand(),
  ...radiusOverlaps,
  ...cornerShapeOverlaps,
  ...cornerOverlaps,
  "border-shape": sameAtom,
  outline: ["outline-width", "outline-style", "outline-color"],
  "outline-width": sameAtom,
  "outline-style": sameAtom,
  "outline-color": sameAtom,
  "border-image": [...borderImageAtoms],
  "border-image-source": sameAtom,
  "border-image-slice": sameAtom,
  "border-image-width": sameAtom,
  "border-image-outset": sameAtom,
  "border-repeat": "border-image-repeat",
  "border-spacing": ["border-spacing-x", "border-spacing-y"],
  "border-spacing-x": sameAtom,
  "border-spacing-y": sameAtom,
  "divide-x-width": sameAtom,
  "divide-y-width": sameAtom,
  "scrollbar-color": Object.values(scrollbarColorAtoms),
  ...scrollbarColorAtoms,

  filter: Object.values(filterComponentAtoms),
  "backdrop-filter": Object.values(backdropFilterComponentAtoms),
  ...filterComponentAtoms,
  ...backdropFilterComponentAtoms,

  shadow: shadowValueAtom,
  "inset-shadow": shadowValueAtom,
  "shadow-outline-width": [shadowValueAtom, shadowOutlineWidthAtom],
  "inset-shadow-outline-width": [shadowValueAtom, shadowInsetOutlineWidthAtom],

  translate: translateXAtom,
  "translate-x": translateXAtom,
  "translate-y": translateYAtom,
  "translate-z": translateZAtom,
  scale: [scaleXAtom, scaleYAtom],
  "scale-x": scaleXAtom,
  "scale-y": scaleYAtom,
  "scale-z": scaleZAtom,
  transform: ["transform", ...Object.values(rawTransformAtoms)],
  ...rawTransformAtoms,

  transition: [...transitionAtoms],
  "transition-behavior": sameAtom,
  "transition-property": sameAtom,
  "transition-duration": sameAtom,
  "transition-delay": sameAtom,
  "transition-timing": "transition-timing-function",
  animation: animationAtoms,
  "animation-name": sameAtom,
  "animation-duration": sameAtom,
  "animation-delay": sameAtom,
  "animation-timing": "animation-timing-function",
  "animation-iteration": "animation-iteration-count",
  "animation-direction": sameAtom,
  "animation-fill": "animation-fill-mode",
  "animation-play": "animation-play-state",
  "animation-composition": sameAtom,
  "animation-timeline": sameAtom,
  "animation-range-start": sameAtom,
  "animation-range-end": sameAtom,

  // Interaction
  "anchor-scope": sameAtom,
  "position-try": positionTryAtoms,
  "position-vis": "position-visibility",
  "reading-flow": sameAtom,
  "reading-order": sameAtom,

  "scroll-timeline-name": sameAtom,
  "scroll-timeline-axis": sameAtom,
  "timeline-scope": sameAtom,
  "view-timeline-name": sameAtom,
  "view-timeline-axis": sameAtom,
  "caret-animation": sameAtom,
  interactivity: sameAtom,
  "interest-delay-start": sameAtom,
  "interest-delay-end": sameAtom,
  "nav-up": sameAtom,
  "nav-right": sameAtom,
  "nav-down": sameAtom,
  "nav-left": sameAtom,
  "window-drag": sameAtom,
  "spatial-nav-contain": "spatial-navigation-contain",
  "spatial-nav-action": "spatial-navigation-action",
  "spatial-nav-function": "spatial-navigation-function",
  "dynamic-range-limit": sameAtom,
  "image-resolution": sameAtom,
  "view-transition-class": sameAtom,
  "view-transition-group": sameAtom,
  "view-transition-scope": sameAtom,

  "marker-start": sameAtom,
  "marker-mid": sameAtom,
  "marker-end": sameAtom,

  "pause-before": sameAtom,
  "pause-after": sameAtom,
  "rest-before": sameAtom,
  "rest-after": sameAtom,
  "cue-before": sameAtom,
  "cue-after": sameAtom,
  speak: sameAtom,
  "voice-balance": sameAtom,
  "voice-duration": sameAtom,
  "voice-family": sameAtom,
  "voice-pitch": sameAtom,
  "voice-range": sameAtom,
  "voice-rate": sameAtom,
  "voice-stress": sameAtom,
  "voice-volume": sameAtom,

  "contain-intrinsic-w": "contain-intrinsic-width",
  "contain-intrinsic-h": "contain-intrinsic-height",
  "contain-intrinsic-inline-size": sameAtom,
  "contain-intrinsic-block-size": sameAtom,
});

const keywords: Record<string, ConflictAtoms> = {
  static: positionAtoms,
  relative: positionAtoms,
  absolute: positionAtoms,
  fixed: positionAtoms,
  sticky: positionAtoms,
  "divide-x": "divide-x-width",
  "divide-y": "divide-y-width",
  "backdrop-grayscale": backdropFilterComponentAtoms["backdrop-grayscale"],
  "backdrop-invert": backdropFilterComponentAtoms["backdrop-invert"],
  "backdrop-sepia": backdropFilterComponentAtoms["backdrop-sepia"],
};

export const conflicts: ConflictMeta = { keywords, overlaps };
