import { createMerger, type Merger, type MergerPlugin, type MergerTokenOccurrence, type MergerTokenView, type ResolveVerdict } from "@teacss/merge";
import { getOwn } from "@teacss/rule-helpers";
import { conflicts } from "./conflicts";

const STANDARD_ATOM_PREFIX = "@teacss/preset-standard:";
const cssWideKeywords = new Set(["inherit", "initial", "revert", "revert-layer", "unset"]);
const transitionPresetValues = new Set(["full", "none", "all", "colors", "opacity", "shadow", "transform"]);
const transitionPresetAtoms = atomGroup("transition-property", "transition-timing-function", "transition-duration");
const transitionShorthandAtoms = atomGroup(...transitionPresetAtoms, "transition-delay", "transition-behavior");
const transformFunctionPrefixes = new Set(["rotate-x", "rotate-y", "rotate-z", "skew", "skew-x", "skew-y"]);
const filterComponentPrefixes = new Set(["blur", "brightness", "contrast", "grayscale", "hue-rotate", "invert", "filter-opacity", "saturate", "sepia", "drop-shadow"]);
const backdropFilterComponentPrefixes = new Set(["backdrop-blur", "backdrop-brightness", "backdrop-contrast", "backdrop-grayscale", "backdrop-hue-rotate", "backdrop-invert", "backdrop-opacity", "backdrop-saturate", "backdrop-sepia"]);
const scrollbarColorHalfPrefixes = new Set(["scrollbar-thumb", "scrollbar-track"]);
const shadowComposerPrefixes = new Set(["shadow", "inset-shadow", "shadow-outline-width", "inset-shadow-outline-width"]);
const shadowRootPrefixes = new Set(["shadow", "inset-shadow"]);
const individualTransformPrefixes = new Set(["translate", "translate-x", "translate-y", "translate-z", "scale", "scale-x", "scale-y", "scale-z"]);
const imageResolverPrefixes = new Set(["bg-image", "bg-g", "border-image", "border-image-source", "border-g", "mask-image", "mask-g", "mask-g-linear", "mask-g-radial", "mask-g-conic"]);
const sequenceFinalizerPrefixes = new Set(["filter", ...filterComponentPrefixes, "backdrop-filter", ...backdropFilterComponentPrefixes, "scrollbar-color", ...scrollbarColorHalfPrefixes, ...shadowComposerPrefixes]);
const maskEdgeSides: Readonly<Record<string, readonly string[]>> = {
  x: ["left", "right"],
  y: ["top", "bottom"],
  t: ["top"],
  b: ["bottom"],
  l: ["left"],
  r: ["right"],
};

const shadowValueAtom = standardAtom("shadow", "value");
const shadowOutlineWidthAtom = standardAtom("shadow", "outline-width");
const shadowInsetOutlineWidthAtom = standardAtom("shadow", "inset-outline-width");
const fullShadowFootprint = atomGroup(shadowValueAtom, shadowOutlineWidthAtom, shadowInsetOutlineWidthAtom);
const translateXAtom = standardAtom("translate", "x");
const translateYAtom = standardAtom("translate", "y");
const translateZAtom = standardAtom("translate", "z");
const translateXFootprint = atomGroup(translateXAtom);
const translateXYFootprint = atomGroup(translateXAtom, translateYAtom);
const translateXYZFootprint = atomGroup(translateXAtom, translateYAtom, translateZAtom);
const scaleXAtom = standardAtom("scale", "x");
const scaleYAtom = standardAtom("scale", "y");
const scaleZAtom = standardAtom("scale", "z");
const scaleXFootprint = atomGroup(scaleXAtom);
const scaleXYFootprint = atomGroup(scaleXAtom, scaleYAtom);
const scaleXYZFootprint = atomGroup(scaleXAtom, scaleYAtom, scaleZAtom);
const truncateFootprint = atomGroup("overflow-x", "overflow-y", "overflow-block", "overflow-inline", "text-overflow", "white-space-collapse", "text-wrap-mode", "white-space-trim");
const maskGeneratedSourceAtom = standardAtom("gradient", "mask", "generated", "source");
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
const exactKeywordGroups = nullRecord({
  "space-x-reverse": atomGroup(standardAtom("space", "x", "reverse")),
  "space-y-reverse": atomGroup(standardAtom("space", "y", "reverse")),
  "space-a-reverse": atomGroup(standardAtom("space", "a", "reverse")),
  "space-c-reverse": atomGroup(standardAtom("space", "c", "reverse")),
  "mask-g-linear": atomGroup("mask-image", "mask-composite", maskGeneratedSourceAtom, standardAtom("gradient", "mask", "generated", "linear")),
  "mask-g-radial": atomGroup("mask-image", "mask-composite", maskGeneratedSourceAtom, standardAtom("gradient", "mask", "generated", "radial")),
  "mask-g-conic": atomGroup("mask-image", "mask-composite", maskGeneratedSourceAtom, standardAtom("gradient", "mask", "generated", "conic")),
});

interface ImageInfo {
  namespace: "bg" | "border" | "mask";
  kind: "image" | "gradient" | "generated-gradient" | "edge-gradient";
  generic?: boolean;
  family?: string;
}

interface GradientStopInfo {
  family?: string;
  field: string | undefined;
  scope: string;
  index: string;
}

interface MaskEdgeStopInfo {
  sides: readonly string[];
  index: string;
  field: "color" | "position";
}

type ResolverFamily = "shadow" | "filter" | "scrollbar" | "individual-transform" | "raw-transform" | "gradient-stop" | "image";

function standardAtom(...parts: string[]): string {
  return `${STANDARD_ATOM_PREFIX}${parts.join(":")}`;
}

function atomGroup(...atoms: string[]): readonly string[] {
  return Object.freeze(atoms);
}

function nullRecord<Value>(entries: Record<string, Value>): Readonly<Record<string, Value>> {
  return Object.freeze(Object.assign(Object.create(null), entries));
}

function isGradientDetailCandidate(prefix: string): boolean {
  return prefix.startsWith("g-") || prefix.startsWith("bg-g-") || prefix.startsWith("border-g-") || prefix.startsWith("mask-g-");
}

function isMaskEdgeCandidate(prefix: string): boolean {
  return prefix.startsWith("mask-") && "xytblr".includes(prefix[5] ?? "") && prefix[6] === "-";
}

function resolverFamily(prefix: string): ResolverFamily | null {
  if (shadowComposerPrefixes.has(prefix)) return "shadow";
  if (prefix === "filter" || filterComponentPrefixes.has(prefix) || prefix === "backdrop-filter" || backdropFilterComponentPrefixes.has(prefix)) return "filter";
  if (prefix === "scrollbar-color" || scrollbarColorHalfPrefixes.has(prefix)) return "scrollbar";
  if (individualTransformPrefixes.has(prefix)) return "individual-transform";
  if (prefix === "transform" || transformFunctionPrefixes.has(prefix)) return "raw-transform";
  if (imageResolverPrefixes.has(prefix) || isMaskEdgeCandidate(prefix)) return "image";
  return isGradientDetailCandidate(prefix) ? "gradient-stop" : null;
}

function replacementVerdictByImportance(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict {
  return earlier.important && !later.important ? "later" : "earlier";
}

function bracketComponentCount(value: string): number | null {
  if (!value.startsWith("[") || !value.endsWith("]")) return null;
  const body = value.slice(1, -1);
  let count = 0;
  let depth = 0;
  let quote: string | undefined;
  let hasContent = false;

  for (let index = 0; index < body.length; index++) {
    const char = body[index];
    if (quote) {
      hasContent = true;
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      hasContent = true;
      continue;
    }
    if (char === "(") {
      depth++;
      hasContent = true;
      continue;
    }
    if (char === ")") {
      depth = Math.max(0, depth - 1);
      hasContent = true;
      continue;
    }
    if (depth === 0 && (char === "_" || /\s/.test(char))) {
      if (hasContent) count++;
      hasContent = false;
      continue;
    }
    hasContent = true;
  }

  return count + (hasContent ? 1 : 0);
}

function directIndividualRoot(token: MergerTokenView): boolean {
  const value = token.value;
  if (token.keyword || value == null) return false;
  if (value === "none" || cssWideKeywords.has(value) || value.startsWith("$")) return true;
  if (!value.startsWith("[") || !value.endsWith("]")) return false;
  const inner = value.slice(1, -1).trim();
  return inner === "none" || cssWideKeywords.has(inner) || inner.startsWith("var(");
}

function individualTransformGroup(token: MergerTokenView): readonly string[] | null {
  if (token.keyword) return null;
  if (token.prefix !== "translate" && token.prefix !== "scale") return null;

  if (directIndividualRoot(token)) {
    return token.prefix === "translate" ? translateXYZFootprint : scaleXYZFootprint;
  }

  const count = token.value == null ? null : bracketComponentCount(token.value);
  if (token.prefix === "translate") {
    if (count != null && count >= 3) return translateXYZFootprint;
    if (count === 2) return translateXYFootprint;
    return translateXFootprint;
  }
  return count != null && count >= 3 ? scaleXYZFootprint : scaleXYFootprint;
}

function transitionGroup(token: MergerTokenView): readonly string[] | null {
  if (token.keyword || token.prefix !== "transition") return null;
  return token.value != null && transitionPresetValues.has(token.value) ? transitionPresetAtoms : transitionShorthandAtoms;
}

function maskGradientFamily(token: MergerTokenView): string | null {
  if (!token.keyword) return null;
  return token.prefix.match(/^mask-g-(linear|radial|conic)$/)?.[1] ?? null;
}

function gradientComponentName(raw: string): string {
  if (raw === "to" || raw === "angle") return "linear-direction";
  if (raw === "from") return "conic-start";
  return raw;
}

function gradientStopAtoms(stop: GradientStopInfo): readonly string[] {
  const scope = stop.family == null ? [stop.scope] : [stop.scope, stop.family];
  return [standardAtom("gradient", ...scope, "stop", stop.index, "active"), standardAtom("gradient", ...scope, "stop", stop.index, stop.field ?? "reset")];
}

function parseGradientStop(token: MergerTokenView): GradientStopInfo | null {
  if (token.keyword) return null;

  const familyStop = token.prefix.match(/^mask-g-(linear|radial|conic)-([1-9])(?:-(color|position|angle))?$/);
  if (familyStop) {
    const [, family, index, field] = familyStop;
    const ownedField = field == null || field === "color" || ((family === "linear" || family === "radial") && field === "position") || (family === "conic" && field === "angle");
    return ownedField ? { family, field, scope: "mask", index } : null;
  }

  const stop = token.prefix.match(/^(?:(bg|border|mask)-)?g-([1-9])(?:-(color|position|angle))?$/);
  if (!stop) return null;
  const scope = stop[1] ?? "g";
  return { field: stop[3], scope, index: stop[2] };
}

function gradientComponentGroup(token: MergerTokenView): readonly string[] | null {
  if (token.keyword) return null;

  const familyComponent = token.prefix.match(/^mask-g-(linear|radial|conic)-(to|angle|shape|at|from|pivot|in)$/);
  if (familyComponent) {
    const [, family, rawName] = familyComponent;
    const name = gradientComponentName(rawName);
    const owned = (family === "linear" && (name === "linear-direction" || name === "in")) || (family === "radial" && (name === "shape" || name === "at" || name === "in")) || (family === "conic" && (name === "conic-start" || name === "pivot" || name === "in"));
    return owned ? [standardAtom("gradient", "mask", family, name)] : null;
  }

  const stop = parseGradientStop(token);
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
  const match = token.prefix.match(/^mask-(x|y|t|b|l|r)-(1|9)-(color|position)$/);
  if (!match) return null;
  return { sides: maskEdgeSides[match[1]], index: match[2], field: match[3] as "color" | "position" };
}

function maskEdgeGroup(token: MergerTokenView): readonly string[] | null {
  const stop = maskEdgeStopInfo(token);
  if (stop == null) return null;
  return ["mask-image", "mask-composite", ...stop.sides.map((side) => standardAtom("gradient", "mask", "edge", side, stop.index, stop.field))];
}

function shadowGroup(token: MergerTokenView): readonly string[] | null {
  if (token.keyword || !shadowRootPrefixes.has(token.prefix) || token.value == null || !cssWideKeywords.has(token.value)) return null;
  return fullShadowFootprint;
}

function imageInfo(token: MergerTokenView): ImageInfo | null {
  if (!token.keyword) {
    if (token.prefix === "bg-image") return { namespace: "bg", kind: "image", generic: true };
    if (token.prefix === "bg-g") return { namespace: "bg", kind: "gradient" };
    if (token.prefix === "border-image" || token.prefix === "border-image-source") return { namespace: "border", kind: "image", generic: true };
    if (token.prefix === "border-g") return { namespace: "border", kind: "gradient" };
    if (token.prefix === "mask-image") return { namespace: "mask", kind: "image", generic: true };
    if (token.prefix === "mask-g") return { namespace: "mask", kind: "gradient" };
    if (maskEdgeStopInfo(token) != null) return { namespace: "mask", kind: "edge-gradient" };
  }
  const family = maskGradientFamily(token);
  return family == null ? null : { namespace: "mask", kind: "generated-gradient", family };
}

function resolveImage(earlier: MergerTokenView, later: MergerTokenView, fallback: ResolveVerdict): ResolveVerdict | null {
  const a = imageInfo(earlier);
  const b = imageInfo(later);
  if (a == null || b == null || a.namespace !== b.namespace) return null;
  if (earlier.prefix === "border-image" && later.prefix === "border-image-source") {
    return earlier.important && !later.important ? "later" : "none";
  }
  if (a.generic || b.generic || a.kind !== b.kind) {
    return replacementVerdictByImportance(earlier, later);
  }
  if (a.kind === "generated-gradient" && b.kind === "generated-gradient" && a.family !== b.family) return "none";
  return fallback === "none" ? "none" : null;
}

function resolveGradientStop(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  const a = parseGradientStop(earlier);
  const b = parseGradientStop(later);
  if (a == null || b == null || a.scope !== b.scope || a.family !== b.family || a.index !== b.index || (a.field != null && b.field != null)) return null;
  return replacementVerdictByImportance(earlier, later);
}

function resolveRawTransform(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  const earlierIsRaw = !earlier.keyword && earlier.prefix === "transform";
  const laterIsRaw = !later.keyword && later.prefix === "transform";
  const earlierIsFunction = !earlier.keyword && transformFunctionPrefixes.has(earlier.prefix);
  const laterIsFunction = !later.keyword && transformFunctionPrefixes.has(later.prefix);
  if (!(earlierIsRaw && laterIsFunction) && !(earlierIsFunction && laterIsRaw)) return null;
  return replacementVerdictByImportance(earlier, later);
}

function resolveShadowComposition(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  if (earlier.keyword || later.keyword || !shadowComposerPrefixes.has(earlier.prefix) || !shadowComposerPrefixes.has(later.prefix)) return null;
  const earlierReset = shadowRootPrefixes.has(earlier.prefix) && earlier.value != null && cssWideKeywords.has(earlier.value);
  const laterReset = shadowRootPrefixes.has(later.prefix) && later.value != null && cssWideKeywords.has(later.value);
  if (earlier.prefix === later.prefix && !earlierReset && !laterReset) return null;
  if (!earlierReset && !laterReset) return "none";
  return replacementVerdictByImportance(earlier, later);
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
  const family = (token: MergerTokenView) => (token.keyword ? undefined : token.prefix.match(/^(translate|scale)(?:-[xyz])?$/)?.[1]);
  const earlierFamily = family(earlier);
  const laterFamily = family(later);
  if (earlierFamily == null || earlierFamily !== laterFamily) return null;
  const earlierDirect = earlier.prefix === earlierFamily && directIndividualRoot(earlier);
  const laterDirect = later.prefix === laterFamily && directIndividualRoot(later);
  if (earlierDirect === laterDirect) return null;
  return replacementVerdictByImportance(earlier, later);
}

function isShadowComposer(token: MergerTokenView): boolean {
  return !token.keyword && shadowComposerPrefixes.has(token.prefix);
}

function isShadowReset(token: MergerTokenView): boolean {
  return isShadowComposer(token) && shadowRootPrefixes.has(token.prefix) && token.value != null && cssWideKeywords.has(token.value);
}

type FilterSurface = "filter" | "backdrop-filter";

function isSequenceFinalizerCandidate(token: MergerTokenView): boolean {
  if (!sequenceFinalizerPrefixes.has(token.prefix)) return false;
  return !token.keyword || ownedFilterSurface(token) != null;
}

// This condition-agnostic scan may overestimate work, but it lets the common
// no-barrier path return without allocating condition groups.
function mayNeedSequenceFinalization(tokens: readonly MergerTokenOccurrence[]): boolean {
  let filterBarrier = false;
  let backdropFilterBarrier = false;
  let scrollbarBarrier = false;
  let shadowBarrier = false;
  let ordinaryScrollbarColor = false;
  let importantScrollbarHalf = false;

  for (const { view: token } of tokens) {
    if (!token.important) {
      if (!token.keyword && token.prefix === "scrollbar-color") {
        if (importantScrollbarHalf) return true;
        ordinaryScrollbarColor = true;
      }
      continue;
    }
    if (!sequenceFinalizerPrefixes.has(token.prefix)) continue;

    if (!token.keyword && token.prefix === "scrollbar-color") {
      scrollbarBarrier = true;
      continue;
    }

    if (isScrollbarColorHalf(token)) {
      if (scrollbarBarrier || ordinaryScrollbarColor) return true;
      importantScrollbarHalf = true;
      continue;
    }

    const surface = ownedFilterSurface(token);
    if (surface === "filter") {
      if (!token.keyword && token.prefix === surface) filterBarrier = true;
      else if (token.prefix !== surface && filterBarrier) return true;
      continue;
    }
    if (surface === "backdrop-filter") {
      if (!token.keyword && token.prefix === surface) backdropFilterBarrier = true;
      else if (token.prefix !== surface && backdropFilterBarrier) return true;
      continue;
    }

    if (isShadowReset(token)) shadowBarrier = true;
    else if (shadowBarrier && isShadowComposer(token)) return true;
  }

  return false;
}

function finalizeConditionGroup(tokens: readonly MergerTokenOccurrence[], dropped: Set<number>): void {
  const seenFilterComponents = new Set<FilterSurface>();
  const filterCutoffs = new Map<FilterSurface, number>();
  let seenImportantScrollbarHalf = false;
  let seenImportantShadowComposer = false;
  let scrollbarCutoff = -1;
  let shadowCutoff = -1;

  // Scan right-to-left so each barrier can see whether an important component
  // from its own family occurs later in the same ordered condition group.
  for (let index = tokens.length - 1; index >= 0; index--) {
    const token = tokens[index].view;
    if (!token.important) continue;

    const surface = ownedFilterSurface(token);
    const filterBarrier = !token.keyword && surface != null && token.prefix === surface;
    const scrollbarBarrier = !token.keyword && token.prefix === "scrollbar-color";
    const shadowBarrier = isShadowReset(token);

    if (filterBarrier && seenFilterComponents.has(surface)) filterCutoffs.set(surface, Math.max(index, filterCutoffs.get(surface) ?? -1));
    if (scrollbarBarrier && seenImportantScrollbarHalf) scrollbarCutoff = Math.max(scrollbarCutoff, index);
    if (shadowBarrier && seenImportantShadowComposer) shadowCutoff = Math.max(shadowCutoff, index);

    if (surface != null && token.prefix !== surface) seenFilterComponents.add(surface);
    if (isScrollbarColorHalf(token)) seenImportantScrollbarHalf = true;
    if (isShadowComposer(token) && !shadowBarrier) seenImportantShadowComposer = true;
  }

  // A superseded barrier removes matching occurrences up to that barrier, but
  // never removes later ordinary components. The scrollbar half rule is the
  // one order-independent exception preserved from the merge contract.
  for (let index = 0; index < tokens.length; index++) {
    const occurrence = tokens[index];
    const token = occurrence.view;
    if (seenImportantScrollbarHalf && !token.keyword && !token.important && token.prefix === "scrollbar-color") dropped.add(occurrence.id);

    const surface = ownedFilterSurface(token);
    if (surface != null && index <= (filterCutoffs.get(surface) ?? -1)) dropped.add(occurrence.id);
    if (index <= scrollbarCutoff && !token.keyword && (token.prefix === "scrollbar-color" || isScrollbarColorHalf(token))) dropped.add(occurrence.id);
    if (index <= shadowCutoff && isShadowComposer(token)) dropped.add(occurrence.id);
  }
}

function finalizeStandardOccurrences(tokens: readonly MergerTokenOccurrence[]): readonly number[] | null {
  if (!mayNeedSequenceFinalization(tokens)) return null;

  const groups = new Map<string, MergerTokenOccurrence[]>();
  for (const occurrence of tokens) {
    if (!isSequenceFinalizerCandidate(occurrence.view)) continue;
    const { conditions } = occurrence.view;
    const key = conditions.length === 0 ? "" : JSON.stringify(conditions);
    const group = groups.get(key);
    if (group) group.push(occurrence);
    else groups.set(key, [occurrence]);
  }

  const dropped = new Set<number>();
  for (const group of groups.values()) finalizeConditionGroup(group, dropped);
  return dropped.size === 0 ? null : [...dropped].sort((left, right) => left - right);
}

export const standardMergePlugin: MergerPlugin = {
  name: "@teacss/preset-standard/merge",
  conflicts,
  group(token) {
    if (token.keyword) return exactKeywordGroups[token.prefix] ?? null;

    const declaration = declarationGroups[token.prefix];
    if (declaration !== undefined) {
      if (declaration !== null) return declaration;
    } else if (!isGradientDetailCandidate(token.prefix) && !isMaskEdgeCandidate(token.prefix)) {
      return null;
    }
    const transition = transitionGroup(token);
    if (transition != null) return transition;
    const individualTransform = individualTransformGroup(token);
    if (individualTransform != null) return individualTransform;
    if (!token.keyword && token.prefix === "text-overflow" && token.value === "truncate") {
      return truncateFootprint;
    }
    const gradientComponent = gradientComponentGroup(token);
    if (gradientComponent != null) return gradientComponent;
    const maskEdge = maskEdgeGroup(token);
    if (maskEdge != null) return maskEdge;
    return shadowGroup(token);
  },
  finalize(tokens) {
    return finalizeStandardOccurrences(tokens);
  },
  resolve(earlier, later, context) {
    const family = resolverFamily(earlier.prefix);
    if (family == null || family !== resolverFamily(later.prefix)) return null;

    if (family === "shadow") return resolveShadowComposition(earlier, later);
    if (family === "filter") return resolveRawFilter(earlier, later);
    if (family === "scrollbar") return resolveScrollbarColorComposition(earlier, later);
    if (family === "individual-transform") return resolveDirectIndividualTransform(earlier, later);
    if (family === "raw-transform") return resolveRawTransform(earlier, later);
    if (family === "gradient-stop") return resolveGradientStop(earlier, later);
    return resolveImage(earlier, later, context.defaultDrop);
  },
};

/**
 * Pre-bound class merger for the standard vocabulary — zero-config, engine-free.
 *
 *   import { cn } from "@teacss/preset-standard/merge";
 *   cn("p:4", props.class);   // props overrides p:4
 *
 * The name `cn` is the public callable (the shadcn convention LLMs reach for);
 * the subpath stays `/merge` (descriptive). Preset-specific plugins can be
 * composed with `createStandardMerger`; fully custom mergers use
 * `createMerger()` from `@teacss/merge`.
 */
export interface StandardMergerOptions {
  readonly plugins?: readonly MergerPlugin[];
}

export function createStandardMerger(options: StandardMergerOptions = {}): Merger {
  return createMerger({ plugins: [standardMergePlugin, ...(options.plugins ?? [])] });
}

let standardMerger: Merger | undefined;

export const cn = ((...inputs: unknown[]) => {
  const merge = (standardMerger ??= createStandardMerger());
  return merge(...(inputs as Parameters<Merger>));
}) as Merger;
