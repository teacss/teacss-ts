const ANGLE_RE = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:deg|grad|rad|turn)$/;
const PERCENT_RE = /^-?(?:\d+(?:\.\d+)?|\.\d+)%$/;
const NUMBER_RE = /^-?\d*(?:\.\d+)?$/;
const NUMBER_WITH_UNIT_RE = /^(-?\d*(?:\.\d+)?)(px|pt|pc|%|r?(?:em|ex|lh|cap|ch|ic)|(?:[sld]?v|cq)(?:[whib]|min|max)|in|cm|mm|rpx)?$/i;
const UNIT_ONLY_RE = /^(px|[sld]?v[wh])$/i;
const BRACKET_TYPE_RE = /^\[(color|image|length|size|position|quoted|string):/i;
const LINEAR_DIRECTIONS = new Set(["top", "right", "bottom", "left", "top-left", "top-right", "bottom-left", "bottom-right"]);
const RADIAL_SHAPES = new Set(["circle", "ellipse", "closest-side", "closest-corner", "farthest-side", "farthest-corner"]);
const RADIAL_LENGTH_RE = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|ch|ex|lh|rlh|vw|vh|vmin|vmax|svw|svh|lvw|lvh|dvw|dvh|cm|mm|in|pt|pc|q)$/;
const POSITION_KEYWORDS = new Set(["left", "right", "top", "bottom", "center"]);
const SIDE_KEYWORDS = new Set(["left", "right", "top", "bottom"]);

type MaskGradient = "linear" | "radial" | "conic";
export type MaskStopField = "color" | "position" | "angle";
export type ResolvedMaskStopField = "color" | "position";

// Merge-safe mirror of h.bracket normalization. Keep both implementations in sync.
function bracketFragment(value: string): string | undefined {
  if (!value.startsWith("[") || !value.endsWith("]")) return;
  const type = value.match(BRACKET_TYPE_RE);
  let fragment = value.slice(type?.[0].length ?? 1, -1);
  if (!fragment || fragment === '=""') return;
  let depth = 0;
  for (const character of fragment) {
    if (character === "[") depth++;
    else if (character === "]" && --depth < 0) return;
  }
  if (depth !== 0) return;
  if (fragment.startsWith("--")) fragment = `var(${fragment})`;
  const hintedType = type?.[1];
  if (hintedType === "string") return fragment.replace(/(^|[^\\])_/g, "$1 ").replace(/\\_/g, "_");
  if (hintedType === "quoted")
    return `"${fragment
      .replace(/(^|[^\\])_/g, "$1 ")
      .replace(/\\_/g, "_")
      .replace(/(["\\])/g, "\\$1")}"`;
  return fragment
    .replace(/(url\(.*?\))/g, (url) => url.replace(/_/g, "\\_"))
    .replace(/(^|[^\\])_/g, "$1 ")
    .replace(/\\_/g, "_")
    .replace(/(?:calc|clamp|max|min)\((.*)/g, (calculation) => {
      const variables: string[] = [];
      return calculation
        .replace(/var\((--.+?)[,)]/g, (variable, name) => {
          variables.push(name);
          return variable.replace(name, "--calc");
        })
        .replace(/(-?\d*\.?\d(?!-\d.+[,)](?![^+\-/*])\D)(?:%|[a-z]+)?|\))([+\-/*])/g, "$1 $2 ")
        .replace(/--calc/g, () => variables.shift()!);
    });
}

function isBracketValue(value: string): boolean {
  return (bracketFragment(value)?.trim().length ?? 0) > 0;
}

interface CSSVariable {
  fallback?: string;
}

function cssVariable(value: string): CSSVariable | undefined {
  if (!/^\$[^\s'"`;{}]/.test(value)) return;
  const body = value.slice(1);
  const separator = body.indexOf("|");
  const name = separator === -1 ? body : body.slice(0, separator);
  const fallback = separator === -1 ? undefined : body.slice(separator + 1);
  if (!name || /[,\s'"`;{}]/.test(name) || (separator !== -1 && !fallback)) return;
  return { fallback };
}

function variableFragment(value: string, validate: (fragment: string, arbitrary: boolean) => boolean): boolean {
  const variable = cssVariable(value);
  if (variable == null) return false;
  if (variable.fallback == null) return true;
  const arbitrary = bracketFragment(variable.fallback);
  return validate(arbitrary ?? variable.fallback, arbitrary != null);
}

function hasDirective(fragment: string, directive: "to" | "from"): boolean {
  const prefix = `${directive} `;
  return fragment.startsWith(prefix) && fragment.slice(prefix.length).trim().length > 0;
}

function isRadialShape(fragment: string): boolean {
  return fragment.trim().length > 0 && !/(?:^|\s)(?:at|in)(?=\s|$)/.test(fragment);
}

function isConicAngle(fragment: string, arbitrary: boolean): boolean {
  return arbitrary ? fragment.trim().length > 0 && !/(?:^|\s)(?:from|at|in)(?=\s|$)/.test(fragment) : ANGLE_RE.test(fragment);
}

export function isMaskGradientSlot(value: string): boolean {
  return isBracketValue(value);
}

export function isMaskGradientSetup(kind: MaskGradient, value: string): boolean {
  if (!value) return false;
  if (kind === "linear") {
    if (isBracketValue(value)) return true;
    if (value.startsWith("$")) return variableFragment(value, (fragment) => ANGLE_RE.test(fragment) || hasDirective(fragment, "to"));
    return ANGLE_RE.test(value) || LINEAR_DIRECTIONS.has(value);
  }
  if (kind === "radial") {
    const arbitrary = bracketFragment(value);
    if (arbitrary != null) return isRadialShape(arbitrary);
    if (value.startsWith("$")) return variableFragment(value, isRadialShape);
    return RADIAL_SHAPES.has(value) || RADIAL_LENGTH_RE.test(value);
  }
  const arbitrary = bracketFragment(value);
  if (arbitrary != null) return isConicAngle(arbitrary, true);
  if (value.startsWith("$")) return variableFragment(value, isConicAngle);
  return ANGLE_RE.test(value);
}

function positionAxis(value: string): "x" | "y" | "center" {
  if (value === "left" || value === "right") return "x";
  if (value === "top" || value === "bottom") return "y";
  return "center";
}

function isRemValue(value: string): boolean {
  if (UNIT_ONLY_RE.test(value)) return true;
  const match = value.match(NUMBER_WITH_UNIT_RE);
  return match != null && !Number.isNaN(Number.parseFloat(match[1]));
}

function isPositionOffset(value: string): boolean {
  return cssVariable(value) != null || isRemValue(value);
}

function isPositionValue(value: string): boolean {
  const parts = value.split("-");
  if (parts.some((part) => !part)) return false;
  if (parts.every((part) => POSITION_KEYWORDS.has(part))) {
    if (parts.length === 1) return true;
    if (parts.length === 2) return parts[0] !== parts[1] && (parts[0] === "center" || parts[1] === "center" || positionAxis(parts[0]) !== positionAxis(parts[1]));
    return false;
  }
  if (parts.length === 2) return SIDE_KEYWORDS.has(parts[0]) && isPositionOffset(parts[1]);
  return parts.length === 4 && SIDE_KEYWORDS.has(parts[0]) && SIDE_KEYWORDS.has(parts[2]) && positionAxis(parts[0]) !== positionAxis(parts[2]) && isPositionOffset(parts[1]) && isPositionOffset(parts[3]);
}

export function isMaskGradientPlacement(value: string): boolean {
  return isBracketValue(value) || cssVariable(value) != null || isPositionValue(value);
}

function isNumericPosition(value: string): boolean {
  if (value === "full" || (NUMBER_RE.test(value) && !Number.isNaN(Number.parseFloat(value)))) return true;
  const [left, right] = value.split("/");
  return right != null && !Number.isNaN(Number.parseFloat(left) / Number.parseFloat(right));
}

function isExplicitPosition(value: string): boolean {
  return isBracketValue(value) || cssVariable(value) != null || isNumericPosition(value) || isRemValue(value);
}

function colorPart(value: string): string {
  let depth = 0;
  for (let index = value.length - 1; index >= 0; index--) {
    const character = value[index];
    if (character === ")" || character === "]") depth++;
    else if (character === "(" || character === "[") depth--;
    else if (character === "/" && depth === 0) return value.slice(0, index);
  }
  return value;
}

function isPotentialColor(value: string): boolean {
  const color = colorPart(value);
  if (color.startsWith("[")) return isBracketValue(color);
  if (color.startsWith("$")) return cssVariable(color) != null;
  return color.length > 0;
}

export function classifyMaskExplicitStop(field: MaskStopField, value: string): ResolvedMaskStopField | undefined {
  if (!value) return;
  if (field === "color") {
    if (isNumericPosition(value) || PERCENT_RE.test(value) || ANGLE_RE.test(value) || isRemValue(value)) return;
    return isPotentialColor(value) ? "color" : undefined;
  }
  if (field === "position") return isExplicitPosition(value) ? "position" : undefined;
  return isBracketValue(value) || cssVariable(value) != null || PERCENT_RE.test(value) || ANGLE_RE.test(value) ? "position" : undefined;
}

export function classifyMaskInferredStop(value: string): ResolvedMaskStopField | undefined {
  if (!value) return;
  if (isNumericPosition(value)) return "position";
  if (value.endsWith("%")) return isExplicitPosition(value) ? "position" : undefined;
  if (isPotentialColor(value)) return "color";
  return isExplicitPosition(value) ? "position" : undefined;
}
