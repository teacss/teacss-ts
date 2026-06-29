import { h, hueInterpolationMethods, polarColorSpace, rectangularColorSpace } from "@teacss/rule-helpers";
import { placementMap } from "./mappings";

const HUE_METHODS = new Set(hueInterpolationMethods);
const POLAR_COLOR_SPACES = new Set(polarColorSpace);
const COLOR_SPACES = new Set([...rectangularColorSpace, ...polarColorSpace]);

const HORIZONTAL_POSITION = new Set(["left", "right"]);
const VERTICAL_POSITION = new Set(["top", "bottom"]);
const POSITION_KEYWORDS = new Set(["left", "right", "top", "bottom", "center"]);
const SIDE_KEYWORDS = new Set(["left", "right", "top", "bottom"]);

export const gradientAnglePattern = String.raw`-?(?:\d+(?:\.\d+)?|\.\d+)(?:deg|grad|rad|turn)?`;

const ANGLE_RE = new RegExp(`^(-?(?:\\d+(?:\\.\\d+)?|\\.\\d+))(deg|grad|rad|turn)?$`);

export const gradientRadialShapes = new Set(["circle", "ellipse"]);
export const gradientRadialShapeSizes = new Set(["circle", "ellipse", "closest-side", "closest-corner", "farthest-side", "farthest-corner"]);

export function isGradientAngle(value: string): boolean {
  return value[0] === "[" || ANGLE_RE.test(value);
}

export function resolveGradientAngle(value: string, from = false): string | undefined {
  if (value[0] === "[") return h.bracket(value);
  const angle = value.match(ANGLE_RE);
  if (!angle) return;
  const resolved = angle[2] ? value : `${angle[1]}deg`;
  return from ? `from ${resolved}` : resolved;
}

export function resolveGradientInterpolation(modifier?: string): string | undefined {
  if (!modifier) return "in oklab";
  if (modifier[0] === "[") return h.bracket(modifier);
  if (HUE_METHODS.has(modifier)) return `in oklch ${modifier} hue`;
  if (COLOR_SPACES.has(modifier)) return `in ${modifier}`;

  const hue = modifier.match(/^(.+)-(shorter|longer|increasing|decreasing)$/);
  if (hue && POLAR_COLOR_SPACES.has(hue[1])) return `in ${hue[1]} ${hue[2]} hue`;
}

export function resolveGradientDirective(keyword: "at" | "to", value: string): string | undefined {
  const resolved = h.bracket.cssvar(value) ?? (keyword === "to" ? resolveSideOrCorner(value) : resolvePosition(value));
  return resolved == null ? undefined : `${keyword} ${resolved}`;
}

export function resolvePosition(value: string): string | undefined {
  const mapped = placementMap[value];
  if (mapped != null) return mapped;

  const parts = value.split("-");
  if (parts.length === 0 || parts.some((part) => part.length === 0)) return;

  if (parts.every((part) => POSITION_KEYWORDS.has(part))) {
    if (parts.length === 1) return parts[0];
    if (parts.length === 2 && isValidPositionKeywordPair(parts[0], parts[1])) return parts.join(" ");
    return;
  }

  if (parts.length === 2) {
    const side = parts[0];
    const offset = resolvePositionOffset(parts[1]);
    if (SIDE_KEYWORDS.has(side) && offset != null) return `${side} ${offset}`;
  }

  if (parts.length === 4) {
    const [firstSide, firstRawOffset, secondSide, secondRawOffset] = parts;
    const firstOffset = resolvePositionOffset(firstRawOffset);
    const secondOffset = resolvePositionOffset(secondRawOffset);
    if (firstOffset != null && secondOffset != null && SIDE_KEYWORDS.has(firstSide) && SIDE_KEYWORDS.has(secondSide) && positionAxis(firstSide) !== positionAxis(secondSide)) {
      return `${firstSide} ${firstOffset} ${secondSide} ${secondOffset}`;
    }
  }
}

function resolveSideOrCorner(value: string): string | undefined {
  if (placementMap[value] != null && value !== "center") return placementMap[value];

  const parts = value.split("-");
  if (parts.length === 1 && SIDE_KEYWORDS.has(parts[0])) return parts[0];
  if (parts.length === 2 && parts.every((part) => SIDE_KEYWORDS.has(part)) && positionAxis(parts[0]) !== positionAxis(parts[1])) return parts.join(" ");
}

function resolvePositionOffset(value: string): string | undefined {
  return h.cssvar.rem(value);
}

function isValidPositionKeywordPair(first: string, second: string): boolean {
  if (first === "center" || second === "center") return first !== second;
  return positionAxis(first) !== positionAxis(second);
}

function positionAxis(value: string): "x" | "y" | "center" {
  if (HORIZONTAL_POSITION.has(value)) return "x";
  if (VERTICAL_POSITION.has(value)) return "y";
  return "center";
}
