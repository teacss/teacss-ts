import { cssLengthPercentageUnitRESource, cssLengthUnitRESource, cssNamedColors } from "@teacss/rule-helpers/constants";
import { consumeCssEscape, consumeCssName, decodeCssIdentifier, isCssNameStartCharacter, isCssWhitespace } from "./css-identifier";

const colorFunctions = new Set(["alpha", "color", "color-hdr", "color-interpolate", "color-layers", "color-mix", "contrast-color", "device-cmyk", "hsl", "hsla", "hwb", "ictcp", "jzazbz", "jzczhz", "lab", "lch", "light-dark", "oklab", "oklch", "rgb", "rgba", "var", "env"]);
const blendModes = new Set(["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"]);
const systemColors = new Set(["accentcolor", "accentcolortext", "activetext", "buttonborder", "buttonface", "buttontext", "canvas", "canvastext", "field", "fieldtext", "graytext", "highlight", "highlighttext", "linktext", "mark", "marktext", "selecteditem", "selecteditemtext", "visitedtext"]);
const predefinedColorSpaces = new Set(["a98-rgb", "display-p3", "display-p3-linear", "prophoto-rgb", "rec2020", "rec2100-hlg", "rec2100-linear", "rec2100-pq", "srgb", "srgb-linear", "xyz", "xyz-d50", "xyz-d65"]);
const interpolationColorSpaces = new Set(["a98-rgb", "display-p3", "display-p3-linear", "hsl", "hwb", "lab", "lch", "oklab", "oklch", "prophoto-rgb", "rec2020", "srgb", "srgb-linear", "xyz", "xyz-d50", "xyz-d65"]);
const numericFunctions = new Set(["abs", "acos", "asin", "atan", "atan2", "attr", "calc", "calc-interpolate", "calc-mix", "clamp", "cos", "env", "exp", "hypot", "log", "max", "min", "mod", "pow", "progress", "random", "rem", "round", "sibling-count", "sibling-index", "sign", "sin", "sqrt", "tan", "var"]);
const hexColorRe = /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i;
export const cssNumberRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/i;
export const nonnegativeCssNumberRe = /^\+?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/i;
export const cssPercentageRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?%$/i;
const cssAngleRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?(?:deg|grad|rad|turn)$/i;
export const cssLengthPercentageRe = new RegExp(`^[+-]?(?:\\d+|\\d*\\.\\d+)(?:e[+-]?\\d+)?${cssLengthPercentageUnitRESource}$`, "i");
export const cssLengthPercentageWithOptionalUnitRe = new RegExp(`^([+-]?(?:\\d+|\\d*\\.\\d+)(?:e[+-]?\\d+)?)(${cssLengthPercentageUnitRESource})?$`, "i");
export const nonnegativeCssLengthPercentageRe = new RegExp(`^\\+?(?:\\d+|\\d*\\.\\d+)(?:e[+-]?\\d+)?${cssLengthPercentageUnitRESource}$`, "i");
export const simpleCssLengthPercentageRe = new RegExp(`^-?(?:\\d+(?:\\.\\d+)?|\\.\\d+)${cssLengthPercentageUnitRESource}$`, "i");
const cssWideKeywords = new Set(["default", "inherit", "initial", "revert", "revert-layer", "unset"]);

function startsCssIdentifier(value: string, index = 0): boolean {
  if (isCssNameStartCharacter(value[index])) return true;
  if (value[index] === "\\") return consumeCssEscape(value, index) != null;
  if (value[index] !== "-") return false;
  return value[index + 1] === "-" || isCssNameStartCharacter(value[index + 1]) || (value[index + 1] === "\\" && consumeCssEscape(value, index + 1) != null);
}

function consumeCssIdentifier(value: string, index = 0): number | undefined {
  if (!startsCssIdentifier(value, index)) return;
  return consumeCssName(value, index);
}

function isCssIdentifier(value: string): boolean {
  return consumeCssIdentifier(value) === value.length;
}

export function normalizedCssIdentifier(value: string): string {
  if (!value.includes("\\")) return value.toLowerCase();
  return isCssIdentifier(value) ? decodeCssIdentifier(value).toLowerCase() : value.toLowerCase();
}

function isCssDashedIdentifier(value: string): boolean {
  if (!isCssIdentifier(value)) return false;
  const decoded = decodeCssIdentifier(value);
  return decoded.startsWith("--") && decoded.length > 2;
}

function isCssCustomIdentifier(value: string): boolean {
  return isCssIdentifier(value) && !cssWideKeywords.has(decodeCssIdentifier(value).toLowerCase());
}

function splitTopLevelDelimiter(value: string, delimiter: string): string[] {
  const values: string[] = [];
  let roundDepth = 0;
  let squareDepth = 0;
  let curlyDepth = 0;
  let quote: string | undefined;
  let start = 0;

  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (quote) {
      if (char === "\\") index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "\\") {
      index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      continue;
    }
    if (char === "(") roundDepth++;
    else if (char === ")") roundDepth = Math.max(0, roundDepth - 1);
    else if (char === "[") squareDepth++;
    else if (char === "]") squareDepth = Math.max(0, squareDepth - 1);
    else if (char === "{") curlyDepth++;
    else if (char === "}") curlyDepth = Math.max(0, curlyDepth - 1);
    else if (char === delimiter && roundDepth === 0 && squareDepth === 0 && curlyDepth === 0) {
      values.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }
  values.push(value.slice(start).trim());
  return values;
}

export function splitTopLevelCommas(value: string): string[] {
  return splitTopLevelDelimiter(value, ",");
}

export function splitTopLevelWhitespace(value: string): string[] {
  const values: string[] = [];
  let depth = 0;
  let quote: string | undefined;
  let start = -1;

  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (quote) {
      if (char === "\\") index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      if (start < 0) start = index;
      quote = char;
      continue;
    }
    if (char === "\\") {
      if (start < 0) start = index;
      index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      continue;
    }
    if (char === "(") depth++;
    else if (char === ")") depth--;

    if (depth === 0 && (char === "/" || /\s/.test(char))) {
      if (start >= 0) values.push(value.slice(start, index));
      if (char === "/") values.push(char);
      start = -1;
    } else if (start < 0) {
      start = index;
    }
  }
  if (start >= 0) values.push(value.slice(start));
  return values;
}

function parseCompleteFunction(value: string): { args: string; name: string } | undefined {
  if (!value.endsWith(")")) return undefined;
  const openIndex = consumeCssIdentifier(value);
  if (openIndex == null || value[openIndex] !== "(") return undefined;

  let depth = 0;
  let quote: string | undefined;

  for (let index = openIndex; index < value.length; index++) {
    const char = value[index];
    if (quote) {
      if (char === "\\") index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "\\") {
      index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      continue;
    }
    if (char === "(") depth++;
    else if (char === ")") {
      depth--;
      if (depth < 0 || (depth === 0 && index !== value.length - 1)) return undefined;
    }
  }

  if (depth !== 0 || quote != null) return undefined;
  return { name: decodeCssIdentifier(value.slice(0, openIndex)).toLowerCase(), args: value.slice(openIndex + 1, -1).trim() };
}

/** True when a complete value is a syntactically valid unresolved var() or env() substitution. */
export function isCssVariableSubstitutionValue(value: string): boolean {
  const call = parseCompleteFunction(value.trim());
  return call != null && (call.name === "var" || call.name === "env") && isValidSubstitutionFunction(call.name, call.args);
}

interface CssSubstitutionFallbackSite {
  end: number;
  fallback: string;
  start: number;
}

const MAX_CSS_SUBSTITUTION_FALLBACK_STATES = 64;

interface CssBlockFrame {
  activeSubstitution?: boolean;
  close: ")" | "]" | "}";
  comma?: number;
  name?: string;
  open: number;
  start: number;
}

function collectCssSubstitutionFallbacks(value: string): CssSubstitutionFallbackSite[] | undefined {
  const frames: CssBlockFrame[] = [];
  const sites: CssSubstitutionFallbackSite[] = [];
  let substitutionDepth = 0;

  for (let index = 0; index < value.length; ) {
    const char = value[index];
    if (char === "/" && value[index + 1] === "*") {
      const close = value.indexOf("*/", index + 2);
      if (close < 0) return;
      index = close + 2;
      continue;
    }
    if (char === '"' || char === "'") {
      const quote = char;
      index++;
      while (index < value.length && value[index] !== quote) {
        index = value[index] === "\\" ? (consumeCssEscape(value, index) ?? index + 2) : index + 1;
      }
      if (index >= value.length) return;
      index++;
      continue;
    }
    const nameEnd = consumeCssIdentifier(value, index);
    if (nameEnd != null) {
      if (value[nameEnd] !== "(") {
        index = nameEnd;
        continue;
      }
      const name = decodeCssIdentifier(value.slice(index, nameEnd)).toLowerCase();
      const substitution = name === "var" || name === "env";
      frames.push({ start: index, open: nameEnd, close: ")", name, activeSubstitution: substitution && substitutionDepth === 0 });
      if (substitution) substitutionDepth++;
      index = nameEnd + 1;
      continue;
    }
    if (char === "\\") {
      index = consumeCssEscape(value, index) ?? index + 2;
      continue;
    }

    if (char === "(" || char === "[" || char === "{") {
      frames.push({ start: index, open: index, close: char === "(" ? ")" : char === "[" ? "]" : "}" });
      index++;
      continue;
    }
    if (char === ",") {
      const frame = frames.at(-1);
      if (frame != null && frame.comma == null) frame.comma = index;
      index++;
      continue;
    }
    if (char === ")" || char === "]" || char === "}") {
      const frame = frames.pop();
      if (frame == null || frame.close !== char) return;
      if (frame.name === "var" || frame.name === "env") {
        substitutionDepth--;
        const head = value.slice(frame.open + 1, frame.comma ?? index).trim();
        if (!isValidSubstitutionHead(frame.name, head)) return;
        if (frame.activeSubstitution && frame.comma != null) {
          if (sites.length >= MAX_CSS_SUBSTITUTION_FALLBACK_STATES - 1) return;
          sites.push({ start: frame.start, end: index + 1, fallback: value.slice(frame.comma + 1, index).trim() });
        }
      }
      index++;
      continue;
    }
    index++;
  }

  return frames.length === 0 && substitutionDepth === 0 ? sites : undefined;
}

/**
 * Validate the unresolved value and every complete value reachable by taking
 * an explicit var() / env() fallback. State expansion is bounded so deeply
 * nested or branching substitutions fail closed instead of consuming
 * unbounded work.
 */
export function areCssSubstitutionFallbacksValid(value: string, validateValue: (candidate: string) => boolean): boolean {
  const pending = [value];
  const queued = new Set(pending);
  const seen = new Set<string>();

  while (pending.length > 0) {
    const candidate = pending.pop() as string;
    queued.delete(candidate);
    if (seen.has(candidate)) continue;
    if (seen.size >= MAX_CSS_SUBSTITUTION_FALLBACK_STATES) return false;
    seen.add(candidate);
    if (!validateValue(candidate)) return false;

    const sites = collectCssSubstitutionFallbacks(candidate);
    if (sites == null) return false;
    for (const site of sites) {
      const expanded = candidate.slice(0, site.start) + site.fallback + candidate.slice(site.end);
      if (seen.has(expanded) || queued.has(expanded)) continue;
      if (seen.size + queued.size >= MAX_CSS_SUBSTITUTION_FALLBACK_STATES) return false;
      pending.push(expanded);
      queued.add(expanded);
    }
  }

  return true;
}

/** True only for an explicit negative numeric literal; math functions keep CSS's computed-value clamping behavior. */
export function isNegativeNumericLiteral(value: string): boolean {
  const candidate = value.trim();
  return (cssNumberRe.test(candidate) || cssLengthPercentageRe.test(candidate)) && Number.parseFloat(candidate) < 0;
}

export function hasDefiniteNegativeComponent(value: string): boolean {
  return splitTopLevelWhitespace(value).some(isNegativeNumericLiteral);
}

function isValidSubstitutionHead(name: string, head: string): boolean {
  if (name === "var") return isCssDashedIdentifier(head);
  if (name !== "env") return false;
  const tokens = splitTopLevelWhitespace(head);
  return tokens.length > 0 && isCssCustomIdentifier(tokens[0]) && tokens.slice(1).every((part) => /^\+?\d+$/.test(part));
}

function isValidSubstitutionFunction(name: string, args: string): boolean {
  return isValidSubstitutionHead(name, splitTopLevelCommas(args)[0] ?? "");
}

type CssBaseDimension = "angle" | "flex" | "frequency" | "length" | "resolution" | "time";

interface CssNumericDimension {
  exponents: Partial<Record<CssBaseDimension | "percent", number>>;
  percentHint?: "conflict" | "length" | "percent";
}

type CssNumericType = CssBaseDimension | "length-percentage" | "number" | "percentage" | "unknown" | CssNumericDimension;

const angleUnits = new Set(["deg", "grad", "rad", "turn"]);
const flexUnits = new Set(["fr"]);
const frequencyUnits = new Set(["hz", "khz"]);
const resolutionUnits = new Set(["dpcm", "dpi", "dppx", "x"]);
const timeUnits = new Set(["ms", "s"]);
const calcConstants = new Set(["e", "infinity", "-infinity", "nan", "pi"]);
const cssLengthUnitRe = new RegExp(`^${cssLengthUnitRESource}$`, "i");

function cssUnitType(unit: string): CssBaseDimension | undefined {
  if (angleUnits.has(unit)) return "angle";
  if (flexUnits.has(unit)) return "flex";
  if (frequencyUnits.has(unit)) return "frequency";
  if (resolutionUnits.has(unit)) return "resolution";
  if (timeUnits.has(unit)) return "time";
  if (cssLengthUnitRe.test(unit)) return "length";
}

function addNumericTypes(left: CssNumericType, right: CssNumericType, allowLengthPercentage = false): CssNumericType | undefined {
  if (left === "unknown") return right;
  if (right === "unknown") return left;
  if (allowLengthPercentage && ((left === "length" && right === "percentage") || (left === "percentage" && right === "length"))) return "length-percentage";
  if (allowLengthPercentage && left === "length-percentage" && (right === "length" || right === "percentage")) return left;
  if (allowLengthPercentage && right === "length-percentage" && (left === "length" || left === "percentage")) return right;
  if (typeof left === "string" || typeof right === "string") return left === right ? left : undefined;
  const keys = new Set([...Object.keys(left.exponents), ...Object.keys(right.exponents)] as (keyof CssNumericDimension["exponents"])[]);
  return left.percentHint === right.percentHint && [...keys].every((key) => (left.exponents[key] ?? 0) === (right.exponents[key] ?? 0)) ? left : undefined;
}

function numericDimension(type: CssNumericType, allowLengthPercentage: boolean): CssNumericDimension | undefined {
  if (typeof type !== "string" || type === "unknown") return typeof type === "string" ? undefined : type;
  if (type === "number") return { exponents: {} };
  if (type === "length-percentage") return { exponents: { length: 1 }, percentHint: "length" };
  if (type !== "percentage") return { exponents: { [type]: 1 } };
  return allowLengthPercentage ? { exponents: { length: 1 }, percentHint: "length" } : { exponents: { percent: 1 }, percentHint: "percent" };
}

function collapseNumericDimension(value: CssNumericDimension): CssNumericType {
  const exponents = Object.fromEntries(Object.entries(value.exponents).filter(([, exponent]) => exponent !== 0)) as CssNumericDimension["exponents"];
  const entries = Object.entries(exponents);
  if (entries.length === 0) return "number";
  if (entries.length === 1 && entries[0][1] === 1) {
    if (entries[0][0] === "percent") return "percentage";
    if (entries[0][0] === "length") return value.percentHint === "length" ? "length-percentage" : "length";
    return entries[0][0] as CssBaseDimension;
  }
  return { exponents, percentHint: value.percentHint };
}

function combinePercentHints(left: CssNumericDimension["percentHint"], right: CssNumericDimension["percentHint"]): CssNumericDimension["percentHint"] {
  if (left == null) return right;
  if (right == null || left === right) return left;
  return "conflict";
}

function multiplyNumericTypes(left: CssNumericType, right: CssNumericType, allowLengthPercentage: boolean): CssNumericType | undefined {
  if (left === "unknown" || right === "unknown") return "unknown";
  const leftDimension = numericDimension(left, allowLengthPercentage);
  const rightDimension = numericDimension(right, allowLengthPercentage);
  if (leftDimension == null || rightDimension == null) return undefined;
  const exponents = { ...leftDimension.exponents };
  for (const [key, exponent] of Object.entries(rightDimension.exponents) as [keyof typeof exponents, number][]) exponents[key] = (exponents[key] ?? 0) + exponent;
  return collapseNumericDimension({ exponents, percentHint: combinePercentHints(leftDimension.percentHint, rightDimension.percentHint) });
}

function divideNumericTypes(left: CssNumericType, right: CssNumericType, allowLengthPercentage: boolean): CssNumericType | undefined {
  if (left === "unknown" || right === "unknown") return "unknown";
  const leftDimension = numericDimension(left, allowLengthPercentage);
  const rightDimension = numericDimension(right, allowLengthPercentage);
  if (leftDimension == null || rightDimension == null) return undefined;
  const exponents = { ...leftDimension.exponents };
  for (const [key, exponent] of Object.entries(rightDimension.exponents) as [keyof typeof exponents, number][]) exponents[key] = (exponents[key] ?? 0) - exponent;
  return collapseNumericDimension({ exponents, percentHint: combinePercentHints(leftDimension.percentHint, rightDimension.percentHint) });
}

function commonNumericType(types: CssNumericType[], allowLengthPercentage = false): CssNumericType | undefined {
  if (types.length === 0) return undefined;
  return types.reduce<CssNumericType | undefined>((combined, type) => (combined == null ? undefined : addNumericTypes(combined, type, allowLengthPercentage)), types[0]);
}

function sameNumericType(types: CssNumericType[]): CssNumericType | undefined {
  const known = types.filter((type) => type !== "unknown");
  if (known.length === 0) return types.length > 0 ? "unknown" : undefined;
  return known.slice(1).reduce<CssNumericType | undefined>((combined, type) => (combined == null ? undefined : addNumericTypes(combined, type)), known[0]);
}

function findClosingParenthesis(value: string, openIndex: number): number | undefined {
  let depth = 0;
  let quote: string | undefined;
  for (let index = openIndex; index < value.length; index++) {
    const char = value[index];
    if (quote) {
      if (char === "\\") index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "\\") {
      index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      continue;
    }
    if (char === "(") depth++;
    else if (char === ")") {
      depth--;
      if (depth === 0) return index;
      if (depth < 0) return undefined;
    }
  }
  return undefined;
}

function isCssAttrName(value: string): boolean {
  const separator = value.indexOf("|");
  if (separator < 0) return isCssIdentifier(value);
  return value.indexOf("|", separator + 1) < 0 && (separator === 0 || isCssIdentifier(value.slice(0, separator))) && isCssIdentifier(value.slice(separator + 1));
}

function isValidAttrFunctionArgs(args: string): boolean {
  const parts = splitTopLevelCommas(args);
  if (parts.length > 2 || !parts[0]) return false;
  const head = splitTopLevelWhitespace(parts[0]);
  if ((head.length !== 1 && head.length !== 2) || !isCssAttrName(head[0])) return false;
  if (head.length === 1) return true;
  const type = normalizedCssIdentifier(head[1]);
  if (type === "%" || type === "raw-string" || isCssCustomIdentifier(head[1])) return true;
  const call = parseCompleteFunction(head[1]);
  return call?.name === "type" && Boolean(call.args);
}

function inferAttrType(args: string): CssNumericType | undefined {
  if (!isValidAttrFunctionArgs(args)) return undefined;
  const head = splitTopLevelWhitespace(splitTopLevelCommas(args)[0]);
  if (head.length === 1) return "unknown";
  const rawType = head[1];
  const type = normalizedCssIdentifier(rawType);
  if (type === "number") return "number";
  if (type === "%") return "percentage";
  const unitType = cssUnitType(type);
  if (unitType != null) return unitType;

  const call = parseCompleteFunction(rawType);
  if (call?.name !== "type") return "unknown";
  const syntax = call.args.replace(/\s+/g, "").toLowerCase();
  if (syntax === "<number>" || syntax === "<integer>") return "number";
  if (syntax === "<percentage>") return "percentage";
  if (/^<(?:angle|flex|frequency|length|resolution|time)>$/.test(syntax)) return syntax.slice(1, -1) as CssBaseDimension;
  if (syntax === "<length-percentage>") return "length-percentage";
  return "unknown";
}

function isValidIfFunctionArgs(args: string): boolean {
  const branches = splitTopLevelDelimiter(args, ";");
  if (branches.at(-1) === "") branches.pop();
  return (
    branches.length > 0 &&
    branches.every((branch) => {
      const pair = splitTopLevelDelimiter(branch, ":");
      return pair.length >= 2 && Boolean(pair[0]);
    })
  );
}

function isValidArbitrarySubstitutionFunction(name: string, args: string): boolean {
  if (name.startsWith("--") && name.length > 2) return !args || splitTopLevelCommas(args).every(Boolean);
  if (name === "if") return Boolean(args) && isValidIfFunctionArgs(args);
  if (name === "inherit") {
    const parts = splitTopLevelCommas(args);
    return parts.length <= 2 && Boolean(parts[0]);
  }
  if (name === "random-item") {
    const parts = splitTopLevelCommas(args);
    return parts.length >= 2 && Boolean(parts[0]);
  }
  return false;
}

function interpolationOutputs(args: string): string[] | undefined {
  const parts = splitTopLevelCommas(args);
  if (parts.length < 2 || !parts[0]) return undefined;
  const outputs: string[] = [];
  let betweenOptions = false;

  for (const part of parts.slice(1)) {
    if (!part) return undefined;
    const stop = splitTopLevelDelimiter(part, ":");
    if (stop.length < 2) {
      if (outputs.length === 0 || betweenOptions) return undefined;
      betweenOptions = true;
      continue;
    }
    const output = stop.slice(1).join(":").trim();
    if (!stop[0] || !output) return undefined;
    outputs.push(output);
    betweenOptions = false;
  }

  return outputs.length > 0 && !betweenOptions ? outputs : undefined;
}

function inferMathExpression(value: string, allowedIdents: ReadonlySet<string>, allowAnyIdentifier: boolean, allowLengthPercentage = false): CssNumericType | undefined {
  let index = 0;

  const skipWhitespace = () => {
    while (isCssWhitespace(value[index])) index++;
  };

  const parsePrimary = (): CssNumericType | undefined => {
    skipWhitespace();
    const char = value[index];
    if (char === "(") {
      index++;
      const type = parseSum();
      skipWhitespace();
      if (type == null || value[index] !== ")") return undefined;
      index++;
      return type;
    }

    const number = value.slice(index).match(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i)?.[0];
    if (number != null) {
      index += number.length;
      if (value[index] === "%") {
        index++;
        return "percentage";
      }
      const unitEnd = consumeCssIdentifier(value.slice(index));
      if (unitEnd != null) {
        const unit = normalizedCssIdentifier(value.slice(index, index + unitEnd));
        index += unitEnd;
        return cssUnitType(unit);
      }
      return "number";
    }

    const identEnd = consumeCssIdentifier(value.slice(index));
    if (identEnd == null) return undefined;
    const rawName = value.slice(index, index + identEnd);
    const name = normalizedCssIdentifier(rawName);
    index += identEnd;
    if (value[index] === "(") {
      const close = findClosingParenthesis(value, index);
      if (close == null) return undefined;
      const args = value.slice(index + 1, close).trim();
      index = close + 1;
      return inferMathFunction(name, args, allowedIdents, allowAnyIdentifier, allowLengthPercentage);
    }
    if (calcConstants.has(name)) return "number";
    if (allowedIdents.has(name) || (allowAnyIdentifier && isCssCustomIdentifier(rawName))) return "number";
    return undefined;
  };

  const parseProduct = (): CssNumericType | undefined => {
    let type = parsePrimary();
    if (type == null) return undefined;
    while (true) {
      const whitespaceStart = index;
      skipWhitespace();
      const operator = value[index];
      if (operator !== "*" && operator !== "/") {
        index = whitespaceStart;
        return type;
      }
      index++;
      const right = parsePrimary();
      if (right == null) return undefined;
      type = operator === "*" ? multiplyNumericTypes(type, right, allowLengthPercentage) : divideNumericTypes(type, right, allowLengthPercentage);
      if (type == null) return undefined;
    }
  };

  const parseSum = (): CssNumericType | undefined => {
    let type = parseProduct();
    if (type == null) return undefined;
    while (true) {
      const whitespaceStart = index;
      skipWhitespace();
      const hasLeadingWhitespace = index > whitespaceStart;
      const operator = value[index];
      if (operator !== "+" && operator !== "-") return type;
      if (!hasLeadingWhitespace) return undefined;
      index++;
      const afterOperator = index;
      skipWhitespace();
      if (index === afterOperator) return undefined;
      const right = parseProduct();
      if (right == null) return undefined;
      type = addNumericTypes(type, right, allowLengthPercentage);
      if (type == null) return undefined;
    }
  };

  const result = parseSum();
  skipWhitespace();
  return result != null && index === value.length ? result : undefined;
}

function inferMathFunction(name: string, args: string, allowedIdents: ReadonlySet<string>, allowAnyIdentifier = false, allowLengthPercentage = false): CssNumericType | undefined {
  if (name === "sibling-count" || name === "sibling-index") return args ? undefined : "number";
  if (isValidArbitrarySubstitutionFunction(name, args)) return "unknown";
  if (!args) return undefined;
  if (name === "var" || name === "env") return isValidSubstitutionFunction(name, args) ? "unknown" : undefined;
  if (name === "attr") return inferAttrType(args);
  if (!numericFunctions.has(name)) return undefined;

  const parts = splitTopLevelCommas(args);
  const inferParts = (values: string[]) => {
    if (values.some((part) => !part)) return undefined;
    const types = values.map((part) => inferMathExpression(part, allowedIdents, allowAnyIdentifier, allowLengthPercentage));
    return types.some((type) => type == null) ? undefined : (types as CssNumericType[]);
  };

  if (name === "calc") {
    return parts.length === 1 ? inferMathExpression(args, allowedIdents, allowAnyIdentifier, allowLengthPercentage) : undefined;
  }
  if (name === "progress") {
    if (parts.length !== 3) return undefined;
    const values = [...parts];
    const firstTokens = splitTopLevelWhitespace(values[0]);
    if (normalizedCssIdentifier(firstTokens[0] ?? "") === "no-clamp") values[0] = values[0].slice(firstTokens[0].length).trim();
    const types = inferParts(values);
    return types != null && commonNumericType(types, allowLengthPercentage) != null ? "number" : undefined;
  }
  if (name === "calc-mix") {
    const types = parts.map((part) => {
      const direct = inferMathExpression(part, allowedIdents, allowAnyIdentifier, allowLengthPercentage);
      if (direct != null) return direct;
      const tokens = splitTopLevelWhitespace(part);
      const weight = tokens.at(-1);
      if (weight == null || tokens.length < 2) return undefined;
      const weightType = inferMathExpression(weight, allowedIdents, allowAnyIdentifier, false);
      if (cssPercentageRe.test(weight)) {
        const percentage = Number(weight.slice(0, -1));
        if (percentage < 0 || percentage > 100) return undefined;
      } else if (weightType !== "percentage" && weightType !== "unknown") {
        return undefined;
      }
      const value = part.slice(0, part.length - weight.length).trim();
      const type = inferMathExpression(value, allowedIdents, allowAnyIdentifier, allowLengthPercentage);
      return type;
    });
    return types.some((type) => type == null) ? undefined : commonNumericType(types as CssNumericType[], allowLengthPercentage);
  }
  if (name === "calc-interpolate") {
    const outputs = interpolationOutputs(args);
    const types = outputs == null ? undefined : inferParts(outputs);
    return types == null ? undefined : commonNumericType(types, allowLengthPercentage);
  }
  if (name === "random") {
    if (parts.length < 2 || parts.length > 4) return undefined;
    const isRandomKey = (value: string) => {
      const substitution = parseCompleteFunction(value);
      if (substitution != null && (substitution.name === "var" || substitution.name === "env")) return isValidSubstitutionFunction(substitution.name, substitution.args);
      const values = splitTopLevelWhitespace(value);
      if (values.length === 1 && normalizedCssIdentifier(values[0]) === "auto") return true;
      if (normalizedCssIdentifier(values[0] ?? "") === "fixed") {
        if (values.length !== 2) return false;
        if (cssNumberRe.test(values[1])) return Number(values[1]) >= 0 && Number(values[1]) <= 1;
        const type = inferMathExpression(values[1], allowedIdents, allowAnyIdentifier, false);
        return type === "number" || type === "unknown";
      }
      let dashed = false;
      let elementScoped = false;
      let propertyScope = false;
      for (const item of values) {
        const normalized = normalizedCssIdentifier(item);
        if (isCssDashedIdentifier(item) && !dashed) dashed = true;
        else if (normalized === "element-scoped" && !elementScoped) elementScoped = true;
        else if ((normalized === "property-scoped" || normalized === "property-index-scoped" || (isCssCustomIdentifier(item) && normalized.startsWith("ua-"))) && !propertyScope) propertyScope = true;
        else return false;
      }
      return values.length > 0;
    };
    let values = parts;
    const firstType = inferMathExpression(parts[0], allowedIdents, allowAnyIdentifier, allowLengthPercentage);
    if (parts.length === 4 || (parts.length === 3 && firstType == null && isRandomKey(parts[0]))) {
      if (!isRandomKey(parts[0])) return undefined;
      values = parts.slice(1);
    }
    const types = inferParts(values);
    return types != null && (types.length === 2 || types.length === 3) ? commonNumericType(types, allowLengthPercentage) : undefined;
  }
  if (name === "min" || name === "max" || name === "hypot") {
    const types = inferParts(parts);
    return types == null ? undefined : commonNumericType(types, allowLengthPercentage);
  }
  if (name === "clamp") {
    if (parts.length !== 3 || normalizedCssIdentifier(parts[1]) === "none") return undefined;
    const values = parts.filter((part, index) => index === 1 || normalizedCssIdentifier(part) !== "none");
    const types = inferParts(values);
    return types == null ? undefined : commonNumericType(types, allowLengthPercentage);
  }
  if (name === "round") {
    const values = [...parts];
    if (/^(?:down|nearest|to-zero|up)$/.test(normalizedCssIdentifier(values[0] ?? ""))) values.shift();
    const types = values.length >= 1 && values.length <= 2 ? inferParts(values) : undefined;
    return types == null ? undefined : commonNumericType(types, allowLengthPercentage);
  }

  const types = inferParts(parts);
  if (types == null) return undefined;
  if (name === "sin" || name === "cos" || name === "tan") return types.length === 1 && (types[0] === "number" || types[0] === "angle" || types[0] === "unknown") ? "number" : undefined;
  if (name === "asin" || name === "acos" || name === "atan") return types.length === 1 && (types[0] === "number" || types[0] === "unknown") ? "angle" : undefined;
  if (name === "atan2") return types.length === 2 && sameNumericType(types) != null ? "angle" : undefined;
  if (name === "pow") return types.length === 2 && types.every((type) => type === "number" || type === "unknown") ? "number" : undefined;
  if (name === "sqrt" || name === "exp") return types.length === 1 && (types[0] === "number" || types[0] === "unknown") ? "number" : undefined;
  if (name === "log") return (types.length === 1 || types.length === 2) && types.every((type) => type === "number" || type === "unknown") ? "number" : undefined;
  if (name === "abs") return types.length === 1 ? types[0] : undefined;
  if (name === "sign") return types.length === 1 ? "number" : undefined;
  if (name === "mod" || name === "rem") return types.length === 2 ? commonNumericType(types, allowLengthPercentage) : undefined;
  return undefined;
}

export function inferNumericFunction(value: string, allowedIdents: ReadonlySet<string>, allowAnyIdentifier = false, allowLengthPercentage = false): CssNumericType | undefined {
  const call = parseCompleteFunction(value);
  return call == null ? undefined : inferMathFunction(call.name, call.args, allowedIdents, allowAnyIdentifier, allowLengthPercentage);
}

/** True for a syntactically valid CSS Values 5 function that must occupy the entire property value. */
export function isCssWholeValueFunction(value: string, validateCandidate: (candidate: string) => boolean = Boolean): boolean {
  const call = parseCompleteFunction(value.trim());
  if (call == null || !call.args) return false;
  if (call.name === "first-valid") return splitTopLevelCommas(call.args).every(Boolean);
  if (call.name === "toggle") {
    const candidates = splitTopLevelCommas(call.args);
    return candidates.every(Boolean) && candidates.every((candidate) => !/(?:^|[^-\w])(?:attr|calc|toggle)\s*\(/i.test(candidate) && validateCandidate(candidate));
  }
  if (call.name !== "interpolate") return false;
  const outputs = interpolationOutputs(call.args);
  if (outputs != null) return outputs.every(validateCandidate);
  const tokens = splitTopLevelWhitespace(call.args);
  const ofIndex = tokens.findIndex((token) => normalizedCssIdentifier(token) === "of");
  return ofIndex > 0 && ofIndex < tokens.length - 1;
}

/** True when a value is a typed CSS angle or a substitution whose type is resolved later. */
export function isCssAngleValue(value: string): boolean {
  if (cssAngleRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "angle" || type === "unknown";
}

/** True for a CSS angle, unitless zero, or a substitution whose type is resolved later. */
export function isCssAngleOrZeroValue(value: string): boolean {
  return (cssNumberRe.test(value) && Number(value) === 0) || isCssAngleValue(value);
}

/** True for a single CSS number/percentage or a substitution whose type is resolved later. */
export function isCssNumberOrPercentageValue(value: string): boolean {
  if (cssNumberRe.test(value) || cssPercentageRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "number" || type === "percentage" || type === "unknown";
}

/** True for a single CSS length, unitless zero, or a substitution whose type is resolved later. */
export function isCssLengthValue(value: string): boolean {
  if (cssNumberRe.test(value)) return Number(value) === 0;
  if (cssLengthPercentageRe.test(value)) return !value.endsWith("%");
  const type = inferNumericFunction(value, new Set());
  return type === "length" || type === "unknown";
}

/** True for a single CSS length-percentage, unitless zero, or a substitution whose type is resolved later. */
export function isCssLengthPercentageValue(value: string): boolean {
  if (cssNumberRe.test(value)) return Number(value) === 0;
  if (cssLengthPercentageRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set(), false, true);
  return type === "length" || type === "percentage" || type === "length-percentage" || type === "unknown";
}

/** True for a nonnegative CSS length-percentage, unitless zero, or a substitution resolved later. */
export function isNonnegativeCssLengthPercentageValue(value: string): boolean {
  if (isNegativeNumericLiteral(value)) return false;
  if (nonnegativeCssLengthPercentageRe.test(value)) return true;
  if (nonnegativeCssNumberRe.test(value)) return Number(value) === 0;
  const type = inferNumericFunction(value, new Set(), false, true);
  return type === "length" || type === "percentage" || type === "length-percentage" || type === "unknown";
}

function isNumericComponent(value: string, allowedIdents: ReadonlySet<string> = new Set(), allowAngle = false, allowNone = true, allowAnyIdentifier = false): boolean {
  const lower = normalizedCssIdentifier(value);
  if ((allowNone && lower === "none") || allowedIdents.has(lower) || cssNumberRe.test(value) || cssPercentageRe.test(value) || (allowAngle && cssAngleRe.test(value))) return true;
  const type = inferNumericFunction(value, allowedIdents, allowAnyIdentifier);
  return type === "unknown" || type === "number" || type === "percentage" || (allowAngle && type === "angle");
}

function isHueComponent(value: string, allowedIdents: ReadonlySet<string> = new Set(), allowNone = true): boolean {
  const lower = normalizedCssIdentifier(value);
  if ((allowNone && lower === "none") || allowedIdents.has(lower) || cssNumberRe.test(value) || cssAngleRe.test(value)) return true;
  const type = inferNumericFunction(value, allowedIdents);
  return type === "unknown" || type === "number" || type === "angle";
}

function splitChannels(args: string): { alpha?: string; channels: string[] } | undefined {
  const values = splitTopLevelWhitespace(args);
  const slash = values.indexOf("/");
  if (slash < 0) return { channels: values };
  if (values.lastIndexOf("/") !== slash || slash === 0 || slash !== values.length - 2) return undefined;
  return { channels: values.slice(0, slash), alpha: values[slash + 1] };
}

function isValidLegacyChannels(name: string, args: string): boolean {
  const values = splitTopLevelCommas(args);
  const isDeviceCmyk = name === "device-cmyk";
  if ((!isDeviceCmyk && values.length !== 3 && values.length !== 4) || (isDeviceCmyk && values.length !== 4)) return false;

  const isNumber = (value: string) => {
    if (cssNumberRe.test(value)) return true;
    const type = inferNumericFunction(value, new Set());
    return type === "number" || type === "unknown";
  };
  const isPercentage = (value: string) => {
    if (cssPercentageRe.test(value)) return true;
    const type = inferNumericFunction(value, new Set());
    return type === "percentage" || type === "unknown";
  };

  if (isDeviceCmyk) return values.every(isNumber);

  const alpha = values[3];
  if (alpha != null && !isNumericComponent(alpha, new Set(), false, false)) return false;
  if (name === "hsl" || name === "hsla") return isHueComponent(values[0], new Set(), false) && isPercentage(values[1]) && isPercentage(values[2]);

  const channels = values.slice(0, 3);
  return channels.every(isNumber) || channels.every(isPercentage);
}

const relativeChannelIdents: Record<string, ReadonlySet<string>> = {
  rgb: new Set(["alpha", "b", "g", "r"]),
  rgba: new Set(["alpha", "b", "g", "r"]),
  hsl: new Set(["alpha", "h", "l", "s"]),
  hsla: new Set(["alpha", "h", "l", "s"]),
  hwb: new Set(["alpha", "b", "h", "w"]),
  lab: new Set(["a", "alpha", "b", "l"]),
  lch: new Set(["alpha", "c", "h", "l"]),
  oklab: new Set(["a", "alpha", "b", "l"]),
  oklch: new Set(["alpha", "c", "h", "l"]),
  ictcp: new Set(["alpha", "ct", "cp", "i"]),
  jzazbz: new Set(["a", "alpha", "b", "j"]),
  jzczhz: new Set(["alpha", "c", "h", "j"]),
  "device-cmyk": new Set(["alpha", "c", "k", "m", "y"]),
};

const legacyColorFunctions = new Set(["rgb", "rgba", "hsl", "hsla", "device-cmyk"]);
const polarColorSpaces = new Set(["hsl", "hwb", "lch", "oklch", "jzczhz"]);

function isColorInterpolationMethod(value: string): boolean {
  const parts = splitTopLevelWhitespace(value);
  if (normalizedCssIdentifier(parts[0] ?? "") !== "in" || parts.length < 2) return false;
  const space = normalizedCssIdentifier(parts[1]);
  if (!interpolationColorSpaces.has(space) && !isCssDashedIdentifier(parts[1])) return false;
  if (parts.length === 2) return true;
  return parts.length === 4 && polarColorSpaces.has(space) && /^(?:shorter|longer|increasing|decreasing)$/.test(normalizedCssIdentifier(parts[2])) && normalizedCssIdentifier(parts[3]) === "hue";
}

function isColorMixPercentage(value: string): boolean {
  if (cssPercentageRe.test(value)) {
    const percentage = Number(value.slice(0, -1));
    return percentage >= 0 && percentage <= 100;
  }
  const type = inferNumericFunction(value, new Set());
  return type === "percentage" || type === "unknown";
}

function isValidChannelFunction(name: string, args: string): boolean {
  const commaValues = splitTopLevelCommas(args);
  if (commaValues.length > 1) return legacyColorFunctions.has(name) && isValidLegacyChannels(name, args);

  const values = splitTopLevelWhitespace(args);
  const relative = normalizedCssIdentifier(values[0] ?? "") === "from";
  if (relative && name === "device-cmyk") return false;
  if (relative && (values.length < 2 || !isCssColorValue(values[1]))) return false;
  const channels = splitChannels(values.slice(relative ? 2 : 0).join(" "));
  if (!channels) return false;

  const count = name === "device-cmyk" ? 4 : 3;
  const hueIndex = name === "hsl" || name === "hsla" || name === "hwb" ? 0 : name === "lch" || name === "oklch" || name === "jzczhz" ? 2 : -1;
  const allowedIdents = relative ? relativeChannelIdents[name] : new Set<string>();
  return channels.channels.length === count && channels.channels.every((value, index) => (index === hueIndex ? isHueComponent(value, allowedIdents) : isNumericComponent(value, allowedIdents))) && (channels.alpha == null || isNumericComponent(channels.alpha, allowedIdents));
}

function isValidColorMix(args: string): boolean {
  const values = splitTopLevelCommas(args);
  if (values.some((value) => !value)) return false;
  let start = 0;
  if (normalizedCssIdentifier(splitTopLevelWhitespace(values[0])[0] ?? "") === "in") {
    if (!isColorInterpolationMethod(values[0])) return false;
    start = 1;
  }
  if (start >= values.length) return false;

  return values.slice(start).every((value) => {
    const parts = splitTopLevelWhitespace(value);
    if (parts.length === 1) return isCssColorValue(parts[0]);
    if (parts.length !== 2) return false;
    return (isCssColorValue(parts[0]) && isColorMixPercentage(parts[1])) || (isColorMixPercentage(parts[0]) && isCssColorValue(parts[1]));
  });
}

function isValidColorLayers(args: string): boolean {
  const values = splitTopLevelCommas(args);
  if (values.some((value) => !value)) return false;
  const colors = blendModes.has(normalizedCssIdentifier(values[0] ?? "")) ? values.slice(1) : values;
  return colors.length >= 2 && colors.every((color) => isCssColorValue(color));
}

interface HdrHeadroom {
  literal?: number;
}

function parseHdrHeadroom(value: string): HdrHeadroom | undefined {
  if (cssNumberRe.test(value)) {
    const literal = Number(value);
    return literal >= 0 ? { literal } : undefined;
  }
  const type = inferNumericFunction(value, new Set());
  return type === "number" || type === "unknown" ? {} : undefined;
}

function colorHdrItemCandidates(value: string): HdrHeadroom[] {
  const parts = splitTopLevelWhitespace(value);
  if (parts.length === 1) return isCssColorValue(parts[0]) ? [{}] : [];
  if (parts.length !== 2) return [];

  const candidates: HdrHeadroom[] = [];
  const trailing = parseHdrHeadroom(parts[1]);
  if (isCssColorValue(parts[0]) && trailing != null) candidates.push(trailing);
  const leading = parseHdrHeadroom(parts[0]);
  if (leading != null && isCssColorValue(parts[1])) candidates.push(leading);
  return candidates;
}

function isValidColorFunction(call: { args: string; name: string }): boolean {
  const { args, name } = call;
  if (isValidArbitrarySubstitutionFunction(name, args)) return true;
  if (!args || !colorFunctions.has(name)) return false;
  if (name === "var" || name === "env") return isValidSubstitutionFunction(name, args);
  if (name === "color-interpolate") {
    const outputs = interpolationOutputs(args);
    return outputs?.every((color) => isCssColorValue(color)) ?? false;
  }
  if (name === "color-layers") return isValidColorLayers(args);
  if (name === "color-mix") return isValidColorMix(args);
  if (name === "light-dark") {
    const colors = splitTopLevelCommas(args);
    return colors.length === 2 && colors.every((color) => isCssColorValue(color));
  }
  if (name === "contrast-color") return splitTopLevelCommas(args).length === 1 && isCssColorValue(args);
  if (name === "color-hdr") {
    const colors = splitTopLevelCommas(args);
    if (colors.length !== 2) return false;
    const first = colorHdrItemCandidates(colors[0]);
    const second = colorHdrItemCandidates(colors[1]);
    return first.some((left) => second.some((right) => left.literal == null || right.literal == null || left.literal !== right.literal));
  }
  if (name === "alpha") {
    const values = splitTopLevelWhitespace(args);
    if (normalizedCssIdentifier(values[0] ?? "") !== "from" || values.length < 2 || !isCssColorValue(values[1])) return false;
    const rest = values.slice(2);
    return rest.length === 0 || (rest.length === 2 && rest[0] === "/" && isNumericComponent(rest[1], new Set(["alpha"])));
  }
  if (name === "color") {
    const values = splitTopLevelWhitespace(args);
    const relative = normalizedCssIdentifier(values[0] ?? "") === "from";
    if (relative && (values.length < 3 || !isCssColorValue(values[1]))) return false;
    const channels = splitChannels(values.slice(relative ? 2 : 0).join(" "));
    if (!channels || channels.channels.length < 2) return false;
    const rawSpace = channels.channels[0];
    const space = normalizedCssIdentifier(rawSpace);
    if (!predefinedColorSpaces.has(space) && !isCssDashedIdentifier(rawSpace)) return false;
    const components = channels.channels.slice(1);
    const customSpace = isCssDashedIdentifier(rawSpace);
    const expectedCount = customSpace ? components.length : 3;
    const xyzSpace = space === "xyz" || space === "xyz-d50" || space === "xyz-d65";
    const allowedIdents = relative ? (xyzSpace ? new Set(["alpha", "x", "y", "z"]) : customSpace ? new Set(["alpha"]) : new Set(["alpha", "b", "g", "r"])) : new Set<string>();
    const validComponent = (value: string) => isNumericComponent(value, allowedIdents, false, true, relative && customSpace) || (relative && customSpace && isCssIdentifier(value));
    return components.length === expectedCount && components.every(validComponent) && (channels.alpha == null || isNumericComponent(channels.alpha, allowedIdents));
  }
  return isValidChannelFunction(name, args);
}

/** True for a complete standard CSS <color> value or an unresolved substitution. */
export function isCssColorValue(value: string): boolean {
  const normalized = value.trim();
  const lower = normalizedCssIdentifier(normalized);
  if (!normalized) return false;
  if (normalized.startsWith("#")) return hexColorRe.test(normalized);
  if (lower === "currentcolor" || cssNamedColors.has(lower) || systemColors.has(lower)) return true;
  const call = parseCompleteFunction(normalized);
  if (call?.name === "attr") return isValidAttrFunctionArgs(call.args);
  if (call != null) return isValidColorFunction(call);
  return false;
}
