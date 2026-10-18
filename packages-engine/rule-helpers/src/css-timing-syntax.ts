import { cssNumberRe, cssPercentageRe, inferNumericFunction } from "./css-numeric-syntax";
import { isCssVariableSubstitutionValue } from "./css-substitution-syntax";
import { splitTopLevelCommas, splitTopLevelWhitespace } from "./css-syntax";
import { normalizedCssIdentifier, parseCompleteFunction } from "./css-value-tokenizer";

const cssEasingKeywords = new Set(["linear", "ease", "ease-in", "ease-out", "ease-in-out", "step-start", "step-end"]);

export function isCssTimeValue(value: string): boolean {
  if (/^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?(?:ms|s)$/i.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "time" || type === "unknown";
}

function isCssNumberValue(value: string): boolean {
  if (cssNumberRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "number" || type === "unknown";
}

function isCssPercentageValue(value: string): boolean {
  if (cssPercentageRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "percentage" || type === "unknown";
}

// Only discard trivia at argument boundaries: comments must not join tokens
// (1/**/0 is not 10), or supply whitespace required by calc() operators.
function trimEasingTrivia(value: string): string {
  return value.replace(/^(?:[ \t\n\r\f]|\/\*(?:[^*]|\*(?!\/))*\*\/)+|(?:[ \t\n\r\f]|\/\*(?:[^*]|\*(?!\/))*\*\/)+$/g, "");
}

function easingFunctionArguments(value: string, name: string): string | undefined {
  const call = parseCompleteFunction(value);
  return call?.name === name ? call.args : undefined;
}

function isCubicBezier(value: string): boolean {
  const args = easingFunctionArguments(value, "cubic-bezier");
  if (args == null) return false;
  const components = splitTopLevelCommas(args).map(trimEasingTrivia);
  if (components.length === 1 && isCssVariableSubstitutionValue(components[0])) return true;
  if (components.length !== 4 || components.some((component) => !isCssNumberValue(component))) return false;
  return [components[0], components[2]].every((component) => !cssNumberRe.test(component) || (Number(component) >= 0 && Number(component) <= 1));
}

function isSteps(value: string): boolean {
  const args = easingFunctionArguments(value, "steps");
  if (args == null) return false;
  const components = splitTopLevelCommas(args).map(trimEasingTrivia);
  if (components.length < 1 || components.length > 2) return false;
  const count = components[0];
  const position = normalizedCssIdentifier(components[1] ?? "end");
  const positions = new Set(["jump-start", "jump-end", "jump-none", "jump-both", "start", "end"]);
  if (!positions.has(position) && !isCssVariableSubstitutionValue(components[1] ?? "")) return false;
  if (cssNumberRe.test(count)) return /^[+-]?\d+$/.test(count) && Number(count) >= (position === "jump-none" ? 2 : 1);
  // Numeric functions round/clamp in their CSS context, unlike literals.
  // https://drafts.csswg.org/css-values-4/#numeric-functions
  const type = inferNumericFunction(count, new Set());
  return type === "number" || type === "unknown";
}

function isLinear(value: string): boolean {
  const args = easingFunctionArguments(value, "linear");
  if (args == null) return false;
  const stops = splitTopLevelCommas(args);
  // The editor's draft permits one stop; validation does not imply browser support.
  // https://drafts.csswg.org/css-easing-2/#linear-easing-function-output
  return (
    stops.length > 0 &&
    stops.every((stop) => {
      const components = splitTopLevelWhitespace(stop);
      if (components.length < 1 || components.length > 3) return false;
      // The percentage group stays together, but CSS's && allows it on either side.
      return (isCssNumberValue(components[0]) && components.slice(1).every(isCssPercentageValue)) || (isCssNumberValue(components.at(-1)!) && components.slice(0, -1).every(isCssPercentageValue));
    })
  );
}

export function isCssEasingValue(value: string): boolean {
  const items = splitTopLevelCommas(value).map(trimEasingTrivia);
  return items.length > 0 && items.every((item) => cssEasingKeywords.has(normalizedCssIdentifier(item)) || isCubicBezier(item) || isSteps(item) || isLinear(item) || inferNumericFunction(item, new Set()) === "unknown");
}
