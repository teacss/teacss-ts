import { cssNumberRe, cssPercentageRe, inferNumericFunction } from "./css-numeric-syntax";
import { splitTopLevelCommas, splitTopLevelWhitespace } from "./css-syntax";
import { normalizedCssIdentifier } from "./css-value-tokenizer";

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

// CSS function names and keywords are ASCII case-insensitive.
function easingFunctionArguments(value: string, name: string): string | undefined {
  const prefix = `${name}(`;
  return value.slice(0, prefix.length).toLowerCase() === prefix && value.endsWith(")") ? value.slice(prefix.length, -1) : undefined;
}

function isCubicBezier(value: string): boolean {
  const args = easingFunctionArguments(value, "cubic-bezier");
  if (args == null) return false;
  const components = splitTopLevelCommas(args);
  if (components.length !== 4 || components.some((component) => !isCssNumberValue(component))) return false;
  return [components[0], components[2]].every((component) => !cssNumberRe.test(component) || (Number(component) >= 0 && Number(component) <= 1));
}

function isSteps(value: string): boolean {
  const args = easingFunctionArguments(value, "steps");
  if (args == null) return false;
  const components = splitTopLevelCommas(args);
  if (components.length < 1 || components.length > 2) return false;
  const count = components[0];
  const position = normalizedCssIdentifier(components[1] ?? "end");
  const positions = new Set(["jump-start", "jump-end", "jump-none", "jump-both", "start", "end"]);
  if (!positions.has(position)) return false;
  if (cssNumberRe.test(count)) return /^[+-]?\d+$/.test(count) && Number(count) >= (position === "jump-none" ? 2 : 1);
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
  const items = splitTopLevelCommas(value);
  return items.length > 0 && items.every((item) => cssEasingKeywords.has(normalizedCssIdentifier(item)) || isCubicBezier(item) || isSteps(item) || isLinear(item) || inferNumericFunction(item, new Set()) === "unknown");
}
