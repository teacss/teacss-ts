import type { MergerPlugin, MergerTokenView, ResolveVerdict } from "@teacss/core/merge";

const gradientKinds = new Set(["linear", "radial", "conic"]);
const radialShapes = new Set(["circle", "ellipse"]);
const radialSizes = new Set(["closest-side", "closest-corner", "farthest-side", "farthest-corner"]);
const angleRe = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:deg|grad|rad|turn)?$/;
const stopNames = new Set(["from", "via", "to"]);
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

function bgBorderGroup(namespace: "bg" | "border", token: MergerTokenView): string[] | null {
  const prefix = token.prefix;
  const image = atom(namespace, "gradient", "image");
  if (namespace === "bg" && prefix === "bg-image") return ["background-image"];

  for (const kind of gradientKinds) {
    const base = `${namespace}-${kind}`;
    const props = namespace === "bg" ? ["background-image"] : ["border-image-source", "border-image-slice"];
    if (prefix === base) {
      const group = [...props, image, atom(namespace, "gradient", kind)];
      const [value, modifier] = splitModifier(token.value);
      if (value == null) return group;
      if (kind === "radial") {
        if (radialShapes.has(value)) group.push(atom(namespace, "gradient", "shape"));
        else if (radialSizes.has(value) || value.startsWith("[")) group.push(atom(namespace, "gradient", "size"));
        else group.push(atom(namespace, "gradient", "interp"));
      } else {
        group.push(angleRe.test(value) || value.startsWith("[") ? atom(namespace, "gradient", "position") : atom(namespace, "gradient", "interp"));
      }
      if (modifier != null) group.push(atom(namespace, "gradient", "interp"));
      return group;
    }

    if (kind === "linear" && prefix === `${namespace}-linear-to`) {
      const group = [...props, image, atom(namespace, "gradient", "linear"), atom(namespace, "gradient", "position")];
      const [, modifier] = splitModifier(token.value);
      if (modifier != null) group.push(atom(namespace, "gradient", "interp"));
      return group;
    }

    if ((kind === "radial" || kind === "conic") && prefix === `${namespace}-${kind}-at`) {
      const group = [...props, image, atom(namespace, "gradient", kind), atom(namespace, "gradient", "at")];
      const [, modifier] = splitModifier(token.value);
      if (modifier != null) group.push(atom(namespace, "gradient", "interp"));
      return group;
    }
  }

  const stop = prefix.match(new RegExp(`^${namespace}-(from|via|to)(?:-position)?$`));
  if (!stop) return null;

  if (prefix.endsWith("-position") || isPositionStop(token.value)) return [atom(namespace, "gradient", stop[1], "position")];
  return [atom(namespace, "gradient", stop[1], "color")];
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
  if (prefix === "mask-image") return { namespace: "mask", kind: "image", generic: true };
  if (prefix.startsWith("mask-")) {
    const parts = prefix.split("-");
    const kind = parts[1];
    if ((gradientKinds.has(kind) && (parts.length === 2 || parts[2] === "at" || stopNames.has(parts[2]))) || (maskEdgeSides[kind] && stopNames.has(parts[2]))) {
      return { namespace: "mask", kind: "gradient" };
    }
  }
  for (const namespace of ["bg", "border"] as const) {
    for (const kind of gradientKinds) {
      if (prefix === `${namespace}-${kind}` || prefix === `${namespace}-${kind}-at` || prefix === `${namespace}-${kind}-to`) return { namespace, kind };
    }
  }
  return null;
}

function resolveImage(earlier: MergerTokenView, later: MergerTokenView, fallback: ResolveVerdict): ResolveVerdict | null {
  const a = imageInfo(earlier);
  const b = imageInfo(later);
  if (!a || !b) return null;
  if (a.namespace !== b.namespace) return null;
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

export const standardMergePlugin: MergerPlugin = {
  name: "@teacss/preset-standard/merge",
  group(token) {
    if (token.prefix.startsWith("bg-")) return bgBorderGroup("bg", token);
    if (token.prefix.startsWith("border-")) return bgBorderGroup("border", token);
    if (token.prefix.startsWith("mask-")) return maskGroup(token);
    return null;
  },
  resolve(earlier, later, ctx) {
    return resolveImage(earlier, later, ctx.defaultDrop);
  },
};
