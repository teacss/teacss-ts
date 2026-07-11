import type { MergerPlugin, MergerTokenView, ResolveVerdict } from "@teacss/core/merge";

const gradientKinds = new Set(["linear", "radial", "conic"]);
const generatedGradientTypes = new Set(["linear", "radial", "conic", "repeating-linear", "repeating-radial", "repeating-conic"]);
const legacyTypedStopIndexes = new Map([
  ["from", "1"],
  ["via", "5"],
  ["to", "9"],
]);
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
}

interface GradientStopInfo {
  scope: string;
  index: string;
  none: boolean;
}

function atom(namespace: string, ...parts: string[]): string {
  return `standard:${namespace}:${parts.join(":")}`;
}

function isPositionStop(value: string | undefined): boolean {
  return value != null && (value.endsWith("%") || /^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value));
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

  if (gradientKinds.has(kind)) {
    const legacyIndex = legacyTypedStopIndexes.get(parts[2]);
    if (parts.length === 3 && legacyIndex != null) {
      const position = isPositionStop(token.value);
      return { kind, index: legacyIndex, field: position ? (kind === "conic" ? "angle" : "position") : "color" };
    }
    if (parts.length === 4 && /^[159]$/.test(parts[2])) {
      const field = parts[3];
      if ((kind === "conic" && (field === "color" || field === "angle")) || (kind !== "conic" && (field === "color" || field === "position"))) return { kind, index: parts[2], field };
    }
    return null;
  }

  const sides = maskEdgeSides[kind];
  if (!sides) return null;
  const legacyIndex = legacyEdgeStopIndexes.get(parts[2]);
  if (parts.length === 3 && legacyIndex != null) {
    return { kind: "edge", sides, index: legacyIndex, field: isPositionStop(token.value) ? "position" : "color" };
  }
  if (parts.length === 4 && /^[19]$/.test(parts[2]) && (parts[3] === "color" || parts[3] === "position")) return { kind: "edge", sides, index: parts[2], field: parts[3] };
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

  return null;
}

function gradientComponentGroup(token: MergerTokenView): string[] | null {
  const component = token.prefix.match(/^(?:(bg|border|mask)-)?g-(to|from|at|shape|in)$/);
  if (component) {
    const scope = component[1] ?? "global";
    const name = component[2] === "to" ? "linear" : component[2] === "from" ? "conic" : component[2];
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
  const parts = token.prefix.split("-");
  if (parts[0] !== "mask") return null;
  if (token.prefix === "mask-image") return ["mask-image"];
  if (token.prefix === "mask-composite") return ["mask-composite"];

  const stop = maskStopGroupInfo(token);
  if (stop != null) {
    const groups = ["mask-image", "mask-composite"];
    if (stop.sides) groups.push(...stop.sides.map((side) => atom("mask", "edge", side, stop.index, stop.field)));
    else groups.push(atom("mask", stop.kind, stop.index, stop.field));
    return groups;
  }

  const kind = parts[1];
  if (gradientKinds.has(kind)) {
    if (parts.length === 2 && token.value == null) {
      const group = ["mask-image", "mask-composite", atom("mask", kind)];
      group.push(atom("mask", kind, kind === "radial" ? "size" : "position"));
      return group;
    }

    if ((kind === "radial" || kind === "conic") && parts.length === 3 && parts[2] === "at" && token.value != null && token.value.length > 0) return ["mask-image", "mask-composite", atom("mask", kind, "at")];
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
  if (prefix.startsWith("mask-")) {
    const parts = prefix.split("-");
    const kind = parts[1];
    const bareGradient = gradientKinds.has(kind) && parts.length === 2 && token.value == null;
    const gradientPlacement = gradientKinds.has(kind) && parts.length === 3 && parts[2] === "at" && token.value != null && token.value.length > 0;
    if (bareGradient || gradientPlacement || maskStopGroupInfo(token) != null) {
      return { namespace: "mask", kind: "multi-gradient" };
    }
  }
  return null;
}

function gradientStopInfo(token: MergerTokenView): GradientStopInfo | null {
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

export const standardMergePlugin: MergerPlugin = {
  name: "@teacss/preset-standard/merge",
  group(token) {
    if (token.prefix === "text-overflow" && token.value === "truncate") return ["overflow-x", "overflow-y", "overflow-block", "overflow-inline", "text-overflow", "white-space-collapse", "text-wrap-mode", "white-space-trim"];
    const generatedGradient = generatedGradientGroup(token);
    if (generatedGradient != null) return generatedGradient;
    if (token.prefix.startsWith("g-") || token.prefix.startsWith("bg-g-") || token.prefix.startsWith("border-g-") || token.prefix.startsWith("mask-g-")) return gradientComponentGroup(token);
    if (token.prefix.startsWith("mask-")) return maskGroup(token);
    return null;
  },
  resolve(earlier, later, ctx) {
    const stop = resolveGradientStop(earlier, later);
    if (stop != null) return stop;
    return resolveImage(earlier, later, ctx.defaultDrop);
  },
};
