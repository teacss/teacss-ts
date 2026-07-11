import type { MergerPlugin, MergerTokenView, ResolveVerdict } from "@teacss/core/merge";

const gradientKinds = new Set(["linear", "radial", "conic"]);
const generatedGradientTypes = new Set(["linear", "radial", "conic", "repeating-linear", "repeating-radial", "repeating-conic"]);
const radialShapes = new Set(["circle", "ellipse"]);
const stopNames = new Set(["from", "via", "to"]);
const typedStopIndexes: Record<string, string> = { from: "0", via: "1", to: "2" };
const edgeStopIndexes: Record<string, string> = { from: "0", to: "1" };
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

function splitModifier(value: string | undefined): [string | undefined, string | undefined] {
  if (value == null) return [undefined, undefined];
  let depth = 0;
  for (let i = value.length - 1; i >= 0; i--) {
    const ch = value[i];
    if (ch === ")" || ch === "]") depth++;
    else if (ch === "(" || ch === "[") depth--;
    else if (ch === "/" && depth === 0) return [value.slice(0, i), value.slice(i + 1)];
  }
  return [value, undefined];
}

function atom(namespace: string, ...parts: string[]): string {
  return `standard:${namespace}:${parts.join(":")}`;
}

function isPositionStop(value: string | undefined): boolean {
  return value != null && (value.endsWith("%") || /^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value));
}

interface MaskStopGroupInfo {
  kind: string;
  stop: string;
  field: string;
  sides?: string[];
}

function maskStopGroupInfo(token: MergerTokenView): MaskStopGroupInfo | null {
  const parts = token.prefix.split("-");
  if (parts[0] !== "mask") return null;
  const kind = parts[1];

  if (gradientKinds.has(kind)) {
    if (stopNames.has(parts[2])) {
      const position = isPositionStop(token.value);
      return { kind, stop: typedStopIndexes[parts[2]], field: position ? (kind === "conic" ? "angle" : "position") : "color" };
    }
    if (/^[012]$/.test(parts[2])) {
      const field = parts[3];
      if ((kind === "conic" && (field === "color" || field === "angle")) || (kind !== "conic" && (field === "color" || field === "position"))) return { kind, stop: parts[2], field };
    }
    return null;
  }

  const sides = maskEdgeSides[kind];
  if (!sides) return null;
  if (edgeStopIndexes[parts[2]] != null) {
    return { kind: "edge", sides, stop: edgeStopIndexes[parts[2]], field: isPositionStop(token.value) ? "position" : "color" };
  }
  if (/^[01]$/.test(parts[2]) && (parts[3] === "color" || parts[3] === "position")) return { kind: "edge", sides, stop: parts[2], field: parts[3] };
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

  const stop = token.prefix.match(/^(?:(bg|border|mask)-)?g-([0-9])(?:-(color|position|angle))?$/);
  if (!stop) return null;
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
    if (stop.sides) groups.push(...stop.sides.map((side) => atom("mask", "edge", side, stop.stop, stop.field)));
    else groups.push(atom("mask", stop.kind, stop.stop, stop.field));
    return groups;
  }

  const kind = parts[1];
  if (gradientKinds.has(kind)) {
    if (parts.length === 2) {
      const group = ["mask-image", "mask-composite", atom("mask", kind)];
      const [value] = splitModifier(token.value);
      if (kind === "radial") {
        if (value == null) group.push(atom("mask", kind, "size"));
        else if (radialShapes.has(value)) group.push(atom("mask", kind, "shape"));
        else group.push(atom("mask", kind, "size"));
      } else {
        group.push(atom("mask", kind, "position"));
      }
      return group;
    }

    if ((kind === "radial" || kind === "conic") && parts[2] === "at") return ["mask-image", "mask-composite", atom("mask", kind, "at")];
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
    if ((gradientKinds.has(kind) && (parts.length === 2 || parts[2] === "at")) || maskStopGroupInfo(token) != null) {
      return { namespace: "mask", kind: "multi-gradient" };
    }
  }
  return null;
}

function gradientStopInfo(token: MergerTokenView): GradientStopInfo | null {
  const stop = token.prefix.match(/^(?:(bg|border|mask)-)?g-([0-9])(?:-(color|position|angle))?$/);
  if (!stop) return null;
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
