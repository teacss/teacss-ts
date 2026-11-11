import { escapeSelector, parseClassToken } from "@teacss/core";
import { decodeArbitraryValue, hasSafeDeclarationStructure } from "./arbitrary-value";
import { globalKeywords } from "./constants";
import { isCompleteCssFunction } from "./css-function";
import { decodeCssIdentifier, isCssIdentifier, toAsciiLowerCase } from "./css-identifier";
import { numberRE, numberWithUnitRE, unitOnlyMap, unitOnlyRE } from "./css-value-patterns";

const globalKeywordSet = new Set<string>(globalKeywords);
const cssNumberSource = String.raw`[+-]?(?:\d+|\d*\.\d+)(?:[eE][+-]?\d+)?`;
const cssNumberRE = new RegExp(`^${cssNumberSource}$`);
const cssPercentageRE = new RegExp(`^${cssNumberSource}%$`);
const cssTimeRE = new RegExp(`^(${cssNumberSource})(s|ms)?$`, "i");
const cssAngleRE = new RegExp(`^(${cssNumberSource})(deg|rad|grad|turn)?$`, "i");

// Not all, but covers most high frequency attributes
const cssProps = [
  // basic props
  "color",
  "border-color",
  "background-color",
  "outline-color",
  "text-decoration-color",
  "flex-grow",
  "flex",
  "flex-shrink",
  "caret-color",
  "font",
  "gap",
  "opacity",
  "visibility",
  "z-index",
  "font-weight",
  "zoom",
  "text-shadow",
  "transform",
  "box-shadow",
  "border",

  // positions
  "background-position",
  "left",
  "right",
  "top",
  "bottom",
  "object-position",

  // sizes
  "max-height",
  "min-height",
  "max-width",
  "min-width",
  "height",
  "width",
  "border-width",
  "margin",
  "padding",
  "outline-width",
  "outline-offset",
  "font-size",
  "line-height",
  "text-indent",
  "vertical-align",
  "border-spacing",
  "letter-spacing",
  "word-spacing",

  // enhances
  "stroke",
  "filter",
  "backdrop-filter",
  "fill",
  "mask",
  "mask-size",
  "mask-border",
  "clip-path",
  "clip",
  "border-radius",
];

export function round(n: number) {
  return +n.toFixed(10);
}

export function numberWithUnit(str: string) {
  const match = str.match(numberWithUnitRE);
  if (!match) return;
  const [, n, unit] = match;
  const num = Number.parseFloat(n);
  if (unit && Number.isFinite(num)) return `${round(num)}${unit}`;
}

export function auto(str: string) {
  if (str === "auto") return "auto";
}

export function empty(str: string) {
  if (str === "empty") return '""';
}

export function square(str: string) {
  if (str === "square") return "1/1";
}

export function video(str: string) {
  if (str === "video") return "16/9";
}

export function rem(str: string) {
  if (!str) return;
  if (unitOnlyRE.test(str)) return `${unitOnlyMap[str.toLowerCase()]}${str}`;
  const match = str.match(numberWithUnitRE);
  if (!match) return;
  const [, n, unit] = match;
  const num = Number.parseFloat(n);
  if (Number.isFinite(num)) {
    if (num === 0) return "0";
    return unit ? `${round(num)}${unit}` : `${round(num / 4)}rem`;
  }
}

export function px(str: string) {
  if (unitOnlyRE.test(str)) return `${unitOnlyMap[str.toLowerCase()]}${str}`;
  const match = str?.match(numberWithUnitRE);
  if (!match) return;
  const [, n, unit] = match;
  const num = Number.parseFloat(n);
  if (Number.isFinite(num)) return unit ? `${round(num)}${unit}` : `${round(num)}px`;
}

export function number(str: string) {
  if (!numberRE.test(str)) return;
  const num = Number.parseFloat(str);
  if (Number.isFinite(num)) return round(num);
}

export function integer(str: string) {
  if (/^-?\d+$/.test(str)) return str;
}

export function positiveInteger(str: string) {
  if (/^[1-9]\d*$/.test(str)) return str;
}

export function customIdent(str: string) {
  if (!isCssIdentifier(str)) return;
  const keyword = toAsciiLowerCase(decodeCssIdentifier(str));
  if (keyword === "default" || globalKeywordSet.has(keyword)) return;
  return str;
}

export function url(str: string) {
  if (str.length > 5 && isCompleteCssFunction(str, "url", true)) return str;
}

export function percent(str: string) {
  if (cssPercentageRE.test(str)) return str;
  if (numberRE.test(str)) {
    const num = Number.parseFloat(str);
    if (Number.isFinite(num)) return `${round(num)}%`;
  }
}

/** Resolve TeaCSS's 0–100 alpha scale while preserving authored decimal numbers. */
export function alpha(str: string) {
  if (/^\d*\.\d+$/.test(str)) return str;
  return percent(str);
}

export function fraction(str: string) {
  if (!str) return;
  const separator = str.indexOf("/");
  if (separator <= 0 || separator !== str.lastIndexOf("/") || separator === str.length - 1) return;
  const left = str.slice(0, separator);
  const right = str.slice(separator + 1);
  if (!cssNumberRE.test(left) || !cssNumberRE.test(right)) return;
  const denominator = Number(right);
  if (denominator === 0) return;
  const num = Number(left) / denominator;
  if (Number.isFinite(num * 100)) {
    if (num === 0) return "0";
    return `${round(num * 100)}%`;
  }
}

// Fractions are percentages of the containing block, never spacing multipliers:
// they resolve through `fraction` where the property accepts a percentage, and
// stay unmatched where it does not.
export function spacing(str: string) {
  const n = number(str);
  if (n == null) return;
  return Number(n) === 0 ? "0" : `calc(var(--spacing) * ${n})`;
}

export function bracket(str: string) {
  return decodeArbitraryValue(str);
}

export function cssvar(str: string): string | undefined {
  const names: string[] = [];
  let rest = str;
  let defaultValue: string | undefined;
  // A fallback that is itself a `$var` token chains into nested `var()` fallbacks,
  // so `$a|$b|2px` gives `var(--a, var(--b, 2px))`. The chain is walked in a loop:
  // its depth is author input and must not cost stack. A `$`-prefixed fallback
  // that fails to resolve rejects the whole token rather than leaking a literal
  // `$` into the emitted CSS.
  for (;;) {
    if (!/^\$[^\s'"`;{}]/.test(rest)) return;
    const body = rest.slice(1);
    const fallbackSeparator = body.indexOf("|");
    const name = fallbackSeparator === -1 ? body : body.slice(0, fallbackSeparator);
    const fallback = fallbackSeparator === -1 ? undefined : body.slice(fallbackSeparator + 1);

    // `@` starts the condition axis, so a name may not contain one: without this
    // an unresolved condition (`rd:$a@_5`) is absorbed into the variable name and
    // emits a rule for a property that can never resolve. Exotic names keep the
    // bracket escape hatch (`[var(--a\\@b)]`).
    if (!name || /[,@\s'"`;{}]/.test(name)) return;
    if (fallbackSeparator !== -1 && !fallback) return;
    names.push(name);

    if (fallback?.startsWith("$")) {
      rest = fallback;
      continue;
    }
    // The fallback is spliced straight into `var(…, …)`, so it gets the same
    // structural guard as a bracket value: no unbalanced `(`/`)`/`{`/`}`, no
    // top-level `;`, no comment delimiter.
    if (fallback != null && !hasSafeDeclarationStructure(fallback)) return;
    // A depth-0 `@` starts the condition axis. Only an unresolved condition reaches
    // here, and it must leave the token unmatched rather than join the fallback.
    if (fallback != null && parseClassToken(fallback).conditions.length) return;
    defaultValue = fallback;
    break;
  }

  const variables = names.map((name) => `var(--${escapeSelector(name)}`).join(", ");
  return `${variables}${defaultValue ? `, ${defaultValue}` : ""}${")".repeat(names.length)}`;
}

export function time(str: string) {
  const match = str.match(cssTimeRE);
  if (!match) return;
  const [, n, unit] = match;
  const num = Number(n);
  if (Number.isFinite(num)) {
    if (num === 0 && !unit) return "0s";
    return unit ? `${round(num)}${unit}` : `${round(num)}ms`;
  }
}

export function degree(str: string) {
  const match = str.match(cssAngleRE);
  if (!match) return;
  const [, n, unit] = match;
  const num = Number(n);
  if (Number.isFinite(num)) {
    if (num === 0 && !unit) return "0";
    return unit ? `${round(num)}${unit}` : `${round(num)}deg`;
  }
}

export function global(str: string) {
  if (globalKeywordSet.has(str)) return str;
}

export function properties(str: string) {
  if (str.split(",").every((prop) => cssProps.includes(prop))) return str;
}

export function position(str: string) {
  if (["top", "left", "right", "bottom", "center"].includes(str)) return str;
}

export function placement(str: string) {
  if (["top", "bottom", "left", "right", "center", "top-left", "top-right", "bottom-left", "bottom-right"].includes(str)) return str;
}

export function none(str: string) {
  if (str === "none") return "none";
}

export function zero(str: string) {
  if (str === "none" || str === "zero") return "0";
}
