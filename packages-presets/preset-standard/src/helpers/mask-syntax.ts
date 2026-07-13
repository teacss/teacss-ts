import { decodeArbitraryValue, isCssVariableToken } from "./merge-value-syntax";

const ANGLE_RE = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:deg|grad|rad|turn)$/;
const PERCENT_RE = /^-?(?:\d+(?:\.\d+)?|\.\d+)%$/;
const NUMBER_RE = /^-?\d*(?:\.\d+)?$/;
const NUMBER_WITH_UNIT_RE = /^(-?\d*(?:\.\d+)?)(px|pt|pc|%|r?(?:em|ex|lh|cap|ch|ic)|(?:[sld]?v|cq)(?:[whib]|min|max)|in|cm|mm|rpx)?$/i;
const UNIT_ONLY_RE = /^(px|[sld]?v[wh])$/i;

export type MaskStopField = "color" | "position" | "angle";
export type ResolvedMaskStopField = "color" | "position";

function isBracketValue(value: string): boolean {
  return (decodeArbitraryValue(value)?.trim().length ?? 0) > 0;
}

function isRemValue(value: string): boolean {
  if (UNIT_ONLY_RE.test(value)) return true;
  const match = value.match(NUMBER_WITH_UNIT_RE);
  return match != null && !Number.isNaN(Number.parseFloat(match[1]));
}

function isNumericPosition(value: string): boolean {
  if (value === "full" || (NUMBER_RE.test(value) && !Number.isNaN(Number.parseFloat(value)))) return true;
  const [left, right] = value.split("/");
  return right != null && !Number.isNaN(Number.parseFloat(left) / Number.parseFloat(right));
}

function isExplicitPosition(value: string): boolean {
  return isBracketValue(value) || isCssVariableToken(value) || isNumericPosition(value) || isRemValue(value);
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
  if (color.startsWith("$")) return isCssVariableToken(color);
  return color.length > 0;
}

export function classifyMaskExplicitStop(field: MaskStopField, value: string): ResolvedMaskStopField | undefined {
  if (!value) return;
  if (field === "color") {
    if (isNumericPosition(value) || PERCENT_RE.test(value) || ANGLE_RE.test(value) || isRemValue(value)) return;
    return isPotentialColor(value) ? "color" : undefined;
  }
  if (field === "position") return isExplicitPosition(value) ? "position" : undefined;
  return isBracketValue(value) || isCssVariableToken(value) || PERCENT_RE.test(value) || ANGLE_RE.test(value) ? "position" : undefined;
}

export function classifyMaskInferredStop(value: string): ResolvedMaskStopField | undefined {
  if (!value) return;
  if (isNumericPosition(value)) return "position";
  if (value.endsWith("%")) return isExplicitPosition(value) ? "position" : undefined;
  if (isPotentialColor(value)) return "color";
  return isExplicitPosition(value) ? "position" : undefined;
}
