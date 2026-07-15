import type { MergerPlugin, MergerTokenView, ResolveVerdict } from "@teacss/merge";
import { isAllResettableDeclarationToken } from "./all-reset-tokens.generated";
import {
  alignContentValues,
  alignItemsValues,
  alignSelfValues,
  borderCollapseValues,
  boxSizingValues,
  containerKeywords,
  containerTypeValues,
  containValues,
  contentVisibilityValues,
  displayValues,
  flexDirectionValues,
  flexWrapValues,
  interpolateSizeValues,
  justifyContentValues,
  justifyItemsValues,
  justifySelfValues,
  minIntrinsicSizingValues,
  placeContentValues,
  placeItemsValues,
  placeSelfValues,
  textAlignAllValues,
  textAlignLastValues,
  textAlignValues,
  visibilityValues,
} from "./constants";
import { inferNumericFunction, isCssAngleOrZeroValue, isCssAngleValue, isCssColorValue, isCssLengthPercentageValue, isCssLengthValue, isCssNumberOrPercentageValue, isCssWholeValueFunction, isNegativeNumericLiteral, normalizedCssIdentifier, splitTopLevelWhitespace } from "./helpers/css-value-syntax";
import { isValidDropShadowArgument } from "./helpers/filter-syntax";
import { classifyMaskExplicitStop } from "./helpers/mask-syntax";
import { decodeArbitraryValue, isCssVariableToken, splitOpacityModifier } from "./helpers/merge-value-syntax";
import { isValidOpacityModifier } from "./helpers/opacity";
import { hasInvalidTextShadowRadius, isNonnegativeLengthValue } from "./helpers/shadow-syntax";

const generatedGradientTypes = new Set(["linear", "radial", "conic", "repeating-linear", "repeating-radial", "repeating-conic"]);
const gradientKinds = new Set(["linear", "radial", "conic"]);
const transformFunctionPrefixes = new Set(["rotate-x", "rotate-y", "rotate-z", "skew", "skew-x", "skew-y"]);
const filterComponentPrefixes = new Set(["blur", "brightness", "contrast", "grayscale", "hue-rotate", "invert", "filter-opacity", "saturate", "sepia", "drop-shadow"]);
const backdropFilterComponentPrefixes = new Set(["backdrop-blur", "backdrop-brightness", "backdrop-contrast", "backdrop-grayscale", "backdrop-hue-rotate", "backdrop-invert", "backdrop-opacity", "backdrop-saturate", "backdrop-sepia"]);
const nonnegativeFilterComponentPrefixes = new Set(["blur", "brightness", "contrast", "grayscale", "invert", "filter-opacity", "saturate", "sepia", "backdrop-blur", "backdrop-brightness", "backdrop-contrast", "backdrop-grayscale", "backdrop-invert", "backdrop-opacity", "backdrop-saturate", "backdrop-sepia"]);
const filterAmountPrefixes = new Set(["brightness", "contrast", "grayscale", "invert", "filter-opacity", "saturate", "sepia", "backdrop-brightness", "backdrop-contrast", "backdrop-grayscale", "backdrop-invert", "backdrop-opacity", "backdrop-saturate", "backdrop-sepia"]);
const hueRotatePrefixes = new Set(["hue-rotate", "backdrop-hue-rotate"]);
const shadowCompositionFamilies = new Map([
  ["shadow", "shadow"],
  ["inset-shadow", "inset-shadow"],
  ["shadow-outline-width", "shadow-outline-width"],
  ["inset-shadow-outline-width", "inset-shadow-outline-width"],
]);
const globalKeywords = new Set(["inherit", "initial", "revert", "revert-layer", "unset"]);
const isolationValues = new Set(["auto", "isolate", ...globalKeywords]);
const shadowColorPrefixes = new Set(["inset-shadow-outline-color", "inset-shadow-color", "shadow-outline-color", "shadow-outline-offset-color", "shadow-color", "text-shadow-color"]);
const placementValues = new Set(["top", "bottom", "left", "right", "center", "top-left", "top-right", "bottom-left", "bottom-right"]);
const coordinateBoxValues = new Set(["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box"]);
const blendModeValues = new Set(["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity", "plus-lighter"]);
const objectFitValues = new Set(["contain", "cover", "fill", "none", "scale-down"]);
const textRenderingValues = new Set(["auto", "optimizeSpeed", "optimizeLegibility", "geometricPrecision"]);
const imageRenderingValues = new Set(["auto", "crisp-edges", "pixelated", "smooth", "high-quality"]);
const lineWidthValues = new Set(["thin", "medium", "thick"]);
const borderStyleValues = new Set(["solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset", "hidden", "none"]);
const borderImageRepeatValues = new Set(["stretch", "repeat", "round", "space"]);
const overflowClipVisualBoxValues = new Set(["content-box", "padding-box", "border-box"]);
const scrollbarGutterValues = new Set(["auto", "stable"]);
const containerLengthValues = new Set<string>(containerKeywords);
const scrollbarWidthValues = new Set(["auto", "thin", "none"]);
const fontSizeAdjustMetrics = new Set(["cap-height", "ch-width", "ex-height", "ic-height", "ic-width"]);
const fontStyleValues = new Set(["normal", "italic", "oblique"]);
const fontPaletteValues = new Set(["normal", "light", "dark"]);
const transitionBehaviorValues = new Set(["normal", "allow-discrete"]);
const animationDirectionValues = new Set(["normal", "reverse", "alternate", "alternate-reverse"]);
const animationFillValues = new Set(["none", "forwards", "backwards", "both"]);
const animationPlayValues = new Set(["paused", "running"]);
const animationCompositionValues = new Set(["replace", "add", "accumulate"]);
const animationRangeNames = new Set(["normal", "cover", "contain", "entry", "exit", "entry-crossing", "exit-crossing", "scroll"]);
const transitionPropertyValues = new Set(["none", "all", "colors", "opacity", "shadow", "transform"]);
const transitionPresetValues = new Set(["full", ...transitionPropertyValues]);
const transitionPresetAtoms = ["transition-property", "transition-timing-function", "transition-duration"];
const transitionShorthandAtoms = [...transitionPresetAtoms, "transition-delay", "transition-behavior"];
const easingValues = new Set(["linear", "ease", "ease-in", "ease-out", "ease-in-out", "step-start", "step-end"]);
const viewTransitionScopeValues = new Set(["none", "all"]);
const appearanceValues = new Set(["none", "auto", "base", "base-select", "textfield", "menulist-button", "button", "searchfield", "textarea", "checkbox", "radio", "menulist", "listbox", "meter", "progress-bar"]);
const colorSchemeValues = new Set(["normal", "dark", "light", "light-dark", "dark-light", "only-dark", "only-light"]);
const cursorValues = new Set([
  "auto",
  "default",
  "none",
  "context-menu",
  "help",
  "pointer",
  "progress",
  "wait",
  "cell",
  "crosshair",
  "text",
  "vertical-text",
  "alias",
  "copy",
  "move",
  "no-drop",
  "not-allowed",
  "grab",
  "grabbing",
  "all-scroll",
  "col-resize",
  "row-resize",
  "n-resize",
  "e-resize",
  "s-resize",
  "w-resize",
  "ne-resize",
  "nw-resize",
  "se-resize",
  "sw-resize",
  "ew-resize",
  "ns-resize",
  "nesw-resize",
  "nwse-resize",
  "zoom-in",
  "zoom-out",
]);
const fieldSizingValues = new Set(["fixed", "content"]);
const pointerEventsValues = new Set(["auto", "none", "visiblePainted", "visibleFill", "visibleStroke", "visible", "painted", "fill", "stroke", "all", "bounding-box"]);
const resizeValues = new Set(["none", "both", "horizontal", "vertical", "block", "inline"]);
const userSelectValues = new Set(["auto", "text", "none", "contain", "all"]);
const caretAnimationValues = new Set(["auto", "manual"]);
const interactivityValues = new Set(["auto", "inert"]);
const windowDragValues = new Set(["none", "move"]);
const forcedColorAdjustValues = new Set(["auto", "none", "preserve-parent-color"]);
const caretShapeValues = new Set(["auto", "bar", "block", "underscore"]);
const printColorAdjustValues = new Set(["economy", "exact"]);
const readingFlowValues = new Set(["normal", "source-order", "flex-visual", "flex-flow", "grid-rows", "grid-columns", "grid-order"]);
const positionValues = new Set(["static", "relative", "absolute", "sticky", "fixed", ...globalKeywords]);
const borderCollapseValueSet = new Set<string>(borderCollapseValues);
const boxSizingValueSet = new Set<string>(boxSizingValues);
const containValueSet = new Set<string>(containValues);
const containerTypeValueSet = new Set<string>(containerTypeValues);
const contentVisibilityValueSet = new Set<string>(contentVisibilityValues);
const displayValueSet = new Set<string>(displayValues);
const flexDirectionValueSet = new Set<string>(flexDirectionValues);
const flexWrapValueSet = new Set<string>(flexWrapValues);
const visibilityValueSet = new Set<string>(visibilityValues);
const minIntrinsicSizingValueSet = new Set<string>(minIntrinsicSizingValues);
const interpolateSizeValueSet = new Set<string>(interpolateSizeValues);
const gridTemplateValues = new Set(["none", "subgrid", "stretch"]);
const gridAutoTrackValues = new Set(["auto", "min", "max", "fr"]);
const spatialNavigationContainValues = new Set(["auto", "contain"]);
const spatialNavigationActionValues = new Set(["auto", "focus", "scroll"]);
const spatialNavigationFunctionValues = new Set(["normal", "grid"]);
const zIndexKeywords = new Set(["auto"]);
const orderKeywords = new Set(["first", "last"]);
const alignmentValuesByPrefix = new Map<string, ReadonlySet<string>>([
  ["justify-content", new Set(justifyContentValues)],
  ["justify-items", new Set(justifyItemsValues)],
  ["justify-self", new Set(justifySelfValues)],
  ["align-content", new Set(alignContentValues)],
  ["align-items", new Set(alignItemsValues)],
  ["align-self", new Set(alignSelfValues)],
  ["place-content", new Set(placeContentValues)],
  ["place-items", new Set(placeItemsValues)],
  ["place-self", new Set(placeSelfValues)],
  ["text-align", new Set(textAlignValues)],
  ["text-align-all", new Set(textAlignAllValues)],
  ["text-align-last", new Set(textAlignLastValues)],
]);
const cssNumberRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/i;
const nonnegativeCssNumberRe = /^\+?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/i;
const cssPercentageRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?%$/i;
const cssAngleRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?(?:deg|grad|rad|turn)$/i;
const cssLengthPercentageRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?(?:%|px|pt|pc|in|cm|mm|q|r?(?:em|ex|cap|ch|ic|lh)|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max))$/i;
const nonnegativeCssLengthPercentageRe = /^\+?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?(?:%|px|pt|pc|in|cm|mm|q|r?(?:em|ex|cap|ch|ic|lh)|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max))$/i;
const motionLengthPercentageRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?(?:px|pt|pc|q|%|r?(?:em|ex|lh|cap|ch|ic)|(?:[sld]?v|cq)(?:[whib]|min|max)|in|cm|mm)?$/i;
const resolutionRe = /^\+?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?(?:dpi|dpcm|dppx|x)$/i;
const gridAutoTrackSpacingRe = /^(?:-?(?:\d+|\d*\.\d+)(?:px|pt|pc|%|r?(?:em|ex|lh|cap|ch|ic)|(?:[sld]?v|cq)(?:[whib]|min|max)|in|cm|mm|rpx)?|(?:px|[sld]?v[wh]))$/i;
const maskEdgeSides: Record<string, string[]> = {
  x: ["left", "right"],
  y: ["top", "bottom"],
  t: ["top"],
  b: ["bottom"],
  l: ["left"],
  r: ["right"],
};

interface ImageInfo {
  namespace: "bg" | "border" | "mask";
  kind: string;
  generic?: boolean;
  family?: string;
}

interface GradientStopInfo {
  scope: string;
  index: string;
  none: boolean;
}

function atom(namespace: string, ...parts: string[]): string {
  return `standard:${namespace}:${parts.join(":")}`;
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
    const separator = depth === 0 && (char === "_" || /\s/.test(char));
    if (separator) {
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
  if (value == null) return false;
  if (value === "none" || globalKeywords.has(value) || value.startsWith("$")) return true;
  if (!value.startsWith("[") || !value.endsWith("]")) return false;
  const inner = value.slice(1, -1).trim();
  return inner === "none" || globalKeywords.has(inner) || /^var\(/.test(inner);
}

function individualTransformGroup(token: MergerTokenView): string[] | null {
  const axisMatch = token.prefix.match(/^(translate|scale)-([xyz])$/);
  if (axisMatch) return [`${axisMatch[1]}-${axisMatch[2]}`];
  if (token.prefix !== "translate" && token.prefix !== "scale") return null;

  if (directIndividualRoot(token)) return [`${token.prefix}-x`, `${token.prefix}-y`, `${token.prefix}-z`];
  const count = token.value == null ? null : bracketComponentCount(token.value);
  if (token.prefix === "translate") {
    if (count != null && count >= 3) return ["translate-x", "translate-y", "translate-z"];
    if (count === 2) return ["translate-x", "translate-y"];
    return ["translate-x"];
  }
  return count != null && count >= 3 ? ["scale-x", "scale-y", "scale-z"] : ["scale-x", "scale-y"];
}

function childSpacingGroup(token: MergerTokenView): string[] | null {
  const axis = token.prefix.match(/^space-(x|y|a|c)$/)?.[1];
  if (axis == null || token.value == null) return null;
  return [atom("space", axis, token.value === "reverse" ? "reverse" : "value")];
}

function maskGradientFamily(token: MergerTokenView): string | null {
  if (token.value != null) return null;
  return token.prefix.match(/^mask-g-(linear|radial|conic)$/)?.[1] ?? null;
}

interface MaskStopGroupInfo {
  kind: string;
  index: string;
  field: string;
  sides?: string[];
}

function maskStopGroupInfo(token: MergerTokenView): MaskStopGroupInfo | null {
  const parts = token.prefix.split("-");
  if (parts[0] !== "mask") return null;
  const kind = parts[1];
  if (token.value == null || token.value.length === 0) return null;

  const sides = maskEdgeSides[kind];
  if (!sides) return null;
  if (parts.length === 4 && /^[19]$/.test(parts[2]) && (parts[3] === "color" || parts[3] === "position") && classifyMaskExplicitStop(parts[3], token.value) != null) return { kind: "edge", sides, index: parts[2], field: parts[3] };
  return null;
}

function generatedGradientGroup(token: MergerTokenView): string[] | null {
  const prefix = token.prefix;
  const value = token.value;
  if (prefix === "bg-image") return ["background-image"];
  if (prefix === "border-image") return ["border-image-source", "border-image-slice", "border-image-width", "border-image-outset", "border-image-repeat"];
  if (prefix === "border-image-source") return ["border-image-source"];

  if (prefix === "bg-g" && value != null && generatedGradientTypes.has(value)) return ["background-image", atom("bg", "gradient", "source"), atom("bg", "gradient", "type")];
  if (prefix === "border-g" && value != null && generatedGradientTypes.has(value)) return ["border-image-source", atom("border", "gradient", "source"), atom("border", "gradient", "type")];
  if (prefix === "mask-g" && value != null && gradientKinds.has(value)) return ["mask-image", atom("mask", "single-gradient", "source"), atom("mask", "single-gradient", "type")];
  const maskFamily = maskGradientFamily(token);
  if (maskFamily != null) return ["mask-image", "mask-composite", atom("mask", "generated-gradient", "source"), atom("mask", "generated-gradient", maskFamily)];

  return null;
}

function gradientComponentGroup(token: MergerTokenView): string[] | null {
  const familyComponent = token.prefix.match(/^mask-g-(linear|radial|conic)-(to|angle|shape|at|from|pivot|in)$/);
  if (familyComponent) {
    const [, family, rawName] = familyComponent;
    const name = rawName === "to" || rawName === "angle" ? "linear" : rawName === "from" ? "conic" : rawName;
    const valid = (family === "linear" && (name === "linear" || name === "in")) || (family === "radial" && (name === "shape" || name === "at" || name === "in")) || (family === "conic" && (name === "conic" || name === "pivot" || name === "in"));
    return valid ? [atom("g", "mask", family, name)] : null;
  }

  const familyStop = token.prefix.match(/^mask-g-(linear|radial|conic)-([1-9])(?:-(color|position|angle))?$/);
  if (familyStop) {
    if (token.value == null || token.value.length === 0) return null;
    const [, family, index, field] = familyStop;
    const validField = field === "color" || ((family === "linear" || family === "radial") && field === "position") || (family === "conic" && field === "angle");
    if (field == null && token.value !== "none") return null;
    if (field != null && (token.value === "none" || !validField)) return null;
    return [atom("g", "mask", family, "stop", index, "active"), atom("g", "mask", family, "stop", index, field ?? "none")];
  }

  const component = token.prefix.match(/^(?:(bg|border|mask)-)?g-(to|angle|from|at|pivot|shape|in)$/);
  if (component) {
    const scope = component[1] ?? "global";
    const name = component[2] === "to" || component[2] === "angle" ? "linear" : component[2] === "from" ? "conic" : component[2];
    return [atom("g", scope, name)];
  }

  const stop = token.prefix.match(/^(?:(bg|border|mask)-)?g-([1-9])(?:-(color|position|angle))?$/);
  if (!stop) return null;
  if (token.value == null || token.value.length === 0) return null;
  const [, rawScope, index, field] = stop;
  const scope = rawScope ?? "global";
  if (field == null && token.value !== "none") return null;
  if (field != null && token.value === "none") return null;
  const props = [atom("g", scope, "stop", index, "active")];
  props.push(atom("g", scope, "stop", index, field ?? "none"));
  return props;
}

function maskGroup(token: MergerTokenView): string[] | null {
  if (!token.prefix.startsWith("mask-")) return null;
  if (token.prefix === "mask-image") return ["mask-image"];
  if (token.prefix === "mask-composite") return ["mask-composite"];

  const stop = maskStopGroupInfo(token);
  if (stop != null) {
    const groups = ["mask-image", "mask-composite"];
    if (stop.sides) groups.push(...stop.sides.map((side) => atom("mask", "edge", side, stop.index, stop.field)));
    return groups;
  }

  return null;
}

function imageInfo(token: MergerTokenView): ImageInfo | null {
  const prefix = token.prefix;
  if (prefix === "bg-image") return { namespace: "bg", kind: "image", generic: true };
  if (prefix === "bg-g" && token.value != null && generatedGradientTypes.has(token.value)) return { namespace: "bg", kind: "gradient" };
  if (prefix === "border-image" || prefix === "border-image-source") return { namespace: "border", kind: "image", generic: true };
  if (prefix === "border-g" && token.value != null && generatedGradientTypes.has(token.value)) return { namespace: "border", kind: "gradient" };
  if (prefix === "mask-image") return { namespace: "mask", kind: "image", generic: true };
  if (prefix === "mask-g" && token.value != null && gradientKinds.has(token.value)) return { namespace: "mask", kind: "single-gradient" };
  const maskFamily = maskGradientFamily(token);
  if (maskFamily != null) return { namespace: "mask", kind: "generated-gradient", family: maskFamily };
  if (prefix.startsWith("mask-") && maskStopGroupInfo(token)?.kind === "edge") return { namespace: "mask", kind: "edge-gradient" };
  return null;
}

function gradientStopInfo(token: MergerTokenView): GradientStopInfo | null {
  const familyStop = token.prefix.match(/^mask-g-(linear|radial|conic)-([1-9])(?:-(color|position|angle))?$/);
  if (familyStop) {
    if (token.value == null || token.value.length === 0) return null;
    const [, family, index, field] = familyStop;
    const validField = field === "color" || ((family === "linear" || family === "radial") && field === "position") || (family === "conic" && field === "angle");
    const none = field == null && token.value === "none";
    if (!none && !validField) return null;
    if (field != null && token.value === "none") return null;
    return { scope: `mask-${family}`, index, none };
  }

  const stop = token.prefix.match(/^(?:(bg|border|mask)-)?g-([1-9])(?:-(color|position|angle))?$/);
  if (!stop) return null;
  if (token.value == null || token.value.length === 0) return null;
  const scope = stop[1] ?? "global";
  const none = stop[3] == null && token.value === "none";
  if (stop[3] == null && !none) return null;
  if (stop[3] != null && token.value === "none") return null;
  return { scope, index: stop[2], none };
}

function resolveImage(earlier: MergerTokenView, later: MergerTokenView, fallback: ResolveVerdict): ResolveVerdict | null {
  const a = imageInfo(earlier);
  const b = imageInfo(later);
  if (!a || !b) return null;
  if (a.namespace !== b.namespace) return null;
  if (earlier.prefix === "border-image" && later.prefix === "border-image-source") {
    if (earlier.important && !later.important) return "later";
    return "none";
  }
  if (a.generic || b.generic) {
    if (earlier.important !== later.important) return earlier.important ? "later" : "earlier";
    return "earlier";
  }
  if (a.kind !== b.kind) {
    if (earlier.important !== later.important) return earlier.important ? "later" : "earlier";
    return "earlier";
  }
  if (a.kind === "generated-gradient" && b.kind === "generated-gradient" && a.family !== b.family) return "none";
  return fallback === "none" ? "none" : null;
}

function resolveGradientStop(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  const a = gradientStopInfo(earlier);
  const b = gradientStopInfo(later);
  if (!a || !b) return null;
  if (a.scope !== b.scope || a.index !== b.index) return null;
  if (!a.none && !b.none) return null;
  if (earlier.important !== later.important) return earlier.important ? "later" : "earlier";
  return "earlier";
}

function resolveRawTransform(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  const earlierIsRaw = earlier.prefix === "transform";
  const laterIsRaw = later.prefix === "transform";
  const earlierIsFunction = transformFunctionPrefixes.has(earlier.prefix);
  const laterIsFunction = transformFunctionPrefixes.has(later.prefix);
  if (!(earlierIsRaw && laterIsFunction) && !(earlierIsFunction && laterIsRaw)) return null;
  if (earlier.important !== later.important) return earlier.important ? "later" : "earlier";
  return "earlier";
}

function resolveShadowComposition(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  const earlierFamily = shadowCompositionFamilies.get(earlier.prefix);
  const laterFamily = shadowCompositionFamilies.get(later.prefix);
  if (earlierFamily == null || laterFamily == null || earlierFamily === laterFamily) return null;
  const earlierResetsProperty = (earlier.prefix === "shadow" || earlier.prefix === "inset-shadow") && earlier.value != null && globalKeywords.has(earlier.value);
  const laterResetsProperty = (later.prefix === "shadow" || later.prefix === "inset-shadow") && later.value != null && globalKeywords.has(later.value);
  if (earlierResetsProperty || laterResetsProperty) return earlier.important && !later.important ? "later" : "earlier";
  return "none";
}

function filterSurface(token: MergerTokenView): "filter" | "backdrop-filter" | null {
  if (token.prefix === "filter" || filterComponentPrefixes.has(token.prefix)) return "filter";
  if (token.prefix === "backdrop-filter" || backdropFilterComponentPrefixes.has(token.prefix)) return "backdrop-filter";
  return null;
}

function decodedBracketValue(value: string): string {
  return value.startsWith("[") && value.endsWith("]") ? value.slice(1, -1).replaceAll("_", " ") : value;
}

function isDirectNegativeTokenValue(value: string): boolean {
  return /^\s*-(?:\d|\.\d)/.test(decodedBracketValue(value));
}

function isValidFilterAmountValue(value: string): boolean {
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) return !isDirectNegativeTokenValue(arbitrary) && isCssNumberOrPercentageValue(arbitrary);
  if (value.startsWith("[") || value.endsWith("]")) return false;
  if (isCssVariableToken(value)) return true;
  if (value.startsWith("-")) return false;
  return nonnegativeCssNumberRe.test(value) || /^\+?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?%$/i.test(value);
}

function isValidFilterLengthValue(value: string): boolean {
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) return !isDirectNegativeTokenValue(arbitrary) && isCssLengthValue(arbitrary);
  if (value.startsWith("[") || value.endsWith("]")) return false;
  if (isCssVariableToken(value)) return true;
  if (value.startsWith("-") || value.includes("%") || /rpx$/i.test(value)) return false;
  return nonnegativeCssNumberRe.test(value) || nonnegativeCssLengthPercentageRe.test(value) || /^(?:px|[sld]?v[wh])$/i.test(value);
}

function isValidHueRotateValue(value: string): boolean {
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) return isCssAngleOrZeroValue(arbitrary);
  if (value.startsWith("[") || value.endsWith("]")) return false;
  return isCssVariableToken(value) || cssNumberRe.test(value) || cssAngleRe.test(value);
}

function isClearlyMalformedIndirectValue(value: string): boolean {
  if (value.startsWith("[")) {
    const decoded = decodeArbitraryValue(value);
    return decoded == null || decoded.trim().length === 0;
  }
  return value.startsWith("$") && !isCssVariableToken(value);
}

function hasValidArbitraryColorOpacity(token: MergerTokenView): boolean {
  const value = token.value;
  const acceptsColorOpacity = (token.prefix.endsWith("-color") && token.prefix !== "scrollbar-color") || token.prefix === "scrollbar-thumb" || token.prefix === "scrollbar-track";
  if (value == null || !acceptsColorOpacity) return false;
  const [color, opacity] = splitOpacityModifier(value);
  const decoded = decodeArbitraryValue(color);
  return decoded != null && decoded.trim().length > 0 && opacity != null && isValidOpacityModifier(opacity);
}

function isValidIndirectValue(value: string, { globals = true } = {}): boolean {
  if (value.startsWith("[")) return decodeArbitraryValue(value) != null;
  if (value.startsWith("$")) return isCssVariableToken(value);
  return globals && globalKeywords.has(value);
}

function isClearlyInvalidEnumValue(value: string, allowed: ReadonlySet<string>, { globals = true } = {}): boolean {
  return !allowed.has(value) && !isValidIndirectValue(value, { globals });
}

function isClearlyInvalidAlphaValue(value: string): boolean {
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) return !isCssNumberOrPercentageValue(arbitrary);
  return !cssNumberRe.test(value) && !cssPercentageRe.test(value) && !isCssVariableToken(value) && !globalKeywords.has(value);
}

function isClearlyInvalidChildSpacingValue(value: string): boolean {
  if (value === "reverse") return false;
  if (isClearlyInvalidNumericFraction(value, true)) return true;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) {
    const components = splitTopLevelWhitespace(arbitrary);
    if (components.length !== 1) return true;
    const component = components[0];
    if (cssLengthPercentageRe.test(component)) return false;
    if (cssNumberRe.test(component)) return Number(component) !== 0;
    const type = inferNumericFunction(component, new Set(), false, true);
    return type !== "length" && type !== "percentage" && type !== "length-percentage" && type !== "unknown";
  }
  if (value.startsWith("[") || value.endsWith("]")) return true;
  return value === "auto" || globalKeywords.has(value);
}

function numericFractionResult(value: string): number | "invalid" | undefined {
  const parts = value.split("/");
  if (parts.length === 1 || !parts.every((part) => cssNumberRe.test(part))) return;
  if (parts.length !== 2) return "invalid";
  const result = Number(parts[0]) / Number(parts[1]);
  return Number.isFinite(result) ? result : "invalid";
}

function isClearlyInvalidNumericFraction(value: string, allowNegative: boolean): boolean {
  const result = numericFractionResult(value);
  return result === "invalid" || (typeof result === "number" && !allowNegative && result < 0);
}

function isClearlyInvalidPaddingValue(value: string): boolean {
  if (value === "auto" || value === "a" || value.startsWith("-") || isClearlyInvalidNumericFraction(value, false)) return true;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return false;
  if (globalKeywords.has(normalizedCssIdentifier(arbitrary.trim()))) return false;
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length < 1 || components.length > 4 || components.some((component) => !isValidLengthPercentageComponent(component));
}

function isClearlyInvalidSizeValue(prefix: string, value: string): boolean {
  const match = prefix.match(/^(?:(min|max)-)?(?:[wh]|[ac]-size)$/);
  if (match == null) return false;
  const kind = match[1] === "min" ? "minimum" : match[1] === "max" ? "maximum" : "preferred";
  if (value.startsWith("-") || isClearlyInvalidNumericFraction(value, false)) return true;

  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) {
    if (splitTopLevelWhitespace(arbitrary).some(isNegativeNumericLiteral)) return true;
    const keyword = normalizedCssIdentifier(arbitrary.trim());
    return kind === "maximum" ? keyword === "auto" : keyword === "none";
  }

  return kind === "maximum" ? value === "auto" || value === "a" : value === "none";
}

function isClearlyInvalidColorValue(value: string): boolean {
  const [color, opacity] = splitOpacityModifier(value);
  if (opacity != null && !isValidOpacityModifier(opacity)) return true;
  const decoded = decodeArbitraryValue(color) ?? color;
  return splitTopLevelCommas(decoded).some((item) => !item || item.toLowerCase() === "none");
}

function isClearlyInvalidSvgColorValue(value: string, allowList: boolean): boolean {
  const [color, opacity] = splitOpacityModifier(value);
  if (opacity != null && !isValidOpacityModifier(opacity)) return true;
  if (globalKeywords.has(color) && opacity == null) return false;
  if (isCssVariableToken(color)) return false;

  const arbitrary = decodeArbitraryValue(color);
  if (color.startsWith("[") && arbitrary == null) return true;
  if (arbitrary != null && isCssWholeValueFunction(arbitrary, isCssColorValue)) return false;
  const colors = splitTopLevelCommas(arbitrary ?? color);
  if ((!allowList && colors.length !== 1) || (opacity != null && colors.length !== 1)) return true;
  if (arbitrary != null) return colors.some((item) => !isCssColorValue(item));

  return colors.some((item) => {
    if (item === "current" || isCssColorValue(item)) return false;
    return item.startsWith("#") || item.includes("(") || item.includes(")") || item.toLowerCase() === "none";
  });
}

function isValidMotionDistance(value: string): boolean {
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) return isCssLengthPercentageValue(arbitrary);
  if (isCssVariableToken(value) || globalKeywords.has(value)) return true;
  if (/rpx$/i.test(value)) return false;
  return motionLengthPercentageRe.test(value) || /^(?:px|[sld]?v[wh])$/i.test(value);
}

function isValidFraction(value: string): boolean {
  const parts = value.split("/");
  if (parts.length !== 2 || !cssNumberRe.test(parts[0]) || !cssNumberRe.test(parts[1])) return false;
  const fraction = Number(parts[0]) / Number(parts[1]);
  return Number.isFinite(fraction) && fraction >= 0;
}

function isValidLengthPercentageComponent(value: string): boolean {
  if (cssNumberRe.test(value)) return Number(value) === 0;
  if (nonnegativeCssLengthPercentageRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set(), false, true);
  return type === "unknown" || type === "length" || type === "percentage" || type === "length-percentage";
}

function isClearlyInvalidStrokeWidth(value: string): boolean {
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) {
    if (globalKeywords.has(arbitrary)) return false;
    if (isCssWholeValueFunction(arbitrary, isValidLengthPercentageComponent)) return false;
    const widths = splitTopLevelCommas(arbitrary);
    return widths.some((width) => !lineWidthValues.has(width) && !isValidLengthPercentageComponent(width));
  }
  if (value.startsWith("[") || value.endsWith("]")) return true;
  if (isCssVariableToken(value) || globalKeywords.has(value)) return false;
  if (lineWidthValues.has(value) || nonnegativeCssNumberRe.test(value) || nonnegativeCssLengthPercentageRe.test(value) || isValidFraction(value)) return false;
  return true;
}

function isClearlyInvalidDasharray(value: string): boolean {
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) {
    if (isCssWholeValueFunction(arbitrary)) return false;
    const components = splitTopLevelCommas(arbitrary).flatMap(splitTopLevelWhitespace);
    return components.length === 0 || components.some((component) => !isValidLengthPercentageComponent(component));
  }
  if (value.startsWith("[") || value.endsWith("]")) return true;
  if (value === "none" || isCssVariableToken(value) || globalKeywords.has(value)) return false;
  return !nonnegativeCssNumberRe.test(value) && !nonnegativeCssLengthPercentageRe.test(value);
}

function isClearlyInvalidImageOrientation(value: string): boolean {
  if (value === "from-image" || value === "none" || value === "flip" || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return true;
  const normalized = arbitrary.trim();
  const isOrientation = (candidate: string) => {
    if (candidate === "flip" || isCssAngleValue(candidate)) return true;
    const candidateAngle = candidate.startsWith("flip ") ? candidate.slice(5).trim() : candidate.endsWith(" flip") ? candidate.slice(0, -5).trim() : "";
    return isCssAngleValue(candidateAngle);
  };
  if (isCssWholeValueFunction(normalized, isOrientation)) return false;
  if (normalized === "flip" || isCssAngleValue(normalized)) return false;
  const angle = normalized.startsWith("flip ") ? normalized.slice(5).trim() : normalized.endsWith(" flip") ? normalized.slice(0, -5).trim() : normalized;
  return !isCssAngleValue(angle);
}

function isClearlyInvalidContainIntrinsicValue(value: string): boolean {
  if (isValidIndirectValue(value)) {
    const arbitrary = decodeArbitraryValue(value);
    if (arbitrary == null) return false;
    const components = splitTopLevelWhitespace(arbitrary);
    const validSize = (component: string) => component === "none" || (isCssLengthValue(component) && !isDirectNegativeTokenValue(component));
    return components.length === 1 ? !validSize(components[0]) : components.length !== 2 || components[0] !== "auto" || !validSize(components[1]);
  }
  return isDirectNegativeTokenValue(value) || /rpx$/i.test(value);
}

function isClearlyInvalidBorderSpacingValue(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  if (value === "auto" || isDirectNegativeTokenValue(value)) return true;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return value.startsWith("[") || value.endsWith("]");
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length < 1 || components.length > 2 || components.some((component) => !isCssLengthValue(component) || isDirectNegativeTokenValue(component));
}

function isClearlyInvalidOverflowClipMarginValue(value: string): boolean {
  if (isCssVariableToken(value) || globalKeywords.has(value)) return false;
  const decoded = decodeArbitraryValue(value) ?? value;
  const components = splitTopLevelWhitespace(decoded);
  const visualBoxes = components.filter((component) => overflowClipVisualBoxValues.has(component));
  const lengths = components.filter((component) => isCssLengthValue(component) || cssNumberRe.test(component));
  return components.length < 1 || components.length > 2 || visualBoxes.length > 1 || lengths.length > 1 || visualBoxes.length + lengths.length !== components.length;
}

function isClearlyInvalidShapeMarginValue(value: string): boolean {
  if (isCssVariableToken(value) || globalKeywords.has(value)) return false;
  const decoded = decodeArbitraryValue(value) ?? value;
  const components = splitTopLevelWhitespace(decoded);
  if (components.length !== 1 || isDirectNegativeTokenValue(decoded)) return true;
  if (cssLengthPercentageRe.test(decoded)) return false;
  if (cssNumberRe.test(decoded)) return false;
  const type = inferNumericFunction(decoded, new Set(), false, true);
  return type !== "length" && type !== "percentage" && type !== "length-percentage" && type !== "unknown";
}

function isClearlyInvalidTimelineNameValue(value: string): boolean {
  if (value === "none" || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const decoded = decodeArbitraryValue(value) ?? value;
  return decoded.split(",").some((part) => {
    const names = splitTopLevelWhitespace(part.trim());
    return names.length !== 1 || !names[0].startsWith("--") || names[0].length <= 2;
  });
}

function isClearlyInvalidFontSizeValue(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return isDirectNegativeTokenValue(value);
  return splitTopLevelWhitespace(arbitrary).length !== 1 || isDirectNegativeTokenValue(arbitrary) || !isCssLengthPercentageValue(arbitrary);
}

function isClearlyInvalidFontWeightValue(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const candidate = decodeArbitraryValue(value) ?? value;
  if (!cssNumberRe.test(candidate)) return false;
  const weight = Number(candidate);
  return weight < 1 || weight > 1000;
}

function isClearlyInvalidFontSizeAdjustValue(value: string): boolean {
  if (value === "none" || value === "from-font" || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const components = splitTopLevelWhitespace(decodeArbitraryValue(value) ?? value);
  const nonnegativeNumber = (component: string) => nonnegativeCssNumberRe.test(component);
  if (components.length === 1) return !nonnegativeNumber(components[0]);
  return components.length !== 2 || !fontSizeAdjustMetrics.has(components[0]) || (components[1] !== "from-font" && !nonnegativeNumber(components[1]));
}

function isFontStyleAngleWithinRange(value: string): boolean {
  if (!isCssAngleValue(value)) return false;
  const match = /^([+-]?(?:\d+|\d*\.\d+))(deg|grad|rad|turn)$/i.exec(value);
  if (match == null) return true;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const degrees = unit === "grad" ? amount * 0.9 : unit === "rad" ? (amount * 180) / Math.PI : unit === "turn" ? amount * 360 : amount;
  return degrees >= -90 && degrees <= 90;
}

function isClearlyInvalidFontStyleValue(value: string): boolean {
  if (fontStyleValues.has(value) || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return true;
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length !== 2 || components[0] !== "oblique" || !isFontStyleAngleWithinRange(components[1]);
}

function isClearlyInvalidFontPaletteValue(value: string): boolean {
  if (fontPaletteValues.has(value) || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  if (!value.startsWith("[") || !value.endsWith("]")) return true;
  const arbitrary = decodedBracketValue(value);
  return !/^--[-_A-Za-z0-9]+$/.test(arbitrary) && !(arbitrary.startsWith("palette-mix(") && arbitrary.endsWith(")"));
}

function arbitraryComponents(value: string): string[] | undefined {
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null || splitTopLevelCommas(arbitrary).length !== 1) return;
  return splitTopLevelWhitespace(arbitrary);
}

function isValidSignedFraction(value: string): boolean {
  const parts = value.split("/");
  return parts.length === 2 && cssNumberRe.test(parts[0]) && cssNumberRe.test(parts[1]) && Number(parts[1]) !== 0;
}

function isClearlyInvalidPerspectiveValue(value: string): boolean {
  if (value === "none" || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) return isDirectNegativeTokenValue(arbitrary) || !isCssLengthValue(arbitrary);
  return !isValidFilterLengthValue(value);
}

function isClearlyInvalidTranslateValue(prefix: string, value: string): boolean {
  const axis = prefix.match(/^translate-([xyz])$/)?.[1];
  if (axis == null && (value === "none" || globalKeywords.has(value))) return false;
  if (axis != null && globalKeywords.has(value)) return true;
  if (isCssVariableToken(value)) return false;

  const components = arbitraryComponents(value);
  if (components != null) {
    if (axis == null && components.length === 1 && (components[0] === "none" || globalKeywords.has(components[0]))) return false;
    if (components.length < 1 || components.length > 3 || (axis != null && components.length !== 1)) return true;
    if (!components.slice(0, 2).every(isCssLengthPercentageValue)) return true;
    if (components[2] != null && !isCssLengthValue(components[2])) return true;
    return axis === "z" && !isCssLengthValue(components[0]);
  }
  if (value.startsWith("[") || value.endsWith("]")) return true;
  if (value === "full") return axis === "z";
  return !cssNumberRe.test(value) && !cssLengthPercentageRe.test(value) && !isValidSignedFraction(value);
}

function isClearlyInvalidScaleValue(prefix: string, value: string): boolean {
  const axis = prefix.match(/^scale-([xyz])$/)?.[1];
  if (axis == null && (value === "none" || globalKeywords.has(value))) return false;
  if (axis != null && globalKeywords.has(value)) return true;
  if (isCssVariableToken(value)) return false;
  const components = arbitraryComponents(value);
  if (components != null) {
    if (axis == null && components.length === 1 && (components[0] === "none" || globalKeywords.has(components[0]))) return false;
    return components.length < 1 || components.length > 3 || (axis != null && components.length !== 1) || components.some((component) => !isCssNumberOrPercentageValue(component));
  }
  if (value.startsWith("[") || value.endsWith("]")) return true;
  return !cssNumberRe.test(value) && !cssPercentageRe.test(value) && !isValidSignedFraction(value);
}

function isClearlyInvalidRotateValue(prefix: string, value: string): boolean {
  const axis = prefix.match(/^rotate-([xyz])$/)?.[1];
  if (axis == null && (value === "none" || globalKeywords.has(value))) return false;
  if (axis != null && globalKeywords.has(value)) return true;
  if (isCssVariableToken(value)) return false;
  const components = arbitraryComponents(value);
  if (components != null) {
    if (axis != null) return components.length !== 1 || !isCssAngleOrZeroValue(components[0]);
    if (components.length === 1) return !isCssAngleOrZeroValue(components[0]);
    if (components.length === 2) return !/^(?:x|y|z)$/.test(components[0]) || !isCssAngleOrZeroValue(components[1]);
    return components.length !== 4 || components.slice(0, 3).some((component) => !cssNumberRe.test(component)) || !isCssAngleOrZeroValue(components[3]);
  }
  if (value.startsWith("[") || value.endsWith("]")) return true;
  return !cssNumberRe.test(value) && !cssAngleRe.test(value);
}

function isClearlyInvalidSkewValue(prefix: string, value: string): boolean {
  if (isCssVariableToken(value)) return false;
  const axis = prefix === "skew" ? undefined : prefix.slice(-1);
  const components = arbitraryComponents(value);
  if (components != null) return components.length < 1 || components.length > 2 || (axis != null && components.length !== 1) || components.some((component) => !isCssAngleOrZeroValue(component));
  if (value.startsWith("[") || value.endsWith("]")) return true;
  return !cssNumberRe.test(value) && !cssAngleRe.test(value);
}

function isClearlyInvalidZoomValue(value: string): boolean {
  if (value === "normal" || value === "reset" || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  const candidate = arbitrary ?? value;
  return isDirectNegativeTokenValue(candidate) || !isCssNumberOrPercentageValue(candidate);
}

function isClearlyInvalidInitialLetterValue(value: string): boolean {
  if (value === "normal" || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const components = splitTopLevelWhitespace(decodeArbitraryValue(value) ?? value);
  const size = (component: string) => cssNumberRe.test(component) && Number(component) >= 1;
  const sink = (component: string) => /^[1-9]\d*$/.test(component);
  if (components.length === 1) return !size(components[0]);
  if (components.length !== 2) return true;
  return !(size(components[0]) && (sink(components[1]) || components[1] === "drop" || components[1] === "raise")) && !((components[0] === "drop" || components[0] === "raise") && size(components[1]));
}

function isClearlyInvalidCounterValue(value: string): boolean {
  if (value === "none" || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const components = splitTopLevelWhitespace(decodeArbitraryValue(value) ?? value);
  if (components.length === 0) return true;
  let hasName = false;
  let previousWasInteger = false;
  for (const component of components) {
    if (/^[+-]?\d+$/.test(component)) {
      if (!hasName || previousWasInteger) return true;
      previousWasInteger = true;
      continue;
    }
    if (component === "none" || !/^(?:-?[_A-Za-z]|--[_A-Za-z])[-_A-Za-z0-9]*$/.test(component)) return true;
    hasName = true;
    previousWasInteger = false;
  }
  return false;
}

function isNegativeTimeLiteral(value: string): boolean {
  const match = value.match(/^([+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?)(?:ms|s)?$/i);
  return match != null && Number(match[1]) < 0;
}

// Keep the lightweight merger browser-safe: importing the runtime timing helper
// would retain its theme/constants dependencies in the published `./merge` chunk.
function isCssTimeValue(value: string): boolean {
  if (/^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?(?:ms|s)$/i.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "time" || type === "unknown";
}

function isCssNumberValue(value: string): boolean {
  if (cssNumberRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "number" || type === "unknown";
}

function isCssPercentageValue(value: string): boolean {
  if (cssPercentageRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "percentage" || type === "unknown";
}

function easingFunctionArguments(value: string, name: string): string | undefined {
  const prefix = `${name}(`;
  return value.startsWith(prefix) && value.endsWith(")") ? value.slice(prefix.length, -1) : undefined;
}

function isCubicBezier(value: string): boolean {
  const args = easingFunctionArguments(value, "cubic-bezier");
  if (args == null) return false;
  const components = splitTopLevelCommas(args);
  if (components.length !== 4 || components.some((component) => !isCssNumberValue(component))) return false;
  return [components[0], components[2]].every((component) => !cssNumberRe.test(component) || (Number(component) >= 0 && Number(component) <= 1));
}

function isStepsEasing(value: string): boolean {
  const args = easingFunctionArguments(value, "steps");
  if (args == null) return false;
  const components = splitTopLevelCommas(args);
  if (components.length < 1 || components.length > 2) return false;
  const count = components[0];
  const position = components[1] ?? "end";
  const positions = new Set(["jump-start", "jump-end", "jump-none", "jump-both", "start", "end"]);
  if (!positions.has(position)) return false;
  if (cssNumberRe.test(count)) return Number.isInteger(Number(count)) && Number(count) >= (position === "jump-none" ? 2 : 1);
  const type = inferNumericFunction(count, new Set());
  return type === "number" || type === "unknown";
}

function isLinearEasing(value: string): boolean {
  const args = easingFunctionArguments(value, "linear");
  if (args == null) return false;
  const stops = splitTopLevelCommas(args);
  return (
    stops.length > 0 &&
    stops.every((stop) => {
      const components = splitTopLevelWhitespace(stop);
      return components.length >= 1 && components.length <= 3 && isCssNumberValue(components[0]) && components.slice(1).every(isCssPercentageValue);
    })
  );
}

function isCssEasingValue(value: string): boolean {
  const items = splitTopLevelCommas(value);
  return items.length > 0 && items.every((item) => easingValues.has(item) || isCubicBezier(item) || isStepsEasing(item) || isLinearEasing(item) || inferNumericFunction(item, new Set()) === "unknown");
}

function isClearlyInvalidTimeList(value: string, { allowAuto = false, nonnegative = false } = {}): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  const items = splitTopLevelCommas(arbitrary ?? value);
  if (items.length === 0) return true;
  return items.some((item) => {
    if (allowAuto && item === "auto") return false;
    const valid = arbitrary == null ? cssNumberRe.test(item) || isCssTimeValue(item) : isCssTimeValue(item);
    return !valid || (nonnegative && isNegativeTimeLiteral(item));
  });
}

function isClearlyInvalidKeywordList(value: string, allowed: ReadonlySet<string>): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const candidate = decodeArbitraryValue(value) ?? value;
  const items = splitTopLevelCommas(candidate);
  return items.length === 0 || items.some((item) => !allowed.has(item));
}

function isClearlyInvalidAnimationIteration(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const items = splitTopLevelCommas(decodeArbitraryValue(value) ?? value);
  return (
    items.length === 0 ||
    items.some((item) => {
      if (item === "infinite") return false;
      if (cssNumberRe.test(item)) return Number(item) < 0;
      const type = inferNumericFunction(item, new Set());
      return type !== "number" && type !== "unknown";
    })
  );
}

function isClearlyInvalidAnimationTimeline(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const items = splitTopLevelCommas(decodeArbitraryValue(value) ?? value);
  return items.length === 0 || items.some((item) => item !== "auto" && item !== "none" && !/^--[-_a-zA-Z][-_a-zA-Z0-9]*$/.test(item) && !/^(?:scroll|view)\(.*\)$/.test(item));
}

function isAnimationRangeEndpoint(components: string[]): boolean {
  if (components.length === 1) return animationRangeNames.has(components[0]) || isCssLengthPercentageValue(components[0]);
  return components.length === 2 && components[0] !== "normal" && animationRangeNames.has(components[0]) && isCssLengthPercentageValue(components[1]);
}

function isClearlyInvalidAnimationRangeEndpoint(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  const items = splitTopLevelCommas(arbitrary ?? value);
  return items.length === 0 || items.some((item) => !isAnimationRangeEndpoint(splitTopLevelWhitespace(item)));
}

function isValidCustomIdent(value: string): boolean {
  const keyword = value.toLowerCase();
  return keyword !== "default" && !globalKeywords.has(keyword) && /^(?:-?[_A-Za-z]|--[_A-Za-z])[-_A-Za-z0-9]*$/.test(value);
}

function isClearlyInvalidTransitionProperty(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return !transitionPropertyValues.has(value);
  const items = splitTopLevelCommas(arbitrary);
  if (items.length === 1 && (items[0] === "none" || globalKeywords.has(items[0]))) return false;
  return items.length === 0 || items.some((item) => item !== "all" && (item === "none" || !isValidCustomIdent(item)));
}

function transitionGroup(token: MergerTokenView): string[] | null {
  if (token.prefix !== "transition" || token.value == null) return null;
  return transitionPresetValues.has(token.value) ? transitionPresetAtoms : transitionShorthandAtoms;
}

function isCssString(value: string): boolean {
  return /^(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')$/.test(value);
}

function isClearlyInvalidAnimationName(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const items = splitTopLevelCommas(decodeArbitraryValue(value) ?? value);
  return items.length === 0 || items.some((item) => item !== "none" && !isCssString(item) && !isValidCustomIdent(item));
}

function isClearlyInvalidSingleCustomIdent(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const candidate = decodeArbitraryValue(value) ?? value;
  return splitTopLevelCommas(candidate).length !== 1 || splitTopLevelWhitespace(candidate).length !== 1 || !isValidCustomIdent(candidate);
}

function isClearlyInvalidCustomIdentSequence(value: string): boolean {
  if (value === "none" || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const items = splitTopLevelWhitespace(decodeArbitraryValue(value) ?? value);
  return items.length === 0 || items.some((item) => item === "none" || !isValidCustomIdent(item));
}

function isClearlyInvalidSingleKeywordValue(value: string, allowed: ReadonlySet<string>): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const candidate = decodeArbitraryValue(value) ?? value;
  return !globalKeywords.has(candidate) && !allowed.has(candidate);
}

function isClearlyInvalidAccentColor(value: string): boolean {
  const [color, opacity] = splitOpacityModifier(value);
  if (opacity != null && !isValidOpacityModifier(opacity)) return true;
  const arbitrary = decodeArbitraryValue(color);
  if (arbitrary == null) return false;
  return !globalKeywords.has(arbitrary) && (splitTopLevelWhitespace(arbitrary).length !== 1 || !isCssColorValue(arbitrary));
}

function isClearlyInvalidCaretColor(value: string): boolean {
  const [color, opacity] = splitOpacityModifier(value);
  if (opacity != null && !isValidOpacityModifier(opacity)) return true;
  const arbitrary = decodeArbitraryValue(color);
  if (arbitrary == null || globalKeywords.has(arbitrary)) return false;
  const components = splitTopLevelWhitespace(arbitrary);
  const first = components[0];
  const second = components[1];
  return components.length > 2 || first == null || !isCssColorValue(first) || (second != null && second !== "auto" && !isCssColorValue(second));
}

function isClearlyInvalidColorScheme(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return !colorSchemeValues.has(value);
  if (arbitrary === "normal") return false;
  const components = splitTopLevelWhitespace(arbitrary);
  if (components.length === 0 || components.filter((component) => component === "only").length > 1) return true;
  const schemes = components.filter((component) => component !== "only");
  return schemes.length === 0 || schemes.some((component) => component !== "light" && component !== "dark" && (component === "normal" || !isValidCustomIdent(component)));
}

function isValidCursorNumber(value: string): boolean {
  if (cssNumberRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "number" || type === "unknown";
}

function isValidCursorImage(value: string): boolean {
  const components = splitTopLevelWhitespace(value);
  return (components.length === 1 || components.length === 3) && /^(?:url|url-set)\(.+\)$/i.test(components[0]) && components.slice(1).every(isValidCursorNumber);
}

function isClearlyInvalidCursor(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return !cursorValues.has(value);
  const items = splitTopLevelCommas(arbitrary);
  const fallback = items.at(-1);
  return fallback == null || !cursorValues.has(fallback) || items.slice(0, -1).some((item) => !isValidCursorImage(item));
}

function isClearlyInvalidTouchAction(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const candidate = decodeArbitraryValue(value) ?? value;
  if (candidate === "auto" || candidate === "none" || candidate === "manipulation") return false;
  const components = splitTopLevelWhitespace(candidate);
  const horizontal = new Set(["pan-x", "pan-left", "pan-right"]);
  const vertical = new Set(["pan-y", "pan-up", "pan-down"]);
  const horizontalCount = components.filter((component) => horizontal.has(component)).length;
  const verticalCount = components.filter((component) => vertical.has(component)).length;
  return components.length === 0 || components.some((component) => !horizontal.has(component) && !vertical.has(component) && component !== "pinch-zoom") || horizontalCount > 1 || verticalCount > 1 || new Set(components).size !== components.length;
}

function isClearlyInvalidInterestDelay(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return value !== "normal" && !cssNumberRe.test(value) && !isCssTimeValue(value);
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length !== 1 || components.some((component) => component !== "normal" && !isCssTimeValue(component));
}

function isClearlyInvalidNavigationTarget(value: string): boolean {
  if (value === "auto" || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return true;
  const components = splitTopLevelWhitespace(arbitrary);
  if (components.length < 1 || components.length > 2 || !/^#(?:-?[_A-Za-z]|--)[-_A-Za-z0-9]*$/.test(components[0])) return true;
  const target = components[1];
  return target != null && target !== "current" && target !== "root" && !isCssString(target);
}

function isValidNonnegativeLengthComponent(value: string): boolean {
  if (cssNumberRe.test(value)) return Number(value) === 0;
  if (nonnegativeCssLengthPercentageRe.test(value)) return !value.endsWith("%");
  const type = inferNumericFunction(value, new Set());
  return type === "length" || type === "unknown";
}

function isValidNonnegativeNumberComponent(value: string): boolean {
  if (nonnegativeCssNumberRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "number" || type === "unknown";
}

function isValidNonnegativeNumberOrPercentageComponent(value: string): boolean {
  if (isValidNonnegativeNumberComponent(value)) return true;
  if (cssPercentageRe.test(value)) return !/^\s*-/.test(value);
  return inferNumericFunction(value, new Set()) === "percentage";
}

function splitTopLevelSlash(value: string): [string, string | undefined] {
  let depth = 0;
  let quote: string | undefined;
  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === "(") depth++;
    else if (char === ")") depth = Math.max(0, depth - 1);
    else if (char === "/" && depth === 0) return [value.slice(0, index).trim(), value.slice(index + 1).trim()];
  }
  return [value.trim(), undefined];
}

function isClearlyInvalidBorderWidth(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return value === "px" || value.startsWith("-") || value.endsWith("%") || /rpx$/i.test(value);
  if (globalKeywords.has(arbitrary)) return false;
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length !== 1 || (!lineWidthValues.has(components[0]) && !isValidNonnegativeLengthComponent(components[0]));
}

function isClearlyInvalidRadius(value: string, maxComponents: number, allowSlash: boolean): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return value.startsWith("-") || /rpx$/i.test(value);
  if (globalKeywords.has(arbitrary)) return false;
  const [horizontal, vertical] = splitTopLevelSlash(arbitrary);
  if (vertical != null && (!allowSlash || splitTopLevelSlash(vertical)[1] != null)) return true;
  const invalidComponents = (part: string) => {
    const components = splitTopLevelWhitespace(part);
    return components.length < 1 || components.length > maxComponents || components.some((component) => !isValidLengthPercentageComponent(component));
  };
  return invalidComponents(horizontal) || (vertical != null && invalidComponents(vertical));
}

function isClearlyInvalidBorderImageSlice(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return !nonnegativeCssNumberRe.test(value);
  if (globalKeywords.has(arbitrary)) return false;
  const components = splitTopLevelWhitespace(arbitrary);
  const fillCount = components.filter((component) => component === "fill").length;
  const slices = components.filter((component) => component !== "fill");
  return fillCount > 1 || slices.length < 1 || slices.length > 4 || slices.some((slice) => !isValidNonnegativeNumberOrPercentageComponent(slice));
}

function isClearlyInvalidBorderImageWidth(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return !nonnegativeCssNumberRe.test(value);
  if (globalKeywords.has(arbitrary)) return false;
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length < 1 || components.length > 4 || components.some((component) => component !== "auto" && !isValidNonnegativeNumberComponent(component) && !isValidLengthPercentageComponent(component));
}

function isClearlyInvalidBorderImageOutset(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return !nonnegativeCssNumberRe.test(value);
  if (globalKeywords.has(arbitrary)) return false;
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length < 1 || components.length > 4 || components.some((component) => !isValidNonnegativeNumberComponent(component) && !isValidNonnegativeLengthComponent(component));
}

function isClearlyInvalidBorderImageRepeat(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const components = splitTopLevelWhitespace(decodeArbitraryValue(value) ?? value);
  return components.length < 1 || components.length > 2 || components.some((component) => !borderImageRepeatValues.has(component));
}

function isClearlyInvalidGap(value: string, maxComponents: number): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return value.startsWith("-") || /rpx$/i.test(value);
  if (globalKeywords.has(arbitrary)) return false;
  const components = splitTopLevelWhitespace(arbitrary);
  return components.length < 1 || components.length > maxComponents || components.some((component) => !isValidLengthPercentageComponent(component));
}

function isClearlyInvalidFlexShorthand(value: string): boolean {
  if (value === "none" || value === "auto" || value === "initial" || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).some(isNegativeNumericLiteral);
  return !nonnegativeCssNumberRe.test(value);
}

function isClearlyInvalidIntegerValue(value: string, directKeywords: ReadonlySet<string>): boolean {
  if (directKeywords.has(value) || globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return !/^[+-]?\d+$/.test(value);
  const candidate = arbitrary.trim();
  const keyword = normalizedCssIdentifier(candidate);
  if (globalKeywords.has(keyword) || /^[+-]?\d+$/.test(candidate)) return false;
  const type = inferNumericFunction(candidate, new Set());
  return type !== "number" && type !== "unknown";
}

function isClearlyInvalidNonnegativeNumber(value: string): boolean {
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary == null) return !nonnegativeCssNumberRe.test(value);
  const candidate = arbitrary.trim();
  if (globalKeywords.has(normalizedCssIdentifier(candidate))) return false;
  if (isNegativeNumericLiteral(candidate)) return true;
  if (cssNumberRe.test(candidate)) return !nonnegativeCssNumberRe.test(candidate);
  const type = inferNumericFunction(candidate, new Set());
  return type !== "number" && type !== "unknown";
}

function isClearlyInvalidFlexBasis(value: string): boolean {
  if (value === "none" || value.startsWith("-")) return true;
  if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) return normalizedCssIdentifier(arbitrary.trim()) === "none" || splitTopLevelWhitespace(arbitrary).some(isNegativeNumericLiteral);
  const fraction = value.split("/");
  if (fraction.length !== 2 || !fraction.every((component) => cssNumberRe.test(component))) return false;
  const result = Number(fraction[0]) / Number(fraction[1]);
  return !Number.isFinite(result) || result < 0;
}

function isClearlyInvalidGridTemplate(value: string): boolean {
  return !gridTemplateValues.has(value) && !isValidIndirectValue(value) && !/^[1-9]\d*$/.test(value);
}

function isClearlyInvalidGridLine(value: string): boolean {
  if (value === "auto" || isValidIndirectValue(value)) return false;
  return !/^-?\d+$/.test(value) || Number(value) === 0;
}

function isClearlyInvalidGridSpan(value: string): boolean {
  return value !== "full" && !/^[1-9]\d*$/.test(value);
}

function isClearlyInvalidGridAutoTrack(value: string): boolean {
  if (gridAutoTrackValues.has(value) || isValidIndirectValue(value)) return false;
  return !gridAutoTrackSpacingRe.test(value) || Number.parseFloat(value) < 0;
}

function isClearlyInvalidReviewedToken(token: MergerTokenView): boolean {
  const value = token.value;
  if (value == null) return false;
  if (value.length === 0) return true;
  if (isClearlyMalformedIndirectValue(value) && !hasValidArbitraryColorOpacity(token)) return true;

  const alignmentValues = alignmentValuesByPrefix.get(token.prefix);
  if (alignmentValues) return isClearlyInvalidEnumValue(value, alignmentValues);
  if (token.prefix === "all") return !globalKeywords.has(value) && !isCssVariableToken(value);
  if (token.prefix === "d") return !displayValueSet.has(value) && !isValidIndirectValue(value);
  if (token.prefix === "box-sizing") return !boxSizingValueSet.has(value);
  if (token.prefix === "vis") return !visibilityValueSet.has(value);
  if (token.prefix === "position") return !positionValues.has(value);
  if (token.prefix === "flex") return isClearlyInvalidFlexShorthand(value);
  if (token.prefix === "flex-direction") return !flexDirectionValueSet.has(value);
  if (token.prefix === "flex-wrap") return !flexWrapValueSet.has(value);
  if (token.prefix === "border-collapse") return !borderCollapseValueSet.has(value) && !isValidIndirectValue(value);
  if (token.prefix === "contain") return isClearlyInvalidEnumValue(value, containValueSet);
  if (token.prefix === "content-vis") return isClearlyInvalidEnumValue(value, contentVisibilityValueSet);
  if (token.prefix === "container-type") return isClearlyInvalidEnumValue(value, containerTypeValueSet);
  if (token.prefix === "min-intrinsic-sizing") return isClearlyInvalidEnumValue(value, minIntrinsicSizingValueSet);
  if (token.prefix === "interpolate-size") return isClearlyInvalidEnumValue(value, interpolateSizeValueSet);
  if (token.prefix === "z-index") return isClearlyInvalidIntegerValue(value, zIndexKeywords);
  if (token.prefix === "order") return isClearlyInvalidIntegerValue(value, orderKeywords);
  if (token.prefix === "flex-grow" || token.prefix === "flex-shrink") return isClearlyInvalidNonnegativeNumber(value);
  if (token.prefix === "flex-basis") return isClearlyInvalidFlexBasis(value);
  if (token.prefix === "grid-columns" || token.prefix === "grid-rows") return isClearlyInvalidGridTemplate(value);
  if (/^grid-(?:column|row)(?:-(?:start|end))?$/.test(token.prefix)) return isClearlyInvalidGridLine(value);
  if (token.prefix === "grid-column-span" || token.prefix === "grid-row-span") return isClearlyInvalidGridSpan(value);
  if (token.prefix === "grid-auto-columns" || token.prefix === "grid-auto-rows") return isClearlyInvalidGridAutoTrack(value);
  if (/^space-(?:x|y|a|c)$/.test(token.prefix)) return isClearlyInvalidChildSpacingValue(value);
  if (/^p(?:-(?:s|e|u|n|x|y|a|c|r|l|t|b))?$/.test(token.prefix)) return isClearlyInvalidPaddingValue(value);
  if (/^m(?:-(?:s|e|u|n|x|y|a|c|r|l|t|b))?$/.test(token.prefix) && isClearlyInvalidNumericFraction(value, true)) return true;
  if (/^i(?:-(?:s|e|u|n|x|y|a|c|t|r|b|l))?$/.test(token.prefix) && (value === "full" || isClearlyInvalidNumericFraction(value, true))) return true;
  if (/^(?:(?:min|max)-)?(?:[wh]|[ac]-size)$/.test(token.prefix)) return isClearlyInvalidSizeValue(token.prefix, value);
  if (/^border(?:-(?:x|y|a|c|s|e|u|n|t|r|b|l))?$/.test(token.prefix)) return !isValidIndirectValue(value);
  if (/^border(?:-(?:x|y|a|c|s|e|u|n|t|r|b|l))?-width$/.test(token.prefix)) return isClearlyInvalidBorderWidth(value);
  if (/^border(?:-(?:x|y|a|c|s|e|u|n|t|r|b|l))?-style$/.test(token.prefix)) return isClearlyInvalidSingleKeywordValue(value, borderStyleValues);
  if (token.prefix === "radius") return isClearlyInvalidRadius(value, 4, true);
  if (/^radius-(?:t|r|b|l|s|e|u|n)$/.test(token.prefix)) return isClearlyInvalidRadius(value, 2, true);
  if (/^radius-(?:tl|tr|br|bl|ss|se|es|ee)$/.test(token.prefix)) return isClearlyInvalidRadius(value, 2, false);
  if (token.prefix === "border-image-slice") return isClearlyInvalidBorderImageSlice(value);
  if (token.prefix === "border-image-width") return isClearlyInvalidBorderImageWidth(value);
  if (token.prefix === "border-image-outset") return isClearlyInvalidBorderImageOutset(value);
  if (token.prefix === "border-repeat") return isClearlyInvalidBorderImageRepeat(value);
  if (token.prefix === "gap") return isClearlyInvalidGap(value, 2);
  if (token.prefix === "gap-column" || token.prefix === "gap-row") return isClearlyInvalidGap(value, 1);
  if (token.prefix === "outline-width") return value === "px" || (!lineWidthValues.has(value) && !globalKeywords.has(value) && !isValidFilterLengthValue(value));
  if (token.prefix === "divide-x-width" || token.prefix === "divide-y-width") return value === "px" || (!globalKeywords.has(value) && !isValidFilterLengthValue(value));
  if (/^contain-intrinsic-(?:w|h|a-size|c-size)$/.test(token.prefix)) return isClearlyInvalidContainIntrinsicValue(value);
  if (token.prefix === "container-name") {
    if (value === "none" || globalKeywords.has(value) || isCssVariableToken(value)) return false;
    const names = splitTopLevelWhitespace(decodedBracketValue(value));
    return names.length === 0 || names.some((name) => name === "default" || name === "none" || !/^(?:-?[_A-Za-z]|--[_A-Za-z])[-_A-Za-z0-9]*$/.test(name));
  }
  if (token.prefix === "border-spacing" || token.prefix === "border-spacing-x" || token.prefix === "border-spacing-y") return isClearlyInvalidBorderSpacingValue(value);
  if (token.prefix === "columns") return cssNumberRe.test(value) && !/^[1-9]\d*$/.test(value);
  if (token.prefix === "column-count") return value !== "auto" && !globalKeywords.has(value) && !isCssVariableToken(value) && !/^[1-9]\d*$/.test(decodedBracketValue(value));
  if (token.prefix === "column-height" || token.prefix === "column-width") return value !== "auto" && !containerLengthValues.has(value) && !globalKeywords.has(value) && !isValidFilterLengthValue(value);
  if (/^overflow-m(?:-(?:x|y|a|c|s|e|u|n|t|r|b|l))?$/.test(token.prefix)) return isClearlyInvalidOverflowClipMarginValue(value);
  if (token.prefix === "line-clamp") return value !== "none" && !isCssVariableToken(value) && !/^[1-9]\d*$/.test(decodedBracketValue(value));
  if (token.prefix === "shape-margin") return isClearlyInvalidShapeMarginValue(value);
  if (token.prefix === "shape-image-threshold") return !isCssVariableToken(value) && !globalKeywords.has(value) && !isCssNumberOrPercentageValue(decodedBracketValue(value));
  if (/^scroll-p(?:-(?:x|y|a|c|s|e|u|n|t|r|b|l))?$/.test(token.prefix)) return isDirectNegativeTokenValue(value);
  if (token.prefix === "scroll-timeline-name" || token.prefix === "view-timeline-name") return isClearlyInvalidTimelineNameValue(value);
  if (token.prefix === "scrollbar-width") return !isCssVariableToken(value) && !globalKeywords.has(value) && !scrollbarWidthValues.has(decodedBracketValue(value));
  if (token.prefix === "scrollbar-gutter") return !isCssVariableToken(value) && !globalKeywords.has(value) && !scrollbarGutterValues.has(value) && decodedBracketValue(value) !== "stable both-edges";
  if (token.prefix === "font-size") return isClearlyInvalidFontSizeValue(value);
  if (token.prefix === "font-weight") return isClearlyInvalidFontWeightValue(value);
  if (token.prefix === "font-stretch") {
    const candidate = decodeArbitraryValue(value);
    return candidate != null && (splitTopLevelWhitespace(candidate).length !== 1 || (cssPercentageRe.test(candidate) && Number.parseFloat(candidate) < 0));
  }
  if (token.prefix === "font-size-adjust") return isClearlyInvalidFontSizeAdjustValue(value);
  if (token.prefix === "font-style") return isClearlyInvalidFontStyleValue(value);
  if (token.prefix === "font-palette") return isClearlyInvalidFontPaletteValue(value);
  if (token.prefix === "line-height") {
    if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
    const arbitrary = decodeArbitraryValue(value);
    return arbitrary == null ? isDirectNegativeTokenValue(value) : splitTopLevelWhitespace(arbitrary).length !== 1 || isDirectNegativeTokenValue(arbitrary);
  }
  if (token.prefix === "block-step-size" || token.prefix === "line-height-step" || token.prefix === "tab-size") return isDirectNegativeTokenValue(value);
  if (token.prefix === "hyphenate-limit-chars") {
    if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
    const components = splitTopLevelWhitespace(decodedBracketValue(value));
    return components.length < 1 || components.length > 3 || components.some((component) => component !== "auto" && !/^\d+$/.test(component));
  }
  if (token.prefix === "initial-letter") return isClearlyInvalidInitialLetterValue(value);
  if (token.prefix === "hyphenate-limit-lines") return value !== "no-limit" && !globalKeywords.has(value) && !isCssVariableToken(value) && !/^\d+$/.test(decodedBracketValue(value));
  if (token.prefix === "initial-letter-wrap") {
    const arbitrary = decodeArbitraryValue(value);
    return arbitrary != null && (splitTopLevelWhitespace(arbitrary).length !== 1 || !isCssLengthPercentageValue(arbitrary));
  }
  if (token.prefix === "text-combine-upright") {
    if (globalKeywords.has(value) || isCssVariableToken(value) || value === "none" || value === "all" || value === "digits") return false;
    return !/^digits [2-4]$/.test(decodedBracketValue(value));
  }
  if (token.prefix === "decoration-thickness" || token.prefix === "underline-offset") {
    const arbitrary = decodeArbitraryValue(value);
    const allowsLineWidth = token.prefix === "decoration-thickness";
    return arbitrary != null && (splitTopLevelWhitespace(arbitrary).length !== 1 || (!(allowsLineWidth && lineWidthValues.has(arbitrary)) && !isCssLengthPercentageValue(arbitrary)));
  }
  if (token.prefix === "text-stroke-width") {
    const arbitrary = decodeArbitraryValue(value);
    return value === "px" || (!(arbitrary != null && lineWidthValues.has(arbitrary)) && !lineWidthValues.has(value) && !globalKeywords.has(value) && !isValidFilterLengthValue(value));
  }
  if (token.prefix === "counter-reset" || token.prefix === "counter-increment" || token.prefix === "counter-set") return isClearlyInvalidCounterValue(value);
  if (/^(?:pause|rest)-(?:before|after)$/.test(token.prefix) || token.prefix === "voice-duration") return isDirectNegativeTokenValue(value);
  if (token.prefix === "voice-balance") {
    const candidate = decodedBracketValue(value);
    return cssNumberRe.test(candidate) && (Number(candidate) < -100 || Number(candidate) > 100);
  }

  if (token.prefix === "appearance") return isClearlyInvalidSingleKeywordValue(value, appearanceValues);
  if (token.prefix === "accent-color") return isClearlyInvalidAccentColor(value);
  if (token.prefix === "caret-color") return isClearlyInvalidCaretColor(value);
  if (((token.prefix.endsWith("-color") && token.prefix !== "scrollbar-color") || token.prefix === "scrollbar-thumb" || token.prefix === "scrollbar-track") && token.prefix !== "fill-color" && token.prefix !== "stroke-color") return isClearlyInvalidColorValue(value);
  if (token.prefix === "color-scheme") return isClearlyInvalidColorScheme(value);
  if (token.prefix === "cursor") return isClearlyInvalidCursor(value);
  if (token.prefix === "field-sizing") return isClearlyInvalidSingleKeywordValue(value, fieldSizingValues);
  if (token.prefix === "pointer-events") return isClearlyInvalidSingleKeywordValue(value, pointerEventsValues);
  if (token.prefix === "resize") return isClearlyInvalidSingleKeywordValue(value, resizeValues);
  if (token.prefix === "touch-action") return isClearlyInvalidTouchAction(value);
  if (token.prefix === "user-select") return isClearlyInvalidSingleKeywordValue(value, userSelectValues);
  if (token.prefix === "caret-animation") return isClearlyInvalidSingleKeywordValue(value, caretAnimationValues);
  if (token.prefix === "interactivity") return isClearlyInvalidSingleKeywordValue(value, interactivityValues);
  if (token.prefix === "interest-delay-start" || token.prefix === "interest-delay-end") return isClearlyInvalidInterestDelay(value);
  if (token.prefix === "window-drag") return isClearlyInvalidSingleKeywordValue(value, windowDragValues);
  if (token.prefix === "forced-color-adjust") return isClearlyInvalidSingleKeywordValue(value, forcedColorAdjustValues);
  if (token.prefix === "caret-shape") return isClearlyInvalidSingleKeywordValue(value, caretShapeValues);
  if (token.prefix === "print-color-adjust") return isClearlyInvalidSingleKeywordValue(value, printColorAdjustValues);
  if (token.prefix === "reading-flow") return isClearlyInvalidSingleKeywordValue(value, readingFlowValues);
  if (token.prefix === "reading-order") {
    if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
    const arbitrary = decodeArbitraryValue(value);
    if (arbitrary == null) return !/^[+-]?\d+$/.test(value);
    if (/^[+-]?\d+$/.test(arbitrary)) return false;
    const type = inferNumericFunction(arbitrary, new Set());
    return type !== "number" && type !== "unknown";
  }
  if (/^nav-(?:up|right|down|left)$/.test(token.prefix)) return isClearlyInvalidNavigationTarget(value);
  if (token.prefix === "spatial-nav-contain") return isClearlyInvalidSingleKeywordValue(value, spatialNavigationContainValues);
  if (token.prefix === "spatial-nav-action") return isClearlyInvalidSingleKeywordValue(value, spatialNavigationActionValues);
  if (token.prefix === "spatial-nav-function") return isClearlyInvalidSingleKeywordValue(value, spatialNavigationFunctionValues);

  if (token.prefix === "transition-behavior") return isClearlyInvalidKeywordList(value, transitionBehaviorValues);
  if (token.prefix === "transition") return !transitionPresetValues.has(value) && !isValidIndirectValue(value);
  if (token.prefix === "transition-property") return isClearlyInvalidTransitionProperty(value);
  if (token.prefix === "transition-duration") return isClearlyInvalidTimeList(value, { nonnegative: true });
  if (token.prefix === "transition-delay" || token.prefix === "animation-delay") return isClearlyInvalidTimeList(value);
  if (token.prefix === "animation-duration") return isClearlyInvalidTimeList(value, { allowAuto: true, nonnegative: true });
  if (token.prefix === "transition-timing" || token.prefix === "animation-timing") {
    const arbitrary = decodeArbitraryValue(value);
    return arbitrary != null && !isCssEasingValue(arbitrary);
  }
  if (token.prefix === "animation-iteration") return isClearlyInvalidAnimationIteration(value);
  if (token.prefix === "animation-direction") return isClearlyInvalidKeywordList(value, animationDirectionValues);
  if (token.prefix === "animation-fill") return isClearlyInvalidKeywordList(value, animationFillValues);
  if (token.prefix === "animation-play") return isClearlyInvalidKeywordList(value, animationPlayValues);
  if (token.prefix === "animation-composition") return isClearlyInvalidKeywordList(value, animationCompositionValues);
  if (token.prefix === "animation-timeline") return isClearlyInvalidAnimationTimeline(value);
  if (token.prefix === "animation-range-start" || token.prefix === "animation-range-end") return isClearlyInvalidAnimationRangeEndpoint(value);
  if (token.prefix === "animation-name") return isClearlyInvalidAnimationName(value);
  if (token.prefix === "view-transition-name" || token.prefix === "view-transition-group") return isClearlyInvalidSingleCustomIdent(value);
  if (token.prefix === "view-transition-class") return isClearlyInvalidCustomIdentSequence(value);
  if (token.prefix === "view-transition-scope") {
    if (globalKeywords.has(value) || isCssVariableToken(value)) return false;
    return !viewTransitionScopeValues.has(decodeArbitraryValue(value) ?? value);
  }

  if (token.prefix === "perspective") return isClearlyInvalidPerspectiveValue(value);
  if (/^translate(?:-[xyz])?$/.test(token.prefix)) return isClearlyInvalidTranslateValue(token.prefix, value);
  if (/^scale(?:-[xyz])?$/.test(token.prefix)) return isClearlyInvalidScaleValue(token.prefix, value);
  if (/^rotate(?:-[xyz])?$/.test(token.prefix)) return isClearlyInvalidRotateValue(token.prefix, value);
  if (/^skew(?:-[xy])?$/.test(token.prefix)) return isClearlyInvalidSkewValue(token.prefix, value);
  if (token.prefix === "zoom") return isClearlyInvalidZoomValue(value);

  if (token.prefix === "offset-path") return value !== "none" && !coordinateBoxValues.has(value) && !isValidIndirectValue(value);
  if (token.prefix === "offset-distance") return !isValidMotionDistance(value);
  if (token.prefix === "offset-rotate") {
    if (value === "auto" || value === "reverse" || cssNumberRe.test(value) || cssAngleRe.test(value) || isCssVariableToken(value) || globalKeywords.has(value)) return false;
    const arbitrary = decodeArbitraryValue(value);
    if (arbitrary == null) return true;
    const components = splitTopLevelWhitespace(arbitrary);
    const keywords = components.filter((component) => component === "auto" || component === "reverse");
    const angles = components.filter(isCssAngleOrZeroValue);
    return components.length < 1 || components.length > 2 || keywords.length > 1 || angles.length > 1 || keywords.length + angles.length !== components.length;
  }
  if (token.prefix === "offset-anchor") return value !== "auto" && !placementValues.has(value) && !isValidIndirectValue(value);
  if (token.prefix === "offset-position") return value !== "normal" && value !== "auto" && !placementValues.has(value) && !isValidIndirectValue(value);

  if (token.prefix === "opacity" || token.prefix === "flood-opacity" || token.prefix === "fill-opacity" || token.prefix === "stroke-opacity") return isClearlyInvalidAlphaValue(value);
  if (token.prefix === "mix-blend-mode" || token.prefix === "bg-blend-mode") return isClearlyInvalidEnumValue(value, blendModeValues);
  if (token.prefix === "isolation") return !isolationValues.has(value);

  if (token.prefix === "color-interpolation-filters") return isClearlyInvalidEnumValue(value, new Set(["auto", "sRGB", "linearRGB"]));
  if (token.prefix === "flood-color" || token.prefix === "lighting-color") return isClearlyInvalidColorValue(value);
  if (token.prefix === "fill-color") return isClearlyInvalidSvgColorValue(value, false);
  if (token.prefix === "stroke-color") return isClearlyInvalidSvgColorValue(value, true);

  if (token.prefix === "stroke-width") return isClearlyInvalidStrokeWidth(value);
  if (token.prefix === "stroke-dasharray") return isClearlyInvalidDasharray(value);
  if (token.prefix === "stroke-dashoffset") {
    const arbitrary = decodeArbitraryValue(value);
    if (arbitrary != null) return !isCssLengthPercentageValue(arbitrary);
    return !cssNumberRe.test(value) && !cssLengthPercentageRe.test(value) && !isCssVariableToken(value) && !globalKeywords.has(value);
  }
  if (token.prefix === "stroke-miterlimit") {
    const arbitrary = decodeArbitraryValue(value);
    if (arbitrary != null) {
      if (cssNumberRe.test(arbitrary)) return Number(arbitrary) < 1;
      const type = inferNumericFunction(arbitrary, new Set());
      return type !== "number" && type !== "unknown";
    }
    return !isCssVariableToken(value) && !globalKeywords.has(value) && (!nonnegativeCssNumberRe.test(value) || Number(value) < 1);
  }
  if (token.prefix === "stroke-linecap") return isClearlyInvalidEnumValue(value, new Set(["butt", "round", "square"]));
  if (token.prefix === "stroke-linejoin") return isClearlyInvalidEnumValue(value, new Set(["miter", "round", "bevel", "crop", "arcs", "fallback"]));
  if (token.prefix === "fill-rule" || token.prefix === "clip-rule") return isClearlyInvalidEnumValue(value, new Set(["nonzero", "evenodd"]));
  if (token.prefix === "paint-order") return isClearlyInvalidEnumValue(value, new Set(["normal", "fill", "stroke", "markers"]));
  if (token.prefix === "marker-start" || token.prefix === "marker-mid" || token.prefix === "marker-end") {
    if (value === "none" || isCssVariableToken(value) || globalKeywords.has(value)) return false;
    const candidate = decodeArbitraryValue(value) ?? value;
    return !/^url\(.+\)$/i.test(candidate);
  }

  if (token.prefix === "aspect-ratio") {
    if (value === "auto" || value === "square" || value === "video" || isValidIndirectValue(value)) return false;
    const parts = value.split("/");
    return (parts.length !== 1 && parts.length !== 2) || parts.some((part) => !nonnegativeCssNumberRe.test(part));
  }
  if (token.prefix === "object-fit") return isClearlyInvalidEnumValue(value, objectFitValues);
  if (token.prefix === "object-position") return isClearlyInvalidEnumValue(value, placementValues);
  if (token.prefix === "will-change") {
    if (isValidIndirectValue(value) || value === "auto" || value === "scroll-position" || value === "contents" || value === "transform") return false;
    return ["all", "default", "none", "will-change"].includes(value.toLowerCase()) || !/^(?:-?[_A-Za-z]|--[_A-Za-z])[-_A-Za-z0-9]*$/.test(value);
  }
  if (token.prefix === "text-rendering") return isClearlyInvalidEnumValue(value, textRenderingValues);
  if (token.prefix === "image-rendering") return isClearlyInvalidEnumValue(value, imageRenderingValues);
  if (token.prefix === "image-orientation") return isClearlyInvalidImageOrientation(value);
  if (token.prefix === "image-resolution") return !resolutionRe.test(value) && isClearlyInvalidEnumValue(value, new Set(["from-image"]));
  if (token.prefix === "dynamic-range-limit") return isClearlyInvalidEnumValue(value, new Set(["standard", "no-limit", "constrained"]));
  return false;
}

function isClearlyInvalidFilterToken(token: MergerTokenView): boolean {
  const surface = filterSurface(token);
  if (surface == null) return false;
  const value = token.value;
  if (value != null && isClearlyMalformedIndirectValue(value)) return true;

  if (token.prefix === surface) {
    return value != null && value !== "none" && !globalKeywords.has(value) && !value.startsWith("[") && !value.startsWith("$");
  }
  if (filterAmountPrefixes.has(token.prefix)) return value == null ? !percentDefaultFilterNames.has(token.prefix) : !isValidFilterAmountValue(value);
  if (hueRotatePrefixes.has(token.prefix)) return value == null || !isValidHueRotateValue(value);
  if (token.prefix === "blur" || token.prefix === "backdrop-blur") {
    if (value == null) return true;
    if (value === "none") return false;
    if (isDirectNegativeTokenValue(value) || decodedBracketValue(value).includes("%")) return true;
    if (value.startsWith("[") || value.startsWith("$") || isValidFilterLengthValue(value)) return !isValidFilterLengthValue(value);
    return false;
  }
  if (token.prefix === "drop-shadow") {
    if (value == null) return true;
    if (value === "none" || isCssVariableToken(value)) return false;
    if (!value.startsWith("[")) return false;
    const argument = decodeArbitraryValue(value);
    return argument == null || !isValidDropShadowArgument(argument);
  }
  if (value == null) return !percentDefaultFilterNames.has(token.prefix);
  if (value === "none") return true;
  if (nonnegativeFilterComponentPrefixes.has(token.prefix) && isDirectNegativeTokenValue(value)) return true;
  return false;
}

const percentDefaultFilterNames = new Set(["grayscale", "invert", "sepia", "backdrop-grayscale", "backdrop-invert", "backdrop-sepia"]);

function splitTopLevelCommas(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | undefined;
  let start = 0;
  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "\\") {
      index++;
      continue;
    }
    if (char === "(") depth++;
    else if (char === ")") depth = Math.max(0, depth - 1);
    else if (char === "," && depth === 0) {
      parts.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }
  parts.push(value.slice(start).trim());
  return parts;
}

function isClearlyInvalidShadowToken(token: MergerTokenView): boolean {
  const tracked = shadowCompositionFamilies.has(token.prefix) || shadowColorPrefixes.has(token.prefix) || token.prefix === "shadow-outline-offset" || token.prefix === "text-shadow";
  if (!tracked) return false;
  const value = token.value;
  if (value != null && isClearlyMalformedIndirectValue(value) && !hasValidArbitraryColorOpacity(token)) return true;
  if (shadowColorPrefixes.has(token.prefix)) {
    if (value == null) return true;
    const [color, opacity] = splitOpacityModifier(value);
    if (opacity != null && !isValidOpacityModifier(opacity)) return true;
    const colors = splitTopLevelCommas(decodeArbitraryValue(color) ?? color);
    return colors.length !== 1 || colors.some((color) => !color || color.toLowerCase() === "none");
  }
  if (token.prefix === "shadow-outline-width" || token.prefix === "inset-shadow-outline-width" || token.prefix === "shadow-outline-offset") return value == null || value === "px" || !isNonnegativeLengthValue(value);
  if (token.prefix === "text-shadow") {
    if (value == null) return true;
    const arbitrary = decodeArbitraryValue(value);
    return arbitrary != null && hasInvalidTextShadowRadius(arbitrary);
  }
  return (token.prefix === "shadow" || token.prefix === "inset-shadow") && (value == null || value.length === 0);
}

function resolveRawFilter(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  const earlierSurface = filterSurface(earlier);
  const laterSurface = filterSurface(later);
  if (earlierSurface == null || earlierSurface !== laterSurface) return null;

  const earlierIsRaw = earlier.prefix === earlierSurface;
  const laterIsRaw = later.prefix === laterSurface;
  if (earlierIsRaw === laterIsRaw) return null;
  if (earlier.important !== later.important) return earlier.important ? "later" : "earlier";
  return "earlier";
}

function resolveDirectIndividualTransform(earlier: MergerTokenView, later: MergerTokenView): ResolveVerdict | null {
  const family = (token: MergerTokenView) => token.prefix.match(/^(translate|scale)(?:-[xyz])?$/)?.[1];
  const earlierFamily = family(earlier);
  const laterFamily = family(later);
  if (earlierFamily == null || earlierFamily !== laterFamily) return null;
  const earlierDirect = earlier.prefix === earlierFamily && directIndividualRoot(earlier);
  const laterDirect = later.prefix === laterFamily && directIndividualRoot(later);
  const oneDirectRoot = earlierDirect !== laterDirect;
  if (!oneDirectRoot) return null;
  if (earlier.important !== later.important) return earlier.important ? "later" : "earlier";
  return "earlier";
}

function tokenConditionKey(token: MergerTokenView): string {
  return JSON.stringify(token.conditions);
}

function isClearlyInvalidStandardToken(token: MergerTokenView): boolean {
  return isClearlyInvalidReviewedToken(token) || isClearlyInvalidFilterToken(token) || isClearlyInvalidShadowToken(token);
}

function isValidAllReset(token: MergerTokenView): boolean {
  return token.prefix === "all" && token.value != null && globalKeywords.has(token.value) && !isClearlyInvalidStandardToken(token);
}

function isFullyResettableByAll(token: MergerTokenView): boolean {
  if (token.prefix === "all" || isClearlyInvalidStandardToken(token)) return false;
  return isAllResettableDeclarationToken(token.prefix, token.value, token.body);
}

function removeDeclarationsSupersededByAll(tokens: string[], viewToken: (raw: string) => MergerTokenView): string[] {
  if (!tokens.some((token) => token.startsWith("all:"))) return tokens;
  const views = tokens.map(viewToken);
  const conditions = views.map(tokenConditionKey);
  const dropped = new Set<number>();

  for (let allIndex = 0; allIndex < views.length; allIndex++) {
    const reset = views[allIndex];
    if (!isValidAllReset(reset)) continue;

    for (let candidateIndex = 0; candidateIndex < views.length; candidateIndex++) {
      if (candidateIndex === allIndex || conditions[candidateIndex] !== conditions[allIndex]) continue;
      const candidate = views[candidateIndex];
      if (!isFullyResettableByAll(candidate)) continue;

      const allWins = reset.important === candidate.important ? allIndex > candidateIndex : reset.important;
      if (allWins) dropped.add(candidateIndex);
    }
  }

  return tokens.filter((_, index) => !dropped.has(index));
}

function removeSupersededImportantResetBarriers(tokens: string[], viewToken: (raw: string) => MergerTokenView): string[] {
  const views = tokens.map(viewToken);
  const conditions = views.map(tokenConditionKey);
  const dropped = new Set<number>();

  for (let resetIndex = 0; resetIndex < views.length; resetIndex++) {
    const reset = views[resetIndex];
    if (!reset.important) continue;

    const surface = filterSurface(reset);
    const filterBarrier = surface != null && reset.prefix === surface && reset.value != null && !isClearlyInvalidFilterToken(reset);
    const shadowBarrier = shadowCompositionFamilies.has(reset.prefix) && reset.value != null && globalKeywords.has(reset.value) && !isClearlyInvalidShadowToken(reset);
    if (!filterBarrier && !shadowBarrier) continue;

    const superseded = views.slice(resetIndex + 1).some((candidate, offset) => {
      const candidateIndex = resetIndex + offset + 1;
      if (!candidate.important || conditions[candidateIndex] !== conditions[resetIndex]) return false;
      if (filterBarrier) {
        if (filterSurface(candidate) !== surface || isClearlyInvalidFilterToken(candidate)) return false;
        return candidate.prefix !== surface || candidate.value == null;
      }
      return shadowCompositionFamilies.has(candidate.prefix) && !isClearlyInvalidShadowToken(candidate) && !(candidate.value != null && globalKeywords.has(candidate.value));
    });
    if (!superseded) continue;

    dropped.add(resetIndex);
    for (let earlierIndex = 0; earlierIndex < resetIndex; earlierIndex++) {
      const earlier = views[earlierIndex];
      if (conditions[earlierIndex] !== conditions[resetIndex]) continue;
      if (filterBarrier && filterSurface(earlier) === surface && !isClearlyInvalidFilterToken(earlier)) dropped.add(earlierIndex);
      if (shadowBarrier && shadowCompositionFamilies.has(earlier.prefix) && !isClearlyInvalidShadowToken(earlier)) dropped.add(earlierIndex);
    }
  }

  return tokens.filter((_, index) => !dropped.has(index));
}

const standardMergeSemanticsPlugin: MergerPlugin = {
  name: "@teacss/preset-standard/merge",
  group(token) {
    if (isClearlyInvalidStandardToken(token)) return [atom("invalid", token.raw)];
    const childSpacing = childSpacingGroup(token);
    if (childSpacing != null) return childSpacing;
    const transition = transitionGroup(token);
    if (transition != null) return transition;
    const individualTransform = individualTransformGroup(token);
    if (individualTransform != null) return individualTransform;
    if (token.prefix === "text-overflow" && token.value === "truncate") return ["overflow-x", "overflow-y", "overflow-block", "overflow-inline", "text-overflow", "white-space-collapse", "text-wrap-mode", "white-space-trim"];
    const generatedGradient = generatedGradientGroup(token);
    if (generatedGradient != null) return generatedGradient;
    if (token.prefix.startsWith("g-") || token.prefix.startsWith("bg-g-") || token.prefix.startsWith("border-g-") || token.prefix.startsWith("mask-g-")) return gradientComponentGroup(token);
    if (token.prefix.startsWith("mask-")) return maskGroup(token);
    return null;
  },
  resolve(earlier, later, ctx) {
    const shadowComposition = resolveShadowComposition(earlier, later);
    if (shadowComposition != null) return shadowComposition;
    const filter = resolveRawFilter(earlier, later);
    if (filter != null) return filter;
    const individualTransform = resolveDirectIndividualTransform(earlier, later);
    if (individualTransform != null) return individualTransform;
    const transform = resolveRawTransform(earlier, later);
    if (transform != null) return transform;
    const stop = resolveGradientStop(earlier, later);
    if (stop != null) return stop;
    return resolveImage(earlier, later, ctx.defaultDrop);
  },
};

function finalizeStandardTokens(tokens: string[], viewToken: (raw: string) => MergerTokenView): string[] {
  return removeSupersededImportantResetBarriers(removeDeclarationsSupersededByAll(tokens, viewToken), viewToken);
}

/** Complete standalone plugin for direct `createMerger()` composition. */
export const standardMergePlugin: MergerPlugin = {
  ...standardMergeSemanticsPlugin,
  tokens(tokens, { viewToken }) {
    return finalizeStandardTokens(tokens, viewToken);
  },
};

const standardFinalTokensPlugin: MergerPlugin = {
  name: "@teacss/preset-standard/merge/finalize",
  tokens(tokens, { viewToken }) {
    return finalizeStandardTokens(tokens, viewToken);
  },
};

/** Keep standard group/resolve precedence while running token cleanup after composed hooks. */
export function composeStandardMergePlugins(plugins: MergerPlugin[]): MergerPlugin[] {
  return [standardMergeSemanticsPlugin, ...plugins, standardFinalTokensPlugin];
}
