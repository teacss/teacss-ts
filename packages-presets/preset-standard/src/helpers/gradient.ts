import { angleRE, getOwn, h, hueInterpolationMethods, lengthRE, polarColorSpace, rectangularColorSpace } from "@teacss/rule-helpers";
import { placementMap } from "./mappings";

const HUE_METHODS = new Set(hueInterpolationMethods);
const POLAR_COLOR_SPACES = new Set(polarColorSpace);
const COLOR_SPACES = new Set([...rectangularColorSpace, ...polarColorSpace]);

const gradientRadialShapeSizes = new Set(["circle", "ellipse", "closest-side", "closest-corner", "farthest-side", "farthest-corner"]);

function resolveGradientDirective(keyword: "at" | "to", value: string): string | undefined {
  const resolved = h.bracket(value) ?? getOwn(placementMap, value);
  return resolved == null ? undefined : `${keyword} ${resolved}`;
}

function hasDirective(fragment: string, directive: "to" | "from" | "at" | "in"): boolean {
  const prefix = `${directive} `;
  return fragment.startsWith(prefix) && fragment.slice(prefix.length).trim().length > 0;
}

function resolveComponentVariable(value: string, isValidFallback: (fragment: string, arbitrary: boolean) => boolean): string | undefined {
  const separator = value.indexOf("|");
  if (separator === -1) return h.cssvar(value);

  const fallback = value.slice(separator + 1);
  const arbitraryFallback = h.bracket(fallback);
  if (arbitraryFallback == null && fallback.startsWith("[")) return;
  const resolvedFallback = arbitraryFallback ?? fallback;
  if (!isValidFallback(resolvedFallback, arbitraryFallback != null)) return;
  return h.cssvar(`${value.slice(0, separator)}|${resolvedFallback}`);
}

export function resolveGradientSideComponent(value: string): string | undefined {
  if (value[0] === "$") return resolveComponentVariable(value, (fragment) => hasDirective(fragment, "to"));
  // Raw escape hatch: the side-or-corner keyword algebra binds bare
  // spellings only.
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return `to ${arbitrary}`;
  const placement = h.placement(value);
  if (placement == null || placement === "center") return;
  return resolveGradientDirective("to", value);
}

export function resolveGradientFromComponent(value: string): string | undefined {
  if (value[0] === "$") return resolveComponentVariable(value, (fragment) => hasDirective(fragment, "from"));
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return `from ${arbitrary}`;
  if (!angleRE.test(value)) return;
  return `from ${value}`;
}

export function resolveGradientAngleValue(value: string): string | undefined {
  const isValid = (fragment: string, arbitrary: boolean) => (arbitrary ? fragment.trim().length > 0 && !/(?:^|\s)(?:to|from|at|in)(?=\s|$)/.test(fragment) : angleRE.test(fragment));
  if (value[0] === "$") return resolveComponentVariable(value, isValid);
  const arbitrary = h.bracket(value);
  const angle = arbitrary ?? value;
  return isValid(angle, arbitrary != null) ? angle : undefined;
}

export function resolveGradientAtComponent(value: string): string | undefined {
  if (value[0] === "$") return resolveComponentVariable(value, (fragment) => hasDirective(fragment, "at"));
  if (h.bracket.cssvar.placement(value) == null) return;
  return resolveGradientDirective("at", value);
}

export function resolveGradientShapeComponent(value: string): string | undefined {
  if (value[0] === "$") return resolveComponentVariable(value, (fragment) => fragment.trim().length > 0 && !/(?:^|\s)(?:at|in)(?=\s|$)/.test(fragment));
  if (value[0] === "[") {
    const fragment = h.bracket(value);
    return fragment != null && fragment.trim().length > 0 && !/(?:^|\s)(?:at|in)(?=\s|$)/.test(fragment) ? fragment : undefined;
  }
  if (gradientRadialShapeSizes.has(value)) return value;
  // radial-gradient explicit sizes are <length [0,inf]>; a negative bare
  // length would invalidate the whole gradient at use time.
  if (lengthRE.test(value) && value[0] !== "-") return value;
}

export function resolveGradientInComponent(value: string): string | undefined {
  if (value[0] === "$") return resolveComponentVariable(value, (fragment) => hasDirective(fragment, "in"));
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return `in ${arbitrary}`;
  if (COLOR_SPACES.has(value)) return `in ${value}`;

  const separator = value.lastIndexOf("-");
  if (separator === -1) return;
  const space = value.slice(0, separator);
  const method = value.slice(separator + 1);
  if (POLAR_COLOR_SPACES.has(space) && HUE_METHODS.has(method)) return `in ${space} ${method} hue`;
}
