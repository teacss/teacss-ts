import type { MergerPlugin, MergerTokenView, ResolveVerdict } from "@teacss/merge";
import { classifyMaskExplicitStop, classifyMaskInferredStop } from "./helpers/mask-syntax";

const generatedGradientTypes = new Set(["linear", "radial", "conic", "repeating-linear", "repeating-radial", "repeating-conic"]);
const gradientKinds = new Set(["linear", "radial", "conic"]);
const transformFunctionPrefixes = new Set(["rotate-x", "rotate-y", "rotate-z", "skew", "skew-x", "skew-y"]);
const globalKeywords = new Set(["inherit", "initial", "revert", "revert-layer", "unset"]);
const legacyEdgeStopIndexes = new Map([
  ["from", "1"],
  ["to", "9"],
]);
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
  const legacyIndex = legacyEdgeStopIndexes.get(parts[2]);
  if (parts.length === 3 && legacyIndex != null) {
    const field = classifyMaskInferredStop(token.value);
    return field == null ? null : { kind: "edge", sides, index: legacyIndex, field };
  }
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

export const standardMergePlugin: MergerPlugin = {
  name: "@teacss/preset-standard/merge",
  group(token) {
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
    const individualTransform = resolveDirectIndividualTransform(earlier, later);
    if (individualTransform != null) return individualTransform;
    const transform = resolveRawTransform(earlier, later);
    if (transform != null) return transform;
    const stop = resolveGradientStop(earlier, later);
    if (stop != null) return stop;
    return resolveImage(earlier, later, ctx.defaultDrop);
  },
};
