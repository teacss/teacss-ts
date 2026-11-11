import { consumeCssName, decodeCssIdentifier, toAsciiLowerCase } from "../css-identifier";
import { findClosingParenthesis, splitTopLevelCommas } from "../css-syntax";
import { inferNumericFunction } from "../css-value-syntax";

const mathFunctions = new Set(["calc", "min", "max", "clamp", "round", "mod", "rem", "abs", "sign", "pow", "sqrt", "hypot", "log", "exp", "sin", "cos", "tan", "asin", "acos", "atan", "atan2"]);
const trivia = /^(?:[ \t\n\r\f]|\/\*(?:[^*]|\*(?!\/))*\*\/)+|(?:[ \t\n\r\f]|\/\*(?:[^*]|\*(?!\/))*\*\/)+$/g;

function clampCoordinate(argument: string): string {
  const value = argument.replace(trivia, "");
  const end = consumeCssName(value, 0);
  const name = toAsciiLowerCase(decodeCssIdentifier(value.slice(0, end)));
  // var()/env() substitute tokens; wrapping them could make an invalid literal
  // valid. Only math results have the implicit range we are making explicit.
  if (value[end] !== "(" || !mathFunctions.has(name) || findClosingParenthesis(value, end) !== value.length - 1) return argument;
  const type = inferNumericFunction(value, new Set());
  // Authored CSS may use math the preset validator does not understand (for
  // example comments inside calc). Keep those tokens intact inside the guard;
  // this does not turn invalid math or a dimensional result into a number.
  if (type != null && type !== "number" && type !== "unknown") return argument;
  if (name === "clamp") {
    const bounds = splitTopLevelCommas(value.slice(end + 1, -1));
    if (bounds.length === 3 && bounds[0] === "0" && bounds[2] === "1") return argument;
  }
  return `clamp(0,${argument},1)`;
}

/**
 * Make the implicit range of calculated Bézier x coordinates explicit before
 * Lightning CSS 1.33 folds them into literals without range checking. This is
 * also safe through repeated optimizer passes. Never clamp literal x or y.
 */
export function prepareEasingOutput(value: string): string {
  if (!/bezier|\\/i.test(value)) return value;
  const chunks: string[] = [];
  let start = 0;
  for (let index = 0; index < value.length; ) {
    if (value[index] === "/" && value[index + 1] === "*") {
      const close = value.indexOf("*/", index + 2);
      index = close < 0 ? value.length : close + 2;
      continue;
    }
    if (value[index] === '"' || value[index] === "'") {
      const quote = value[index++];
      while (index < value.length && value[index] !== quote) index += value[index] === "\\" ? 2 : 1;
      index++;
      continue;
    }
    const end = consumeCssName(value, index);
    if (end === index) {
      index++;
      continue;
    }
    const name = toAsciiLowerCase(decodeCssIdentifier(value.slice(index, end)));
    if (value[end] === "(") {
      const close = findClosingParenthesis(value, end);
      if (close == null) break;
      if (name === "cubic-bezier") {
        const args = splitTopLevelCommas(value.slice(end + 1, close));
        if (args.length === 4) {
          const x1 = clampCoordinate(args[0]);
          const x2 = clampCoordinate(args[2]);
          if (x1 !== args[0] || x2 !== args[2]) {
            chunks.push(value.slice(start, end + 1), `${x1},${args[1]},${x2},${args[3]})`);
            start = close + 1;
          }
        }
      }
      // Traverse substitution fallbacks for easing values. Other functions may
      // contain query tokens (for example if(style(...)))
      // whose spelling must survive; Lightning CSS leaves them unparsed too.
      index = name === "var" || name === "env" ? end + 1 : close + 1;
    } else index = end;
  }
  return chunks.length ? chunks.join("") + value.slice(start) : value;
}
