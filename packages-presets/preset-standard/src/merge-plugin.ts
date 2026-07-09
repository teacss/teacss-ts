import type { MergerPlugin, MergerTokenView, ResolveVerdict } from "@teacss/core/merge";

const gradientKinds = new Set(["linear", "radial", "conic"]);
const generatedGradientTypes = new Set(["linear", "radial", "conic", "repeating-linear", "repeating-radial", "repeating-conic"]);
const radialShapes = new Set(["circle", "ellipse"]);
const stopNames = new Set(["from", "via", "to"]);
const gradientScopes = new Set(["bg", "border", "mask-border"]);
const maskEdgeSides: Record<string, string[]> = {
  x: ["left", "right"],
  y: ["top", "bottom"],
  t: ["top"],
  b: ["bottom"],
  l: ["left"],
  r: ["right"],
};

interface ImageInfo {
  namespace: "bg" | "border" | "mask" | "mask-border";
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

function generatedGradientGroup(token: MergerTokenView): string[] | null {
  const prefix = token.prefix;
  const value = token.value;
  if (prefix === "bg-image") return ["background-image"];
  if (prefix === "border-image") return ["border-image-source", "border-image-slice", "border-image-width", "border-image-outset", "border-image-repeat"];
  if (prefix === "border-image-source") return ["border-image-source"];
  if (prefix === "mask-border-source") return ["mask-border-source"];

  if (prefix === "bg-gradient" && value != null && generatedGradientTypes.has(value)) return ["background-image", atom("bg", "gradient", "source"), atom("bg", "gradient", "type")];
  if (prefix === "border-gradient" && value != null && generatedGradientTypes.has(value)) return ["border-image-source", atom("border", "gradient", "source"), atom("border", "gradient", "type")];
  if (prefix === "mask-border-gradient" && value != null && generatedGradientTypes.has(value)) return ["mask-border-source", atom("mask-border", "gradient", "source"), atom("mask-border", "gradient", "type")];

  return null;
}

function gradientComponentGroup(token: MergerTokenView): string[] | null {
  const component = token.prefix.match(/^g-(to|angle|from|at|shape|space)(?:\/(.+))?$/);
  if (component) {
    const scope = component[2] ?? "global";
    if (component[2] != null && !gradientScopes.has(component[2])) return null;
    const name = component[1] === "to" || component[1] === "angle" ? "linear" : component[1] === "from" ? "conic" : component[1];
    return [atom("g", scope, name)];
  }

  const stop = token.prefix.match(/^g-([0-9])(?:-(color|at))?(?:\/(.+))?$/);
  if (!stop) return null;
  const [, index, field, rawScope] = stop;
  const scope = rawScope ?? "global";
  if (rawScope != null && !gradientScopes.has(rawScope)) return null;
  const props: string[] = [];
  const middle = index !== "0" && index !== "9";
  if (middle) props.push(atom("g", scope, "stop", index, "active"));
  if (field === "color") props.push(atom("g", scope, "stop", index, "color"));
  else if (field === "at") props.push(atom("g", scope, "stop", index, "at"));
  else if (token.value === "none") props.push(atom("g", scope, "stop", index, "none"));
  else props.push(atom("g", scope, "stop", index, "color"), atom("g", scope, "stop", index, "at"));
  return props;
}

function maskGroup(token: MergerTokenView): string[] | null {
  const parts = token.prefix.split("-");
  if (parts[0] !== "mask") return null;
  if (token.prefix === "mask-image") return ["mask-image"];
  if (token.prefix === "mask-composite") return ["mask-composite"];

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

    if (stopNames.has(parts[2])) {
      const position = isPositionStop(token.value);
      return ["mask-image", "mask-composite", atom("mask", kind, parts[2], position ? "position" : "color")];
    }
  }

  const sides = maskEdgeSides[kind];
  if (sides && stopNames.has(parts[2])) {
    const position = isPositionStop(token.value);
    return ["mask-image", "mask-composite", ...sides.map((side) => atom("mask", "edge", side, parts[2], position ? "position" : "color"))];
  }

  return null;
}

function imageInfo(token: MergerTokenView): ImageInfo | null {
  const prefix = token.prefix;
  if (prefix === "bg-image") return { namespace: "bg", kind: "image", generic: true };
  if (prefix === "bg-gradient" && token.value != null && generatedGradientTypes.has(token.value)) return { namespace: "bg", kind: "gradient" };
  if (prefix === "border-image" || prefix === "border-image-source") return { namespace: "border", kind: "image", generic: true };
  if (prefix === "border-gradient" && token.value != null && generatedGradientTypes.has(token.value)) return { namespace: "border", kind: "gradient" };
  if (prefix === "mask-border-source") return { namespace: "mask-border", kind: "image", generic: true };
  if (prefix === "mask-border-gradient" && token.value != null && generatedGradientTypes.has(token.value)) return { namespace: "mask-border", kind: "gradient" };
  if (prefix === "mask-image") return { namespace: "mask", kind: "image", generic: true };
  if (prefix.startsWith("mask-")) {
    const parts = prefix.split("-");
    const kind = parts[1];
    if ((gradientKinds.has(kind) && (parts.length === 2 || parts[2] === "at" || stopNames.has(parts[2]))) || (maskEdgeSides[kind] && stopNames.has(parts[2]))) {
      return { namespace: "mask", kind: "gradient" };
    }
  }
  return null;
}

function gradientStopInfo(token: MergerTokenView): GradientStopInfo | null {
  const stop = token.prefix.match(/^g-([1-8])(?:-(color|at))?(?:\/(.+))?$/);
  if (!stop) return null;
  const scope = stop[3] ?? "global";
  if (stop[3] != null && !gradientScopes.has(stop[3])) return null;
  return { scope, index: stop[1], none: stop[2] == null && token.value === "none" };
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
    const generatedGradient = generatedGradientGroup(token);
    if (generatedGradient != null) return generatedGradient;
    if (token.prefix.startsWith("g-")) return gradientComponentGroup(token);
    if (token.prefix.startsWith("mask-")) return maskGroup(token);
    return null;
  },
  resolve(earlier, later, ctx) {
    const stop = resolveGradientStop(earlier, later);
    if (stop != null) return stop;
    return resolveImage(earlier, later, ctx.defaultDrop);
  },
};
