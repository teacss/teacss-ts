import { angleRE, decodeArbitraryValue, numberRE, numberWithUnitRE, percentRE, unitOnlyRE } from "@teacss/rule-helpers";
import { findLastTopLevelDelimiter } from "@teacss/rule-helpers/css-syntax";
import { isCssVariableToken } from "@teacss/rule-helpers/value-resolvers";

const ANGLE_RE = angleRE;
const PERCENT_RE = percentRE;
const NUMBER_RE = numberRE;

export type MaskStopField = "color" | "position" | "angle";
export type ResolvedMaskStopField = "color" | "position";

function isBracketValue(value: string): boolean {
  return (decodeArbitraryValue(value)?.trim().length ?? 0) > 0;
}

function isRemValue(value: string): boolean {
  // The spacing-only rpx unit never reaches standard CSS properties.
  if (/rpx$/i.test(value)) return false;
  if (unitOnlyRE.test(value)) return true;
  const match = value.match(numberWithUnitRE);
  return match != null && !Number.isNaN(Number.parseFloat(match[1]));
}

function isNumericPosition(value: string): boolean {
  if (NUMBER_RE.test(value) && !Number.isNaN(Number.parseFloat(value))) return true;
  const [left, right] = value.split("/");
  return right != null && !Number.isNaN(Number.parseFloat(left) / Number.parseFloat(right));
}

function isExplicitPosition(value: string): boolean {
  return isBracketValue(value) || isCssVariableToken(value) || isNumericPosition(value) || isRemValue(value);
}

function colorPart(value: string): string {
  const separator = findLastTopLevelDelimiter(value, "/");
  return separator < 0 ? value : value.slice(0, separator);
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
