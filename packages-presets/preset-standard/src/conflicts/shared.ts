import { type DirectionConflictSide, type DirectionKey, directionConflictMap, directionKeys, radiusConflictKeys, radiusCornersForConflict } from "../helpers/mappings";
import { standardAtom } from "./atoms";

export type Overlaps = Record<string, string[]>;

function sideAtoms(family: string, sides: readonly DirectionConflictSide[]): string[] {
  return sides.map((side) => `${family}-${side}`);
}

function spacingAtoms(family: string): string[] {
  return sideAtoms(family, directionConflictMap[""]);
}

function prefixDirection(prefix: string, direction: string): string {
  return direction ? `${prefix}-${direction}` : prefix;
}

export function directional(prefixFor: (direction: DirectionKey) => string, family: string): Overlaps {
  const out: Overlaps = {};
  for (const key of directionKeys) out[prefixFor(key)] = sideAtoms(family, directionConflictMap[key]);
  return out;
}

export function spacingBox(prefix: string, family: string): Overlaps {
  return directional((direction) => prefixDirection(prefix, direction), family);
}

export function borderLonghand(kind: "width" | "style" | "color"): Overlaps {
  return directional((direction) => `${prefixDirection("border", direction)}-${kind}`, `border-${kind}`);
}

const borderShorthandKinds = ["width", "style", "color"] as const;

export function borderShorthand(): Overlaps {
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

export const [radiusOverlaps, cornerShapeOverlaps, cornerOverlaps] = radiusAndCornerOverlaps();

export function size(prefix: "" | "min-" | "max-", atomPrefix: "" | "min-" | "max-"): Overlaps {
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

export function axisPropertyOverlaps(prefix: string, property: string, rootKeys: readonly AxisPropertyKey[] = axisPropertyKeys): Overlaps {
  const out: Overlaps = { [prefix]: axisPropertyAtoms(property, rootKeys) };
  for (const key of axisPropertyKeys) out[`${prefix}-${key}`] = [`${property}-${axisPropertyPart[key]}`];
  return out;
}

export const borderImageAtoms = ["border-image-source", "border-image-slice", "border-image-width", "border-image-outset", "border-image-repeat"];
export const scrollbarThumbAtom = standardAtom("scrollbar-color", "thumb");
export const scrollbarTrackAtom = standardAtom("scrollbar-color", "track");
export const flexAtoms = ["flex-grow", "flex-shrink", "flex-basis"];
export const columnAtoms = ["column-width", "column-count"];
export const overflowAtoms = axisPropertyAtoms("overflow", ["x", "y", "c", "a"]);
export const textWrapAtoms = ["text-wrap-mode", "text-wrap-style"];
export const whiteSpaceAtoms = ["white-space-collapse", "text-wrap-mode", "white-space-trim"];
export const screenReaderAtoms = ["position", "position-anchor", "width", "height", ...spacingAtoms("padding"), ...spacingAtoms("margin"), ...overflowAtoms, "clip", ...whiteSpaceAtoms, ...sideAtoms("border-width", directionConflictMap[""])];
export const transitionAtoms = ["transition-property", "transition-timing-function", "transition-duration"];
export const animationAtoms = ["animation-name", "animation-duration", "animation-timing-function", "animation-delay", "animation-iteration-count", "animation-direction", "animation-fill-mode", "animation-play-state", "animation-composition", "animation-timeline", "animation-range-start", "animation-range-end"];
export const transformFunctionAtoms = ["transform", standardAtom("transform", "rotate-x"), standardAtom("transform", "rotate-y"), standardAtom("transform", "rotate-z"), standardAtom("transform", "skew"), standardAtom("transform", "skew-x"), standardAtom("transform", "skew-y")];
export const positionTryAtoms = ["position-try-order", "position-try-fallbacks"];
export const textSpacingAtoms = ["text-spacing-trim", "text-autospace"];
export const verticalAlignAtoms = ["baseline-source", "alignment-baseline", "baseline-shift"];

const insetRootSides: readonly DirectionConflictSide[] = ["inline-start", "inline-end", "block-start", "block-end", "top", "right", "bottom", "left"];

function insetAtom(side: DirectionConflictSide): string {
  return side === "top" || side === "right" || side === "bottom" || side === "left" ? side : `inset-${side}`;
}

export function insetOverlaps(): Overlaps {
  const out: Overlaps = {};
  for (const key of directionKeys) {
    const sides = key === "" ? insetRootSides : directionConflictMap[key];
    out[prefixDirection("i", key)] = sides.map(insetAtom);
  }
  return out;
}

export const filterComponentAtoms = {
  blur: standardAtom("filter", "blur"),
  brightness: standardAtom("filter", "brightness"),
  contrast: standardAtom("filter", "contrast"),
  grayscale: standardAtom("filter", "grayscale"),
  "hue-rotate": standardAtom("filter", "hue-rotate"),
  invert: standardAtom("filter", "invert"),
  "filter-opacity": standardAtom("filter", "opacity"),
  saturate: standardAtom("filter", "saturate"),
  sepia: standardAtom("filter", "sepia"),
  "drop-shadow": standardAtom("filter", "drop-shadow"),
} as const;

export const backdropComponentAtoms = {
  "backdrop-blur": standardAtom("backdrop-filter", "blur"),
  "backdrop-brightness": standardAtom("backdrop-filter", "brightness"),
  "backdrop-contrast": standardAtom("backdrop-filter", "contrast"),
  "backdrop-grayscale": standardAtom("backdrop-filter", "grayscale"),
  "backdrop-hue-rotate": standardAtom("backdrop-filter", "hue-rotate"),
  "backdrop-invert": standardAtom("backdrop-filter", "invert"),
  "backdrop-opacity": standardAtom("backdrop-filter", "opacity"),
  "backdrop-saturate": standardAtom("backdrop-filter", "saturate"),
  "backdrop-sepia": standardAtom("backdrop-filter", "sepia"),
} as const;

export const filterComponentAtomList = Object.values(filterComponentAtoms);
export const backdropComponentAtomList = Object.values(backdropComponentAtoms);
export const shadowValueAtom = standardAtom("shadow", "value");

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

export function ruleFacetOverlaps(): Overlaps {
  const out: Overlaps = {};
  for (const facet of Object.keys(ruleLonghandFacetProperty) as RuleLonghandFacet[]) {
    out[`rule-${facet}`] = ruleFacetAtoms(facet);
    for (const axis of ruleAxes) out[`rule-${axis}-${facet}`] = [ruleProperty(axis, facet)];
  }
  return out;
}

export const columnRuleAtoms = ruleAxisAtoms("column");
export const rowRuleAtoms = ruleAxisAtoms("row");
export const ruleAtoms = [...columnRuleAtoms, ...rowRuleAtoms];
