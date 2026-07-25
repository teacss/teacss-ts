import type { MergerTokenView } from "@teacss/classes";
import { STANDARD_ATOM_PREFIX, standardAtom } from "../conflicts/atoms";
import {
  cssWideKeywords,
  declarationGroups,
  exactKeywordGroups,
  fullShadowFootprint,
  gradientStopPattern,
  isGradientDetailCandidate,
  isMaskEdgeCandidate,
  maskEdgeSides,
  maskEdgeStopPattern,
  scaleXYFootprint,
  scaleXYZFootprint,
  shadowRootPrefixes,
  transitionPresetAtoms,
  transitionPresetValues,
  transitionShorthandAtoms,
  translateXFootprint,
  translateXYFootprint,
  translateXYZFootprint,
  truncateFootprint,
} from "./vocabulary";

interface MaskEdgeStopInfo {
  sides: readonly string[];
  index: string;
  field: "color" | "position";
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

export function directIndividualRoot(token: MergerTokenView): boolean {
  const value = token.value;
  if (token.keyword || value == null) return false;
  if (value === "none" || cssWideKeywords.has(value) || value.startsWith("$")) return true;
  if (!value.startsWith("[") || !value.endsWith("]")) return false;
  const inner = value.slice(1, -1).trim();
  return inner === "none" || cssWideKeywords.has(inner) || inner.startsWith("var(");
}

function individualTransformGroup(token: MergerTokenView): readonly string[] | null {
  if (token.keyword || (token.prefix !== "translate" && token.prefix !== "scale")) return null;
  if (directIndividualRoot(token)) return token.prefix === "translate" ? translateXYZFootprint : scaleXYZFootprint;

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

function gradientComponentName(raw: string): string {
  if (raw === "to" || raw === "angle") return "linear-direction";
  if (raw === "from") return "conic-start";
  return raw;
}

export function ownsGradientStopField(family: string | undefined, field: string | undefined): boolean {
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
  if (token.keyword) return null;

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

function shadowGroup(token: MergerTokenView): readonly string[] | null {
  if (token.keyword || !shadowRootPrefixes.has(token.prefix) || token.value == null || !cssWideKeywords.has(token.value)) return null;
  return fullShadowFootprint;
}

export function groupStandardToken(token: MergerTokenView): readonly string[] | null {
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
  if (token.prefix === "text-overflow" && token.value === "truncate") return truncateFootprint;
  const gradientComponent = gradientComponentGroup(token);
  if (gradientComponent != null) return gradientComponent;
  const maskEdge = maskEdgeGroup(token);
  return maskEdge ?? shadowGroup(token);
}
