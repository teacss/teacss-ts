/**
 * Literal regions — `()` and `[]`.
 *
 * Inside `()` (a CSS function) and `[]` (an arbitrary value / selector), characters
 * are taken literally and operators do not participate in symbol parsing — they only
 * act at depth 0 in the token and condition parsers. This module turns the
 * *contents* of those regions into their final CSS form:
 *
 * - `()` = CSS function: `_` stays literal (`var(--my_var)`), and `calc` / `clamp` /
 *   `min` / `max` operators get surrounding spaces the engine fills in.
 * - `[]` = arbitrary value / selector: `_` means a space, `\_` means a literal
 *   underscore (`|` is NOT used for spaces). `_` inside a nested `()` stays literal.
 *
 * These are pure string utilities, consistent with `parseClassToken` and the
 * condition parser. They do not resolve rules, theme, or bracket *type hints*
 * (`[color:red]` etc.) — that interpretation belongs to the rule/preset layer.
 */

import { appendOwnArrayValue, attachedBracketRanges } from "./literal-internal";

function splitOnWhitespace(input: string): string[] {
  const tokens = input.split(/\s+/);
  if (tokens[0] === "") tokens.shift();
  if (tokens.at(-1) === "") tokens.pop();
  return tokens;
}

/**
 * Split a class list on whitespace outside attached `[]` literal regions.
 *
 * Unlike the source extractor, this does not treat quotes, semicolons, braces,
 * or backticks as delimiters. It is for already-isolated class-list surfaces
 * such as shortcuts, `cn()`, and `@apply`.
 */
export function splitClassTokens(input: string): string[] {
  if (!input.includes("[")) return splitOnWhitespace(input);
  const ranges = attachedBracketRanges(input);
  if (ranges.length === 0) return splitOnWhitespace(input);
  const tokens: string[] = [];
  let rangeIndex = 0;
  let start = -1;

  for (let index = 0; index < input.length; index++) {
    const range = ranges[rangeIndex];
    if (range && index === range.start) {
      if (start < 0) start = index;
      index = range.end - 1;
      rangeIndex++;
      continue;
    }
    if (/\s/.test(input[index])) {
      if (start >= 0) appendOwnArrayValue(tokens, input.slice(start, index));
      start = -1;
    } else if (start < 0) {
      start = index;
    }
  }
  if (start >= 0) appendOwnArrayValue(tokens, input.slice(start));
  return tokens;
}

/**
 * Expand `_` to a space inside an arbitrary `[]` region.
 *
 * - `\_` → a literal underscore.
 * - `_` at paren depth 0 → a space.
 * - `_` inside `(…)` → kept literal (so `var(--my_var)` survives).
 */
export function expandUnderscores(content: string): string {
  let out = "";
  let parenDepth = 0;
  let quote: string | undefined;
  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    if (ch === "\\" && content[i + 1] === "_") {
      out += "_"; // escaped underscore → literal
      i++;
      continue;
    }
    if (quote) {
      if (ch === "\\" && i + 1 < content.length) {
        out += ch + content[++i];
      } else {
        if (ch === quote) quote = undefined;
        out += ch === "_" && parenDepth === 0 ? " " : ch;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === "(") {
      parenDepth++;
    } else if (ch === ")") {
      if (parenDepth > 0) parenDepth--;
    }
    if (ch === "_" && parenDepth === 0) {
      out += " ";
      continue;
    }
    out += ch;
  }
  return out;
}

const mathFunctionNames = new Set(["calc", "clamp", "max", "min"]);

interface FunctionStart {
  name: string;
  open: number;
}

function isCssIdentifierCodeUnit(char: string | undefined): boolean {
  if (char == null) return false;
  return char === "\\" || /[-_a-zA-Z0-9]/.test(char) || char.charCodeAt(0) >= 0x80;
}

function functionStartAt(value: string, index: number): FunctionStart | undefined {
  if (index > 0 && isCssIdentifierCodeUnit(value[index - 1])) return;
  if (!/[-_a-zA-Z]/.test(value[index])) return;
  let open = index + 1;
  while (/[-_a-zA-Z0-9]/.test(value[open] ?? "")) open++;
  return value[open] === "(" ? { name: value.slice(index, open), open } : undefined;
}

function matchingParen(value: string, open: number): number | undefined {
  let depth = 1;
  let quote: string | undefined;
  for (let index = open + 1; index < value.length; index++) {
    const char = value[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === "\\") {
      index++;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "/" && value[index + 1] === "*") {
      const close = value.indexOf("*/", index + 2);
      if (close < 0) return;
      index = close + 1;
      continue;
    }
    if (char === "(") depth++;
    else if (char === ")" && --depth === 0) return index;
  }
}

function copyQuotedOrComment(value: string, index: number): number | undefined {
  const char = value[index];
  if (char === '"' || char === "'") {
    for (let end = index + 1; end < value.length; end++) {
      if (value[end] === "\\") end++;
      else if (value[end] === char) return end + 1;
    }
    return value.length;
  }
  if (char === "/" && value[index + 1] === "*") {
    const close = value.indexOf("*/", index + 2);
    return close < 0 ? value.length : close + 2;
  }
}

function hasNumericOperandBefore(value: string): boolean {
  let trimmed = value.trimEnd();
  while (trimmed.endsWith("*/")) {
    const commentStart = trimmed.lastIndexOf("/*");
    if (commentStart < 0) break;
    trimmed = trimmed.slice(0, commentStart).trimEnd();
  }
  if (trimmed.endsWith(")")) return true;
  if (/(?:^|[\s,(+\-*/])(?:e|pi|nan|-?infinity)$/i.test(trimmed)) return true;
  const match = /[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?(?:%|[a-z]+)?$/i.exec(trimmed);
  if (match == null) return false;
  const start = match.index;
  return start === 0 || /[\s,(+\-*/]/.test(trimmed[start - 1]);
}

function isExponentSign(value: string, index: number, output: string): boolean {
  if ((value[index] !== "+" && value[index] !== "-") || !/\d/.test(value[index + 1] ?? "")) return false;
  return /(?:^|[^-_a-zA-Z0-9.])(?:\d+(?:\.\d*)?|\.\d+)[eE]$/.test(output.trimEnd());
}

function spaceMathBody(value: string): string {
  let output = "";
  for (let index = 0; index < value.length; ) {
    const protectedEnd = copyQuotedOrComment(value, index);
    if (protectedEnd != null) {
      output += value.slice(index, protectedEnd);
      index = protectedEnd;
      continue;
    }

    const fn = functionStartAt(value, index);
    if (fn != null) {
      const close = matchingParen(value, fn.open);
      if (close == null) {
        output += value.slice(index);
        break;
      }
      if (fn.name.toLowerCase() === "url") {
        output += value.slice(index, close + 1);
      } else if (mathFunctionNames.has(fn.name.toLowerCase())) {
        output += `${fn.name}(${spaceMathBody(value.slice(fn.open + 1, close))})`;
      } else {
        output += fn.name;
        index = fn.open;
        continue;
      }
      index = close + 1;
      continue;
    }

    const char = value[index];
    const operator = char === "+" || char === "-" || char === "*" || char === "/";
    const commentStart = char === "/" && value[index + 1] === "*";
    if (operator && !commentStart && !isExponentSign(value, index, output) && hasNumericOperandBefore(output)) {
      if (!/\s/.test(output.at(-1) ?? "")) output += " ";
      output += char;
      if (!/\s/.test(value[index + 1] ?? "")) output += " ";
    } else {
      output += char;
    }
    index++;
  }
  return output;
}

/**
 * Add surrounding spaces to `+ - * /` operators inside balanced `calc()` /
 * `clamp()` / `min()` / `max()` functions without rewriting adjacent values,
 * quoted text, URLs, custom-property names, or numeric exponent signs.
 */
export function spaceCalcOperators(str: string): string {
  let output = "";
  for (let index = 0; index < str.length; ) {
    const protectedEnd = copyQuotedOrComment(str, index);
    if (protectedEnd != null) {
      output += str.slice(index, protectedEnd);
      index = protectedEnd;
      continue;
    }

    const fn = functionStartAt(str, index);
    if (fn == null) {
      output += str[index++];
      continue;
    }
    const close = matchingParen(str, fn.open);
    if (close == null) {
      output += str.slice(index);
      break;
    }
    if (fn.name.toLowerCase() === "url") {
      output += str.slice(index, close + 1);
      index = close + 1;
      continue;
    }
    if (!mathFunctionNames.has(fn.name.toLowerCase())) {
      output += fn.name;
      index = fn.open;
      continue;
    }
    output += `${fn.name}(${spaceMathBody(str.slice(fn.open + 1, close))})`;
    index = close + 1;
  }
  return output;
}

/** True when `value` is a single `[…]` arbitrary region. */
export function isArbitrary(value: string): boolean {
  return value.length >= 2 && value[0] === "[" && value[value.length - 1] === "]";
}

export interface NormalizeArbitraryOptions {
  /**
   * Apply `calc` / `clamp` / `min` / `max` operator spacing.
   * @default true
   */
  calc?: boolean;
}

/**
 * Normalize a value's literal regions to final CSS.
 *
 * - A `[…]` arbitrary value has its brackets stripped and underscores expanded
 *   (`_`→space, `\_`→`_`, `_` inside `()` kept).
 * - `calc` / `clamp` / `min` / `max` operators get spacing (in both arbitrary and
 *   raw function values).
 * - A raw value (no brackets) keeps `_` literal — only `[]` uses `_` for spaces.
 *
 * Bracket *type hints* (`[color:red]`, `[length:4px]`) are intentionally not
 * interpreted here; that is the rule/preset layer's job.
 *
 * @example normalizeArbitraryValue("[1px_solid_red]") // "1px solid red"
 * @example normalizeArbitraryValue("calc(100%-1rem)") // "calc(100% - 1rem)"
 * @example normalizeArbitraryValue("var(--my_var)")   // "var(--my_var)"
 */
export function normalizeArbitraryValue(value: string, options: NormalizeArbitraryOptions = {}): string {
  const { calc = true } = options;
  let out = value;
  if (isArbitrary(out)) out = expandUnderscores(out.slice(1, -1));
  if (calc) out = spaceCalcOperators(out);
  return out;
}
