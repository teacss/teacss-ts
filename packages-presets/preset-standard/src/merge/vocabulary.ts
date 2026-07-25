import type { MergerTokenView, ResolveVerdict } from "@teacss/classes";
import { globalKeywords } from "@teacss/rule-helpers/constants";
import { standardAtom } from "../conflicts/atoms";

export const cssWideKeywords = new Set<string>(globalKeywords);

export function atomGroup(...atoms: string[]): readonly string[] {
  return Object.freeze(atoms);
}

export function nullRecord<Value>(entries: Record<string, Value>): Readonly<Record<string, Value>> {
  return Object.freeze(Object.assign(Object.create(null), entries));
}

export const transitionPresetValues = new Set(["full", "none", "all", "colors", "opacity", "shadow", "transform"]);
export const transitionPresetAtoms = atomGroup("transition-property", "transition-timing-function", "transition-duration");
export const transitionShorthandAtoms = atomGroup(...transitionPresetAtoms, "transition-delay", "transition-behavior");
export const filterComponentPrefixes = new Set(["blur", "brightness", "contrast", "grayscale", "hue-rotate", "invert", "filter-opacity", "saturate", "sepia", "drop-shadow"]);
export const backdropFilterComponentPrefixes = new Set(["backdrop-blur", "backdrop-brightness", "backdrop-contrast", "backdrop-grayscale", "backdrop-hue-rotate", "backdrop-invert", "backdrop-opacity", "backdrop-saturate", "backdrop-sepia"]);
export const scrollbarColorHalfPrefixes = new Set(["scrollbar-thumb", "scrollbar-track"]);
export const shadowComposerPrefixes = new Set(["shadow", "inset-shadow", "shadow-outline-width", "inset-shadow-outline-width"]);
export const shadowRootPrefixes = new Set(["shadow", "inset-shadow"]);
export const sequenceFinalizerPrefixes = new Set(["filter", ...filterComponentPrefixes, "backdrop-filter", ...backdropFilterComponentPrefixes, "scrollbar-color", ...scrollbarColorHalfPrefixes, ...shadowComposerPrefixes]);

export type ResolverFamily = "shadow" | "filter" | "scrollbar" | "individual-transform" | "raw-transform" | "gradient-stop" | "image";

function resolverIndex(groups: readonly (readonly [ResolverFamily, Iterable<string>])[]): Readonly<Record<string, ResolverFamily>> {
  const index: Record<string, ResolverFamily> = Object.create(null);
  for (const [family, prefixes] of groups) {
    for (const prefix of prefixes) index[prefix] = family;
  }
  return Object.freeze(index);
}

const resolverFamilies = resolverIndex([
  ["shadow", shadowComposerPrefixes],
  ["filter", ["filter", ...filterComponentPrefixes, "backdrop-filter", ...backdropFilterComponentPrefixes]],
  ["scrollbar", ["scrollbar-color", ...scrollbarColorHalfPrefixes]],
  ["individual-transform", ["translate", "translate-x", "translate-y", "translate-z", "scale", "scale-x", "scale-y", "scale-z"]],
  ["raw-transform", ["transform", "rotate-x", "rotate-y", "rotate-z", "skew", "skew-x", "skew-y"]],
  ["image", ["bg-image", "bg-g", "border-image", "border-image-source", "border-g", "mask-image", "mask-g", "mask-g-linear", "mask-g-radial", "mask-g-conic"]],
]);

export function isGradientDetailCandidate(prefix: string): boolean {
  return prefix.startsWith("g-") || prefix.startsWith("bg-g-") || prefix.startsWith("border-g-") || prefix.startsWith("mask-g-");
}

export function isMaskEdgeCandidate(prefix: string): boolean {
  return prefix.startsWith("mask-") && "xytblr".includes(prefix[5] ?? "") && prefix[6] === "-";
}

export function resolverFamily(prefix: string): ResolverFamily | null {
  const family = resolverFamilies[prefix];
  if (family != null) return family;
  if (isMaskEdgeCandidate(prefix)) return "image";
  return isGradientDetailCandidate(prefix) ? "gradient-stop" : null;
}

export const maskEdgeSides: Readonly<Record<string, readonly string[]>> = {
  x: ["left", "right"],
  y: ["top", "bottom"],
  t: ["top"],
  b: ["bottom"],
  l: ["left"],
  r: ["right"],
};

export const gradientStopPattern = /^(?:mask-g-(linear|radial|conic)|(?:(bg|border|mask)-)?g)-([1-9])(?:-(color|position|angle))?$/;
export const maskEdgeStopPattern = /^mask-(x|y|t|b|l|r)-(1|9)-(color|position)$/;

export const shadowValueAtom = standardAtom("shadow", "value");
export const shadowOutlineWidthAtom = standardAtom("shadow", "outline-width");
export const shadowInsetOutlineWidthAtom = standardAtom("shadow", "inset-outline-width");
export const fullShadowFootprint = atomGroup(shadowValueAtom, shadowOutlineWidthAtom, shadowInsetOutlineWidthAtom);
export const translateXAtom = standardAtom("translate", "x");
export const translateYAtom = standardAtom("translate", "y");
export const translateZAtom = standardAtom("translate", "z");
export const translateXFootprint = atomGroup(translateXAtom);
export const translateXYFootprint = atomGroup(translateXAtom, translateYAtom);
export const translateXYZFootprint = atomGroup(translateXAtom, translateYAtom, translateZAtom);
export const scaleXAtom = standardAtom("scale", "x");
export const scaleYAtom = standardAtom("scale", "y");
export const scaleZAtom = standardAtom("scale", "z");
export const scaleXFootprint = atomGroup(scaleXAtom);
export const scaleXYFootprint = atomGroup(scaleXAtom, scaleYAtom);
export const scaleXYZFootprint = atomGroup(scaleXAtom, scaleYAtom, scaleZAtom);
export const truncateFootprint = atomGroup("overflow-x", "overflow-y", "overflow-block", "overflow-inline", "text-overflow", "white-space-collapse", "text-wrap-mode", "white-space-trim");
const maskGeneratedSourceAtom = standardAtom("gradient", "mask", "generated", "source");

export const declarationGroups = nullRecord<readonly string[] | null>({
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
  "border-image": atomGroup("border-image-source", "border-image-slice", "border-image-width", "border-image-outset", "border-image-repeat"),
  "border-image-source": atomGroup("border-image-source"),
  "mask-image": atomGroup("mask-image"),
  "mask-composite": atomGroup("mask-composite"),
  "bg-g": atomGroup("background-image", standardAtom("gradient", "bg", "source"), standardAtom("gradient", "bg", "type")),
  "border-g": atomGroup("border-image-source", standardAtom("gradient", "border", "source"), standardAtom("gradient", "border", "type")),
  "mask-g": atomGroup("mask-image", standardAtom("gradient", "mask", "source"), standardAtom("gradient", "mask", "type")),
  transition: null,
  translate: null,
  scale: null,
  "text-overflow": null,
  shadow: null,
  "inset-shadow": null,
});

export const exactKeywordGroups = nullRecord({
  "space-x-reverse": atomGroup(standardAtom("space", "x", "reverse")),
  "space-y-reverse": atomGroup(standardAtom("space", "y", "reverse")),
  "space-a-reverse": atomGroup(standardAtom("space", "a", "reverse")),
  "space-c-reverse": atomGroup(standardAtom("space", "c", "reverse")),
  "mask-g-linear": atomGroup("mask-image", "mask-composite", maskGeneratedSourceAtom, standardAtom("gradient", "mask", "generated", "linear")),
  "mask-g-radial": atomGroup("mask-image", "mask-composite", maskGeneratedSourceAtom, standardAtom("gradient", "mask", "generated", "radial")),
  "mask-g-conic": atomGroup("mask-image", "mask-composite", maskGeneratedSourceAtom, standardAtom("gradient", "mask", "generated", "conic")),
});

export function replacementVerdictByImportance(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict {
  return earlier.important && !later.important ? "later" : "earlier";
}
