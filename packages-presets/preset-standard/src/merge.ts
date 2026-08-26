import { type ConflictAtoms, type ConflictMeta, createMerger, type Merger, type MergerPlugin, MergerProtocolError, type MergerTokenOccurrence, type MergerTokenView, type ResolveVerdict } from "@teacss/classes";
import { getOwn } from "@teacss/rule-helpers";
import { type DirectionConflictSide, type DirectionKey, directionConflictMap, directionKeys, radiusConflictKeys, radiusCornersForConflict } from "./helpers/mappings";

// Shared merge vocabulary

const STANDARD_ATOM_PREFIX = "@teacss/preset-standard:";

function standardAtom(...parts: string[]): string {
  return `${STANDARD_ATOM_PREFIX}${parts.join(":")}`;
}

function atomGroup(...atoms: string[]): readonly string[] {
  return Object.freeze(atoms);
}

function nullRecord<Value>(entries: Record<string, Value>): Readonly<Record<string, Value>> {
  return Object.freeze(Object.assign(Object.create(null), entries));
}

const borderImageAtoms = ["border-image-source", "border-image-slice", "border-image-width", "border-image-outset", "border-image-repeat"] as const;
const transitionShorthandAtoms = atomGroup("transition-property", "transition-timing-function", "transition-duration", "transition-delay", "transition-behavior");
const positionAtoms = atomGroup("position", "position-anchor");

const filterComponentAtoms = {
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

const backdropFilterComponentAtoms = {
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

const scrollbarColorAtoms = {
  "scrollbar-thumb": standardAtom("scrollbar-color", "thumb"),
  "scrollbar-track": standardAtom("scrollbar-color", "track"),
} as const;

const rawTransformAtoms = {
  "rotate-x": standardAtom("transform", "rotate-x"),
  "rotate-y": standardAtom("transform", "rotate-y"),
  "rotate-z": standardAtom("transform", "rotate-z"),
  skew: standardAtom("transform", "skew"),
  "skew-x": standardAtom("transform", "skew-x"),
  "skew-y": standardAtom("transform", "skew-y"),
} as const;

const filterComponentPrefixes = new Set(Object.keys(filterComponentAtoms));
const backdropFilterComponentPrefixes = new Set(Object.keys(backdropFilterComponentAtoms));
const scrollbarColorHalfPrefixes = new Set(Object.keys(scrollbarColorAtoms));
const shadowComposerPrefixes = new Set(["shadow", "inset-shadow", "shadow-outline-width", "inset-shadow-outline-width"]);
const shadowFamilyPrefixes = new Set(["box-shadow", ...shadowComposerPrefixes]);
const borderSpacingFamilyPrefixes = new Set(["border-spacing", "border-spacing-x", "border-spacing-y"]);
const sequenceFinalizerPrefixes = new Set(["filter", ...filterComponentPrefixes, "backdrop-filter", ...backdropFilterComponentPrefixes, "scrollbar-color", ...scrollbarColorHalfPrefixes, ...shadowFamilyPrefixes]);

type ResolverFamily = "shadow" | "filter" | "scrollbar" | "border-spacing" | "individual-transform" | "raw-transform" | "gradient-stop" | "image";

function resolverIndex(groups: readonly (readonly [ResolverFamily, Iterable<string>])[]): Readonly<Record<string, ResolverFamily>> {
  const index: Record<string, ResolverFamily> = Object.create(null);
  for (const [family, prefixes] of groups) {
    for (const prefix of prefixes) index[prefix] = family;
  }
  return Object.freeze(index);
}

const resolverFamilies = resolverIndex([
  ["shadow", shadowFamilyPrefixes],
  ["filter", ["filter", ...filterComponentPrefixes, "backdrop-filter", ...backdropFilterComponentPrefixes]],
  ["scrollbar", ["scrollbar-color", ...scrollbarColorHalfPrefixes]],
  ["border-spacing", borderSpacingFamilyPrefixes],
  ["individual-transform", ["translate", "translate-x", "translate-y", "translate-z", "scale", "scale-x", "scale-y", "scale-z"]],
  ["raw-transform", ["transform", ...Object.keys(rawTransformAtoms)]],
  ["image", ["bg-image", "bg-g", "border-image", "border-image-source", "border-g", "mask-image", "mask-g", "mask-g-linear", "mask-g-radial", "mask-g-conic"]],
]);

function isGradientDetailCandidate(prefix: string): boolean {
  const first = prefix[0];
  if (first === "g") return prefix[1] === "-";
  if (first === "b") return prefix[1] === "g" ? prefix.startsWith("bg-g-") : prefix.startsWith("border-g-");
  return first === "m" && prefix.startsWith("mask-g-");
}

function isMaskEdgeCandidate(prefix: string): boolean {
  return prefix[0] === "m" && prefix[1] === "a" && prefix[2] === "s" && prefix[3] === "k" && prefix[4] === "-" && "xytblr".includes(prefix[5] ?? "") && prefix[6] === "-";
}

function resolverFamily(prefix: string): ResolverFamily | null {
  const family = resolverFamilies[prefix];
  if (family != null) return family;
  if (isMaskEdgeCandidate(prefix)) return "image";
  return isGradientDetailCandidate(prefix) ? "gradient-stop" : null;
}

const standardResolverFamily = (token: MergerTokenView): ResolverFamily | null => resolverFamily(token.prefix);

const maskEdgeSides: Readonly<Record<string, readonly string[]>> = {
  x: ["left", "right"],
  y: ["top", "bottom"],
  t: ["top"],
  b: ["bottom"],
  l: ["left"],
  r: ["right"],
};

const gradientStopPattern = /^(?:mask-g-(linear|radial|conic)|(?:(bg|border|mask)-)?g)-([1-9])(?:-(color|position|angle))?$/;
const maskEdgeStopPattern = /^mask-(x|y|t|b|l|r)-(1|9)-(color|position)$/;

const shadowLayerAtom = standardAtom("shadow", "outer");
const insetShadowLayerAtom = standardAtom("shadow", "inset");
const shadowOutlineLayerAtom = standardAtom("shadow", "outer-outline");
const insetShadowOutlineLayerAtom = standardAtom("shadow", "inset-outline");
const fullShadowFootprint = atomGroup(shadowLayerAtom, insetShadowLayerAtom, shadowOutlineLayerAtom, insetShadowOutlineLayerAtom);
const translateXAtom = standardAtom("translate", "x");
const translateYAtom = standardAtom("translate", "y");
const translateZAtom = standardAtom("translate", "z");
const translateXFootprint = atomGroup(translateXAtom);
const translateXYZFootprint = atomGroup(translateXAtom, translateYAtom, translateZAtom);
const scaleXAtom = standardAtom("scale", "x");
const scaleYAtom = standardAtom("scale", "y");
const scaleZAtom = standardAtom("scale", "z");
const scaleXFootprint = atomGroup(scaleXAtom);
const scaleXYZFootprint = atomGroup(scaleXAtom, scaleYAtom, scaleZAtom);
const maskGeneratedSourceAtom = standardAtom("gradient", "mask", "generated", "source");
const layoutShortcutGroup = atomGroup(standardAtom("shortcut", "layout"));
const transitionShortcutGroup = atomGroup(standardAtom("shortcut", "transition"));
const screenReaderShortcutGroup = atomGroup(standardAtom("shortcut", "screen-reader"));
const arrowShortcutGroup = atomGroup(standardAtom("shortcut", "arrow"));

const declarationGroups = nullRecord<readonly string[] | null>({
  "space-x": atomGroup(standardAtom("space", "x", "value")),
  "space-y": atomGroup(standardAtom("space", "y", "value")),
  "space-a": atomGroup(standardAtom("space", "a", "value")),
  "space-c": atomGroup(standardAtom("space", "c", "value")),
  "translate-x": translateXFootprint,
  "translate-y": atomGroup(translateYAtom),
  "translate-z": atomGroup(translateZAtom),
  "scale-x": scaleXFootprint,
  "scale-y": atomGroup(scaleYAtom),
  "scale-z": atomGroup(scaleZAtom),
  "bg-image": atomGroup("background-image"),
  "border-image": atomGroup(...borderImageAtoms),
  "border-image-source": atomGroup("border-image-source"),
  "mask-image": atomGroup("mask-image"),
  "mask-composite": atomGroup("mask-composite"),
  "bg-g": atomGroup("background-image", standardAtom("gradient", "bg", "source"), standardAtom("gradient", "bg", "type")),
  "border-g": atomGroup("border-image-source", standardAtom("gradient", "border", "source"), standardAtom("gradient", "border", "type")),
  "mask-g": atomGroup("mask-image", standardAtom("gradient", "mask", "source"), standardAtom("gradient", "mask", "type")),
  transition: transitionShorthandAtoms,
  translate: translateXYZFootprint,
  scale: scaleXYZFootprint,
  shadow: atomGroup(shadowLayerAtom),
  "inset-shadow": atomGroup(insetShadowLayerAtom),
  "shadow-outline-width": atomGroup(shadowOutlineLayerAtom),
  "inset-shadow-outline-width": atomGroup(insetShadowOutlineLayerAtom),
  "box-shadow": fullShadowFootprint,
});

const resetProfileGroup = atomGroup(standardAtom("reset"));

// One theme variant per element: a later `theme-<name>` replaces an earlier
// one, while direct utilities stay untouched — mirrors the reset profiles.
// Shape-driven like all merging: any bare kebab `theme-*` name joins, whether
// or not the entry declares it.
const themeVariantGroup = atomGroup(standardAtom("theme-variant"));
const themeVariantRE = /^theme-[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

const exactKeywordGroups = nullRecord({
  hstack: layoutShortcutGroup,
  vstack: layoutShortcutGroup,
  centered: layoutShortcutGroup,
  "inline-centered": layoutShortcutGroup,
  "transition-none": transitionShortcutGroup,
  "transition-all": transitionShortcutGroup,
  "transition-colors": transitionShortcutGroup,
  "transition-opacity": transitionShortcutGroup,
  "transition-shadow": transitionShortcutGroup,
  "transition-transform": transitionShortcutGroup,
  "sr-only": screenReaderShortcutGroup,
  "sr-visible": screenReaderShortcutGroup,
  // One mark per element: both families own the same `::after`, so a later
  // arrow replaces an earlier one instead of fighting it over that pseudo.
  "chevron-up": arrowShortcutGroup,
  "chevron-down": arrowShortcutGroup,
  "chevron-left": arrowShortcutGroup,
  "chevron-right": arrowShortcutGroup,
  "triangle-up": arrowShortcutGroup,
  "triangle-down": arrowShortcutGroup,
  "triangle-left": arrowShortcutGroup,
  "triangle-right": arrowShortcutGroup,
  // One reset profile per element: a later profile replaces an earlier one,
  // while direct utilities stay untouched so the cascade resolves them.
  "reset-heading": resetProfileGroup,
  "reset-list": resetProfileGroup,
  "reset-button": resetProfileGroup,
  "reset-select": resetProfileGroup,
  "reset-textarea": resetProfileGroup,
  "reset-input": resetProfileGroup,
  "reset-checkbox": resetProfileGroup,
  "reset-radio": resetProfileGroup,
  "space-x-reverse": atomGroup(standardAtom("space", "x", "reverse")),
  "space-y-reverse": atomGroup(standardAtom("space", "y", "reverse")),
  "space-a-reverse": atomGroup(standardAtom("space", "a", "reverse")),
  "space-c-reverse": atomGroup(standardAtom("space", "c", "reverse")),
  "mask-g-linear": atomGroup("mask-image", "mask-composite", maskGeneratedSourceAtom, standardAtom("gradient", "mask", "generated", "linear")),
  "mask-g-radial": atomGroup("mask-image", "mask-composite", maskGeneratedSourceAtom, standardAtom("gradient", "mask", "generated", "radial")),
  "mask-g-conic": atomGroup("mask-image", "mask-composite", maskGeneratedSourceAtom, standardAtom("gradient", "mask", "generated", "conic")),
});

function replacementVerdictByImportance(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict {
  return earlier.important && !later.important ? "later" : "earlier";
}

// Static conflict metadata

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
    radii[prefixDirection("rd", key)] = radiusAtoms;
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
  for (const key of axisPropertyKeys) out[`${prefix}-${axisPropertyPart[key]}`] = [`${property}-${axisPropertyPart[key]}`];
  return out;
}

const flexAtoms = ["flex-grow", "flex-shrink", "flex-basis"];
const columnAtoms = ["column-width", "column-count", "column-height", "column-wrap"];
const overflowAtoms = axisPropertyAtoms("overflow", ["x", "y", "c", "a"]);
const textWrapAtoms = ["text-wrap-mode", "text-wrap-style"];
const whiteSpaceAtoms = ["white-space-collapse", "text-wrap-mode", "white-space-trim"];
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

const ruleInsetKinds = ["cap", "junction"] as const;
const ruleInsetEnds = ["start", "end"] as const;
type RuleInsetKind = (typeof ruleInsetKinds)[number];
type RuleInsetEnd = (typeof ruleInsetEnds)[number];

function ruleInsetAtom(axis: RuleAxis, kind: RuleInsetKind, end: RuleInsetEnd): string {
  return `${axis}-rule-inset-${kind}-${end}`;
}

function ruleInsetAtoms(axes: readonly RuleAxis[], kinds: readonly RuleInsetKind[], ends: readonly RuleInsetEnd[]): string[] {
  return axes.flatMap((axis) => kinds.flatMap((kind) => ends.map((end) => ruleInsetAtom(axis, kind, end))));
}

function ruleInsetOverlaps(): Overlaps {
  const out: Overlaps = {
    "rule-inset": ruleInsetAtoms(ruleAxes, ruleInsetKinds, ruleInsetEnds),
  };

  for (const axis of ruleAxes) out[`rule-${axis}-inset`] = ruleInsetAtoms([axis], ruleInsetKinds, ruleInsetEnds);
  for (const kind of ruleInsetKinds) {
    out[`rule-inset-${kind}`] = ruleInsetAtoms(ruleAxes, [kind], ruleInsetEnds);
    for (const axis of ruleAxes) out[`rule-${axis}-inset-${kind}`] = ruleInsetAtoms([axis], [kind], ruleInsetEnds);
  }
  for (const end of ruleInsetEnds) {
    out[`rule-inset-${end}`] = ruleInsetAtoms(ruleAxes, ruleInsetKinds, [end]);
    for (const axis of ruleAxes) out[`rule-${axis}-inset-${end}`] = ruleInsetAtoms([axis], ruleInsetKinds, [end]);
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
  pos: [...positionAtoms],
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
  ...ruleInsetOverlaps(),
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
  "column-height": sameAtom,
  "column-wrap": sameAtom,
  "column-fill": sameAtom,
  page: sameAtom,
  orphans: sameAtom,
  widows: sameAtom,
  "shape-inside": sameAtom,
  "border-boundary": sameAtom,
  "wrap-flow": sameAtom,
  "wrap-through": sameAtom,

  "bg-position": "background-position",
  ...axisPropertyOverlaps("overflow", "overflow", ["x", "y", "c", "a"]),
  ...directional((direction) => (direction ? `overflow-m-${direction}` : "overflow-m"), "overflow-clip-margin"),
  ...axisPropertyOverlaps("overscroll-behavior", "overscroll-behavior", ["x", "y", "c", "a"]),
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

  "box-shadow": [...fullShadowFootprint],
  shadow: shadowLayerAtom,
  "inset-shadow": insetShadowLayerAtom,
  "shadow-outline-width": shadowOutlineLayerAtom,
  "inset-shadow-outline-width": insetShadowOutlineLayerAtom,

  translate: [...translateXYZFootprint],
  "translate-x": translateXAtom,
  "translate-y": translateYAtom,
  "translate-z": translateZAtom,
  scale: [...scaleXYZFootprint],
  "scale-x": scaleXAtom,
  "scale-y": scaleYAtom,
  "scale-z": scaleZAtom,
  transform: ["transform", ...Object.values(rawTransformAtoms)],
  ...rawTransformAtoms,

  transition: [...transitionShorthandAtoms],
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
  "divide-x": "divide-x-width",
  "divide-y": "divide-y-width",
};

const conflicts: ConflictMeta = { keywords, overlaps };

// Dynamic conflict groups

interface MaskEdgeStopInfo {
  sides: readonly string[];
  index: string;
  field: "color" | "position";
}

function directIndividualRoot(token: MergerTokenView): boolean {
  return !token.keyword && (token.prefix === "translate" || token.prefix === "scale");
}

function gradientComponentName(raw: string): string {
  if (raw === "to" || raw === "angle") return "linear-direction";
  if (raw === "from") return "conic-start";
  return raw;
}

function ownsGradientStopField(family: string | undefined, field: string | undefined): boolean {
  return field == null || field === "color" || family == null || field === (family === "conic" ? "angle" : "position");
}

function matchGradientStop(token: MergerTokenView): RegExpMatchArray | null {
  if (token.keyword) return null;
  const match = token.prefix.match(gradientStopPattern);
  return match != null && ownsGradientStopField(match[1], match[4]) ? match : null;
}

function gradientStopAtoms(stop: RegExpMatchArray): readonly string[] {
  const scope = stop[1] == null ? (stop[2] ?? "g") : `mask:${stop[1]}`;
  const base = `${STANDARD_ATOM_PREFIX}gradient:${scope}:stop:${stop[3]}`;
  return [`${base}:active`, `${base}:${stop[4] ?? "reset"}`];
}

function gradientComponentGroup(token: MergerTokenView): readonly string[] | null {
  const familyComponent = token.prefix.match(/^mask-g-(linear|radial|conic)-(to|angle|shape|at|from|pivot|in)$/);
  if (familyComponent) {
    const [, family, rawName] = familyComponent;
    const name = gradientComponentName(rawName);
    const owned = (family === "linear" && (name === "linear-direction" || name === "in")) || (family === "radial" && (name === "shape" || name === "at" || name === "in")) || (family === "conic" && (name === "conic-start" || name === "pivot" || name === "in"));
    return owned ? [standardAtom("gradient", "mask", family, name)] : null;
  }

  const stop = matchGradientStop(token);
  if (stop != null) return gradientStopAtoms(stop);

  const component = token.prefix.match(/^(?:(bg|border|mask)-)?g-(to|angle|from|at|pivot|shape|in)$/);
  if (component) {
    const scope = component[1] ?? "g";
    return [standardAtom("gradient", scope, gradientComponentName(component[2]))];
  }
  return null;
}

function maskEdgeStopInfo(token: MergerTokenView): MaskEdgeStopInfo | null {
  if (token.keyword) return null;
  const match = token.prefix.match(maskEdgeStopPattern);
  if (!match) return null;
  return { sides: maskEdgeSides[match[1]], index: match[2], field: match[3] as "color" | "position" };
}

function maskEdgeGroup(token: MergerTokenView): readonly string[] | null {
  const stop = maskEdgeStopInfo(token);
  if (stop == null) return null;
  return ["mask-image", "mask-composite", ...stop.sides.map((side) => standardAtom("gradient", "mask", "edge", side, stop.index, stop.field))];
}

function groupStandardToken(token: MergerTokenView): readonly string[] | null {
  if (token.keyword) return exactKeywordGroups[token.prefix] ?? (themeVariantRE.test(token.prefix) ? themeVariantGroup : null);

  const declaration = declarationGroups[token.prefix];
  if (declaration !== undefined && declaration !== null) return declaration;

  if (isGradientDetailCandidate(token.prefix)) return gradientComponentGroup(token);
  return isMaskEdgeCandidate(token.prefix) ? maskEdgeGroup(token) : null;
}

// Pair resolution

function imageInfo(token: MergerTokenView): string | null {
  if (!token.keyword) {
    if (token.prefix === "bg-image") return "bi";
    if (token.prefix === "bg-g") return "bg";
    if (token.prefix === "border-image" || token.prefix === "border-image-source") return "ri";
    if (token.prefix === "border-g") return "rg";
    if (token.prefix === "mask-image") return "mi";
    if (token.prefix === "mask-g") return "mg";
    return maskEdgeStopPattern.test(token.prefix) ? "me" : null;
  }
  if (token.prefix === "mask-g-linear") return "mfl";
  if (token.prefix === "mask-g-radial") return "mfr";
  return token.prefix === "mask-g-conic" ? "mfc" : null;
}

function resolveImage(earlier: MergerTokenView, later: MergerTokenView, fallback: ResolveVerdict): ResolveVerdict | null {
  const a = imageInfo(earlier);
  const b = imageInfo(later);
  if (a == null || b == null || a[0] !== b[0]) return null;
  if (earlier.prefix === "border-image" && later.prefix === "border-image-source") {
    return earlier.important && !later.important ? "later" : "none";
  }
  if (a[1] === "i" || b[1] === "i" || a[1] !== b[1]) return replacementVerdictByImportance(earlier, later);
  if (a[1] === "f" && a !== b) return "none";
  return fallback === "none" ? "none" : null;
}

function resolveGradientStop(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword) return null;
  const root = earlier.prefix.length <= later.prefix.length ? earlier.prefix : later.prefix;
  const extended = root === earlier.prefix ? later.prefix : earlier.prefix;
  if (!extended.startsWith(root)) return null;

  const match = root.match(gradientStopPattern);
  const field = root.length === extended.length ? undefined : extended.slice(root.length + 1);
  if (match == null || match[4] != null || (field != null && (extended[root.length] !== "-" || (field !== "color" && field !== "position" && field !== "angle"))) || !ownsGradientStopField(match[1], field)) return null;
  return replacementVerdictByImportance(earlier, later);
}

function resolveRawTransform(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword) return null;
  const earlierIsRaw = earlier.prefix === "transform";
  const laterIsRaw = later.prefix === "transform";
  if (earlierIsRaw === laterIsRaw) return null;
  return replacementVerdictByImportance(earlier, later);
}

function resolveShadowComposition(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword || !shadowFamilyPrefixes.has(earlier.prefix) || !shadowFamilyPrefixes.has(later.prefix)) return null;
  const earlierWhole = earlier.prefix === "box-shadow";
  const laterWhole = later.prefix === "box-shadow";
  if (earlierWhole !== laterWhole) return replacementVerdictByImportance(earlier, later);
  if (!earlierWhole && earlier.prefix !== later.prefix) return "none";
  return null;
}

function filterSurface(token: MergerTokenView): "filter" | "backdrop-filter" | null {
  if (token.prefix === "filter" || filterComponentPrefixes.has(token.prefix)) return "filter";
  if (token.prefix === "backdrop-filter" || backdropFilterComponentPrefixes.has(token.prefix)) return "backdrop-filter";
  return null;
}

function ownedFilterSurface(token: MergerTokenView): "filter" | "backdrop-filter" | null {
  const surface = filterSurface(token);
  if (surface == null || (token.keyword && getOwn(conflicts.keywords, token.prefix) === undefined)) return null;
  return surface;
}

function resolveRawFilter(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  const earlierSurface = ownedFilterSurface(earlier);
  const laterSurface = ownedFilterSurface(later);
  if (earlierSurface == null || earlierSurface !== laterSurface) return null;
  const earlierIsRaw = !earlier.keyword && earlier.prefix === earlierSurface;
  const laterIsRaw = !later.keyword && later.prefix === laterSurface;
  if (earlierIsRaw === laterIsRaw) return null;
  return replacementVerdictByImportance(earlier, later);
}

function isScrollbarColorHalf(token: MergerTokenView): boolean {
  return !token.keyword && scrollbarColorHalfPrefixes.has(token.prefix);
}

function resolveScrollbarColorComposition(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword) return null;
  const earlierIsComplete = earlier.prefix === "scrollbar-color";
  const laterIsComplete = later.prefix === "scrollbar-color";
  const earlierIsHalf = isScrollbarColorHalf(earlier);
  const laterIsHalf = isScrollbarColorHalf(later);
  if (!(earlierIsComplete && laterIsHalf) && !(earlierIsHalf && laterIsComplete)) return null;
  return replacementVerdictByImportance(earlier, later);
}

function resolveDirectIndividualTransform(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword) return null;
  const earlierFamily = earlier.prefix[0] === "t" ? "translate" : "scale";
  const laterFamily = later.prefix[0] === "t" ? "translate" : "scale";
  if (earlierFamily !== laterFamily) return null;
  const earlierDirect = earlier.prefix === earlierFamily && directIndividualRoot(earlier);
  const laterDirect = later.prefix === laterFamily && directIndividualRoot(later);
  if (earlierDirect === laterDirect) return null;
  return replacementVerdictByImportance(earlier, later);
}

function resolveBorderSpacingComposition(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword) return null;
  const earlierRoot = earlier.prefix === "border-spacing";
  const laterRoot = later.prefix === "border-spacing";
  if (earlierRoot === laterRoot) return null;
  return replacementVerdictByImportance(earlier, later);
}

function resolveStandardTokens(earlier: MergerTokenView, later: MergerTokenView, fallback: ResolveVerdict): ResolveVerdict | null {
  const family = standardResolverFamily(earlier);
  if (family == null || family !== standardResolverFamily(later)) return null;
  if (family === "shadow") return resolveShadowComposition(earlier, later);
  if (family === "filter") return resolveRawFilter(earlier, later);
  if (family === "scrollbar") return resolveScrollbarColorComposition(earlier, later);
  if (family === "border-spacing") return resolveBorderSpacingComposition(earlier, later);
  if (family === "individual-transform") return resolveDirectIndividualTransform(earlier, later);
  if (family === "raw-transform") return resolveRawTransform(earlier, later);
  if (family === "gradient-stop") return resolveGradientStop(earlier, later);
  return resolveImage(earlier, later, fallback);
}

function preservePartialImportantOverlap(earlier: MergerTokenView, later: MergerTokenView, context: { readonly covers: boolean; readonly earlierCoversLater: boolean }, verdict: ResolveVerdict | null): ResolveVerdict | null {
  if (verdict === null || earlier.important === later.important) return verdict;
  const family = standardResolverFamily(earlier);
  // These root/component pairs both emit the same native property. Their
  // dedicated resolver intentionally makes the boundary mutually exclusive,
  // even though the conceptual component atoms only partially overlap.
  if (family === standardResolverFamily(later)) {
    if (family === "border-spacing" && resolveBorderSpacingComposition(earlier, later) != null) return verdict;
    if (family === "individual-transform" && resolveDirectIndividualTransform(earlier, later) != null) return verdict;
  }
  if (verdict === "earlier" && !context.covers) return "none";
  if (verdict === "later" && !context.earlierCoversLater) return "none";
  return verdict;
}

// Sequence finalization

function isShadowComposer(token: MergerTokenView): boolean {
  return !token.keyword && shadowComposerPrefixes.has(token.prefix);
}

function isShadowBarrier(token: MergerTokenView): boolean {
  return !token.keyword && token.prefix === "box-shadow";
}

function isSequenceFinalizerCandidate(token: MergerTokenView): boolean {
  if (!sequenceFinalizerPrefixes.has(token.prefix)) return false;
  return !token.keyword || ownedFilterSurface(token) != null;
}

/**
 * A family whose components each write one native property, so a whole-surface
 * token and its components compete for the same declaration.
 *
 * `owns` claims a token for exactly one family — the scan stops at the first
 * claim, so a token never contributes to two families. `wholeSurface` and
 * `component` classify what a claimed token is; a claimed token may be neither
 * (a keyword spelling of the surface), in which case it only stops the scan.
 * `member` is the sweep predicate: everything the cutoff removes.
 */
interface CompositeFamily {
  component: (token: MergerTokenView) => boolean;
  member: (token: MergerTokenView) => boolean;
  owns: (token: MergerTokenView) => boolean;
  wholeSurface: (token: MergerTokenView) => boolean;
}

const compositeFamilies: readonly CompositeFamily[] = [
  {
    owns: (token) => ownedFilterSurface(token) === "filter",
    wholeSurface: (token) => !token.keyword && token.prefix === "filter",
    component: (token) => token.prefix !== "filter",
    member: (token) => ownedFilterSurface(token) === "filter",
  },
  {
    owns: (token) => ownedFilterSurface(token) === "backdrop-filter",
    wholeSurface: (token) => !token.keyword && token.prefix === "backdrop-filter",
    component: (token) => token.prefix !== "backdrop-filter",
    member: (token) => ownedFilterSurface(token) === "backdrop-filter",
  },
  {
    owns: (token) => (!token.keyword && token.prefix === "scrollbar-color") || isScrollbarColorHalf(token),
    wholeSurface: (token) => !token.keyword && token.prefix === "scrollbar-color",
    component: isScrollbarColorHalf,
    member: (token) => !token.keyword && (token.prefix === "scrollbar-color" || isScrollbarColorHalf(token)),
  },
  {
    owns: (token) => isShadowBarrier(token) || isShadowComposer(token),
    wholeSurface: isShadowBarrier,
    component: isShadowComposer,
    member: (token) => !token.keyword && shadowFamilyPrefixes.has(token.prefix),
  },
];

function finalizeConditionGroup(tokens: readonly MergerTokenOccurrence[], rejectConditions: boolean, dropped?: number[]): number[] | null | undefined {
  // Per family, in `compositeFamilies` order: an important component was seen,
  // an ordinary whole-surface token was seen, and the index of the latest
  // important whole-surface token that a component already superseded.
  const seenComponent = [false, false, false, false];
  const seenOrdinarySurface = [false, false, false, false];
  const cutoff = [-1, -1, -1, -1];

  for (let index = tokens.length - 1; index >= 0; index--) {
    const token = tokens[index].view;
    if (rejectConditions && token.conditions.length !== 0 && isSequenceFinalizerCandidate(token)) return;
    if (!token.important) {
      for (let family = 0; family < compositeFamilies.length; family++) {
        const candidate = compositeFamilies[family];
        if (!candidate.owns(token) || !candidate.wholeSurface(token)) continue;
        seenOrdinarySurface[family] = true;
        break;
      }
      continue;
    }
    if (rejectConditions && !sequenceFinalizerPrefixes.has(token.prefix)) continue;

    for (let family = 0; family < compositeFamilies.length; family++) {
      const candidate = compositeFamilies[family];
      if (!candidate.owns(token)) continue;
      if (candidate.wholeSurface(token)) {
        if (seenComponent[family] && cutoff[family] < 0) cutoff[family] = index;
      } else if (candidate.component(token)) {
        seenComponent[family] = true;
      }
      break;
    }
  }

  // An ordinary whole-surface token is dropped only where a component of the
  // same family claimed the property with `!important`.
  const dropOrdinarySurface = seenOrdinarySurface;
  let dropsOrdinary = false;
  for (let family = 0; family < compositeFamilies.length; family++) {
    dropOrdinarySurface[family] &&= seenComponent[family];
    dropsOrdinary ||= dropOrdinarySurface[family];
  }
  if (!dropsOrdinary && cutoff.every((value) => value < 0)) return null;

  for (let index = 0; index < tokens.length; index++) {
    const occurrence = tokens[index];
    const token = occurrence.view;
    if (rejectConditions && !sequenceFinalizerPrefixes.has(token.prefix)) continue;
    let shouldDrop = false;
    for (let family = 0; family < compositeFamilies.length && !shouldDrop; family++) {
      const candidate = compositeFamilies[family];
      shouldDrop =
        (dropOrdinarySurface[family] && !token.important && candidate.owns(token) && candidate.wholeSurface(token)) || //
        (index <= cutoff[family] && candidate.member(token));
    }
    if (shouldDrop) {
      dropped ??= [];
      appendOwnArrayValue(dropped, occurrence.id);
    }
  }

  return dropped ?? null;
}

function finalizeStandardOccurrences(tokens: readonly MergerTokenOccurrence[]): readonly number[] | null {
  const direct = finalizeConditionGroup(tokens, true);
  if (direct !== undefined) return direct;

  const groups = new Map<string, MergerTokenOccurrence[]>();
  for (const occurrence of tokens) {
    if (!isSequenceFinalizerCandidate(occurrence.view)) continue;
    const { conditions } = occurrence.view;
    const key = conditions.length === 0 ? "" : JSON.stringify(conditions);
    const group = groups.get(key);
    if (group) appendOwnArrayValue(group, occurrence);
    else groups.set(key, [occurrence]);
  }

  const dropped: number[] = [];
  for (const group of groups.values()) finalizeConditionGroup(group, false, dropped);
  return dropped.length === 0 ? null : dropped.sort((left, right) => left - right);
}

// Public merger

export const pluginStandard: MergerPlugin = {
  name: "@teacss/preset-standard/merge",
  conflicts,
  group: groupStandardToken,
  finalize: finalizeStandardOccurrences,
  resolveFamily: standardResolverFamily,
  resolve: (earlier, later, context) => preservePartialImportantOverlap(earlier, later, context, resolveStandardTokens(earlier, later, context.defaultDrop)),
};

/**
 * Pre-bound class merger for the standard vocabulary — zero-config, engine-free.
 *
 * Preset-specific plugins can be composed with `createStandardMerger`; fully
 * custom mergers use `createMerger()` from `@teacss/classes`.
 */
export interface StandardMergerOptions {
  readonly plugins?: readonly MergerPlugin[];
}

const missingOwnValue: unique symbol = Symbol("missing-own-value");

function snapshotOwnValue(receiver: object, property: PropertyKey): unknown | typeof missingOwnValue {
  const descriptor = Reflect.getOwnPropertyDescriptor(receiver, property);
  if (descriptor === undefined) return missingOwnValue;
  if ("value" in descriptor) return descriptor.value;
  return descriptor.get === undefined ? undefined : Reflect.apply(descriptor.get, receiver, []);
}

function appendOwnArrayValue<Value>(target: Value[], value: Value): void {
  const index = target.length;
  if (index in target) {
    Object.defineProperty(target, index, {
      configurable: true,
      enumerable: true,
      value,
      writable: true,
    });
  } else {
    target[index] = value;
  }
}

export function createStandardMerger(options: StandardMergerOptions = {}): Merger {
  const optionInput = options as unknown;
  if (typeof optionInput !== "object" || optionInput === null || Array.isArray(optionInput)) {
    return createMerger(optionInput as Parameters<typeof createMerger>[0]);
  }
  const prototype = Object.getPrototypeOf(optionInput);
  if (prototype !== null && prototype !== Object.prototype) {
    return createMerger(optionInput as Parameters<typeof createMerger>[0]);
  }

  const optionRecord = optionInput as Record<string, unknown>;
  const ownOptionPlugins = snapshotOwnValue(optionRecord, "plugins");
  const optionPlugins = ownOptionPlugins === missingOwnValue ? undefined : ownOptionPlugins;
  if (optionPlugins !== undefined && !Array.isArray(optionPlugins)) {
    return createMerger({ plugins: optionPlugins as unknown as readonly MergerPlugin[] });
  }

  const extraPlugins = optionPlugins ?? [];
  const length = snapshotOwnValue(extraPlugins, "length");
  if (typeof length !== "number" || !Number.isInteger(length) || length < 0 || length >= 0xffff_ffff) {
    throw new MergerProtocolError("INVALID_OPTIONS", "options.plugins must have a valid array length below 4294967295");
  }
  const plugins: MergerPlugin[] = [pluginStandard];
  for (let index = 0; index < length; index++) {
    const plugin = snapshotOwnValue(extraPlugins, index);
    if (plugin === missingOwnValue) {
      plugins.length++;
      return createMerger({ plugins });
    }
    appendOwnArrayValue(plugins, plugin as MergerPlugin);
  }
  return createMerger({ plugins });
}

let standardMerger: Merger | undefined;

export const cn = ((...inputs: unknown[]) => {
  const merge = (standardMerger ??= createStandardMerger());
  return merge(...(inputs as Parameters<Merger>));
}) as Merger;
