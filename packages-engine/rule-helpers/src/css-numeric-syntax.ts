import { cssLengthPercentageUnitRESource, cssLengthUnitRESource } from "./constants";
import { consumeCssIdentifier, isCssWhitespace, toAsciiLowerCase } from "./css-identifier";
import { interpolationOutputs, isValidArbitrarySubstitutionFunction, isValidAttrFunctionArgs, isValidSubstitutionFunction } from "./css-substitution-syntax";
import { findClosingParenthesis, splitTopLevelCommas, splitTopLevelWhitespace } from "./css-syntax";
import { isCssCustomIdentifier, isCssDashedIdentifier, normalizedCssIdentifier, parseCompleteFunction } from "./css-value-tokenizer";

const numericFunctions = new Set(["abs", "acos", "asin", "atan", "atan2", "attr", "calc", "calc-interpolate", "calc-mix", "clamp", "cos", "env", "exp", "hypot", "log", "max", "min", "mod", "pow", "progress", "random", "rem", "round", "sibling-count", "sibling-index", "sign", "sin", "sqrt", "tan", "var"]);
export const cssNumberRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/i;
export const nonnegativeCssNumberRe = /^\+?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/i;
export const cssPercentageRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?%$/i;
export const cssAngleRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?(?:deg|grad|rad|turn)$/i;
export const cssLengthPercentageRe = new RegExp(`^[+-]?(?:\\d+|\\d*\\.\\d+)(?:e[+-]?\\d+)?${cssLengthPercentageUnitRESource}$`, "i");
export const cssLengthPercentageWithOptionalUnitRe = new RegExp(`^([+-]?(?:\\d+|\\d*\\.\\d+)(?:e[+-]?\\d+)?)(${cssLengthPercentageUnitRESource})?$`, "i");
export const nonnegativeCssLengthPercentageRe = new RegExp(`^\\+?(?:\\d+|\\d*\\.\\d+)(?:e[+-]?\\d+)?${cssLengthPercentageUnitRESource}$`, "i");
export const simpleCssLengthPercentageRe = new RegExp(`^-?(?:\\d+(?:\\.\\d+)?|\\.\\d+)${cssLengthPercentageUnitRESource}$`, "i");

/** True only for an explicit negative numeric literal; math functions keep CSS's computed-value clamping behavior. */
export function isNegativeNumericLiteral(value: string): boolean {
  const candidate = value.trim();
  return (cssNumberRe.test(candidate) || cssLengthPercentageRe.test(candidate)) && Number.parseFloat(candidate) < 0;
}

export function hasDefiniteNegativeComponent(value: string): boolean {
  return splitTopLevelWhitespace(value).some(isNegativeNumericLiteral);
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
  if (leftDimension == null || rightDimension == null) return;
  const exponents = { ...leftDimension.exponents };
  for (const [key, exponent] of Object.entries(rightDimension.exponents) as [keyof typeof exponents, number][]) exponents[key] = (exponents[key] ?? 0) + exponent;
  return collapseNumericDimension({ exponents, percentHint: combinePercentHints(leftDimension.percentHint, rightDimension.percentHint) });
}

function divideNumericTypes(left: CssNumericType, right: CssNumericType, allowLengthPercentage: boolean): CssNumericType | undefined {
  if (left === "unknown" || right === "unknown") return "unknown";
  const leftDimension = numericDimension(left, allowLengthPercentage);
  const rightDimension = numericDimension(right, allowLengthPercentage);
  if (leftDimension == null || rightDimension == null) return;
  const exponents = { ...leftDimension.exponents };
  for (const [key, exponent] of Object.entries(rightDimension.exponents) as [keyof typeof exponents, number][]) exponents[key] = (exponents[key] ?? 0) - exponent;
  return collapseNumericDimension({ exponents, percentHint: combinePercentHints(leftDimension.percentHint, rightDimension.percentHint) });
}

function commonNumericType(types: CssNumericType[], allowLengthPercentage = false): CssNumericType | undefined {
  if (types.length === 0) return;
  return types.reduce<CssNumericType | undefined>((combined, type) => (combined == null ? undefined : addNumericTypes(combined, type, allowLengthPercentage)), types[0]);
}

function sameNumericType(types: CssNumericType[]): CssNumericType | undefined {
  const known = types.filter((type) => type !== "unknown");
  if (known.length === 0) return types.length > 0 ? "unknown" : undefined;
  return known.slice(1).reduce<CssNumericType | undefined>((combined, type) => (combined == null ? undefined : addNumericTypes(combined, type)), known[0]);
}

function inferAttrType(args: string): CssNumericType | undefined {
  if (!isValidAttrFunctionArgs(args)) return;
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
  const syntax = toAsciiLowerCase(call.args.replace(/\s+/g, ""));
  if (syntax === "<number>" || syntax === "<integer>") return "number";
  if (syntax === "<percentage>") return "percentage";
  if (/^<(?:angle|flex|frequency|length|resolution|time)>$/.test(syntax)) return syntax.slice(1, -1) as CssBaseDimension;
  if (syntax === "<length-percentage>") return "length-percentage";
  return "unknown";
}

/** How deep a value's math and color functions may nest; a deeper value resolves to nothing. */
const MAX_VALUE_NESTING = 64;
let valueNesting = 0;

/** One level of a recursive value parser: `undefined` at the limit, so one token cannot exhaust the stack. */
export function withinValueNesting<T>(parse: () => T): T | undefined {
  if (valueNesting === MAX_VALUE_NESTING) return;
  valueNesting++;
  try {
    return parse();
  } finally {
    valueNesting--;
  }
}

function inferMathExpression(value: string, allowedIdents: ReadonlySet<string>, allowAnyIdentifier: boolean, allowLengthPercentage = false): CssNumericType | undefined {
  let index = 0;

  const skipWhitespace = () => {
    while (isCssWhitespace(value[index])) index++;
  };

  const parsePrimary = (): CssNumericType | undefined => withinValueNesting(readPrimary);

  const readPrimary = (): CssNumericType | undefined => {
    skipWhitespace();
    const char = value[index];
    if (char === "(") {
      index++;
      const type = parseSum();
      skipWhitespace();
      if (type == null || value[index] !== ")") return;
      index++;
      return type;
    }

    const number = value.slice(index).match(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?/i)?.[0];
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
    if (identEnd == null) return;
    const rawName = value.slice(index, index + identEnd);
    const name = normalizedCssIdentifier(rawName);
    index += identEnd;
    if (value[index] === "(") {
      const close = findClosingParenthesis(value, index);
      if (close == null) return;
      const args = value.slice(index + 1, close).trim();
      index = close + 1;
      return inferMathFunction(name, args, allowedIdents, allowAnyIdentifier, allowLengthPercentage);
    }
    if (calcConstants.has(name)) return "number";
    if (allowedIdents.has(name) || (allowAnyIdentifier && isCssCustomIdentifier(rawName))) return "number";
  };

  const parseProduct = (): CssNumericType | undefined => {
    let type = parsePrimary();
    if (type == null) return;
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
      if (right == null) return;
      type = operator === "*" ? multiplyNumericTypes(type, right, allowLengthPercentage) : divideNumericTypes(type, right, allowLengthPercentage);
      if (type == null) return;
    }
  };

  const parseSum = (): CssNumericType | undefined => {
    let type = parseProduct();
    if (type == null) return;
    while (true) {
      const whitespaceStart = index;
      skipWhitespace();
      const hasLeadingWhitespace = index > whitespaceStart;
      const operator = value[index];
      if (operator !== "+" && operator !== "-") return type;
      if (!hasLeadingWhitespace) return;
      index++;
      const afterOperator = index;
      skipWhitespace();
      if (index === afterOperator) return;
      const right = parseProduct();
      if (right == null) return;
      type = addNumericTypes(type, right, allowLengthPercentage);
      if (type == null) return;
    }
  };

  const result = parseSum();
  skipWhitespace();
  return result != null && index === value.length ? result : undefined;
}

/**
 * The math functions whose result follows only from their argument count and
 * argument types — no per-function argument grammar. Kept as data so the rule
 * for each one reads at a glance and a new function is one row.
 *
 * `accepts` lists the argument types allowed ("unknown" stands in for a
 * substitution whose type cannot be resolved statically); `sameType` demands
 * every argument share one type; `result` is either the produced type, the
 * first argument's type, or the combination of all of them.
 */
interface PlainNumericSignature {
  arity: readonly number[];
  accepts?: ReadonlySet<CssNumericType>;
  sameType?: true;
  result: CssNumericType | "argument" | "combined";
}

const numberArgument: ReadonlySet<CssNumericType> = new Set(["number", "unknown"]);
const numberOrAngleArgument: ReadonlySet<CssNumericType> = new Set(["angle", "number", "unknown"]);

const plainNumericSignatures = new Map<string, PlainNumericSignature>([
  ["sin", { arity: [1], accepts: numberOrAngleArgument, result: "number" }],
  ["cos", { arity: [1], accepts: numberOrAngleArgument, result: "number" }],
  ["tan", { arity: [1], accepts: numberOrAngleArgument, result: "number" }],
  ["asin", { arity: [1], accepts: numberArgument, result: "angle" }],
  ["acos", { arity: [1], accepts: numberArgument, result: "angle" }],
  ["atan", { arity: [1], accepts: numberArgument, result: "angle" }],
  ["atan2", { arity: [2], sameType: true, result: "angle" }],
  ["pow", { arity: [2], accepts: numberArgument, result: "number" }],
  ["sqrt", { arity: [1], accepts: numberArgument, result: "number" }],
  ["exp", { arity: [1], accepts: numberArgument, result: "number" }],
  ["log", { arity: [1, 2], accepts: numberArgument, result: "number" }],
  ["abs", { arity: [1], result: "argument" }],
  ["sign", { arity: [1], result: "number" }],
  ["mod", { arity: [2], result: "combined" }],
  ["rem", { arity: [2], result: "combined" }],
]);

function inferMathFunction(name: string, args: string, allowedIdents: ReadonlySet<string>, allowAnyIdentifier = false, allowLengthPercentage = false): CssNumericType | undefined {
  if (name === "sibling-count" || name === "sibling-index") return args ? undefined : "number";
  if (isValidArbitrarySubstitutionFunction(name, args)) return "unknown";
  if (!args) return;
  if (name === "var" || name === "env") return isValidSubstitutionFunction(name, args) ? "unknown" : undefined;
  if (name === "attr") return inferAttrType(args);
  if (!numericFunctions.has(name)) return;

  const parts = splitTopLevelCommas(args);
  const inferParts = (values: string[]) => {
    if (values.some((part) => !part)) return;
    const types = values.map((part) => inferMathExpression(part, allowedIdents, allowAnyIdentifier, allowLengthPercentage));
    return types.some((type) => type == null) ? undefined : (types as CssNumericType[]);
  };

  if (name === "calc") {
    return parts.length === 1 ? inferMathExpression(args, allowedIdents, allowAnyIdentifier, allowLengthPercentage) : undefined;
  }
  if (name === "progress") {
    if (parts.length !== 3) return;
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
      if (weight == null || tokens.length < 2) return;
      const weightType = inferMathExpression(weight, allowedIdents, allowAnyIdentifier, false);
      if (cssPercentageRe.test(weight)) {
        const percentage = Number(weight.slice(0, -1));
        if (percentage < 0 || percentage > 100) return;
      } else if (weightType !== "percentage" && weightType !== "unknown") {
        return;
      }
      const value = part.slice(0, part.length - weight.length).trim();
      return inferMathExpression(value, allowedIdents, allowAnyIdentifier, allowLengthPercentage);
    });
    return types.some((type) => type == null) ? undefined : commonNumericType(types as CssNumericType[], allowLengthPercentage);
  }
  if (name === "calc-interpolate") {
    const outputs = interpolationOutputs(args);
    const types = outputs == null ? undefined : inferParts(outputs);
    return types == null ? undefined : commonNumericType(types, allowLengthPercentage);
  }
  if (name === "random") {
    if (parts.length < 2 || parts.length > 4) return;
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
      if (!isRandomKey(parts[0])) return;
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
    if (parts.length !== 3 || normalizedCssIdentifier(parts[1]) === "none") return;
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
  if (types == null) return;
  const signature = plainNumericSignatures.get(name);
  if (!signature) return;
  if (!signature.arity.includes(types.length)) return;
  if (signature.accepts && types.some((type) => !signature.accepts!.has(type))) return;
  if (signature.sameType && sameNumericType(types) == null) return;
  if (signature.result === "argument") return types[0];
  if (signature.result === "combined") return commonNumericType(types, allowLengthPercentage);
  return signature.result;
}

export function inferNumericFunction(value: string, allowedIdents: ReadonlySet<string>, allowAnyIdentifier = false, allowLengthPercentage = false): CssNumericType | undefined {
  const call = parseCompleteFunction(value);
  return call == null ? undefined : inferMathFunction(call.name, call.args, allowedIdents, allowAnyIdentifier, allowLengthPercentage);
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
