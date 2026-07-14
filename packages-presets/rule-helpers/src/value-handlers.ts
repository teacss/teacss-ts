import { escapeSelector } from "@teacss/core";
import { globalKeywords } from "./constants";
import { bracketTypeRe, numberRE, numberWithUnitRE, unitOnlyMap, unitOnlyRE } from "./regex";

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

function round(n: number) {
  return +n.toFixed(10);
}

export function numberWithUnit(str: string) {
  const match = str.match(numberWithUnitRE);
  if (!match) return;
  const [, n, unit] = match;
  const num = Number.parseFloat(n);
  if (unit && !Number.isNaN(num)) return `${round(num)}${unit}`;
}

export function auto(str: string) {
  if (str === "auto" || str === "a") return "auto";
}

export function full(str: string) {
  if (str === "full") return "100%";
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
  if (unitOnlyRE.test(str)) return `${unitOnlyMap[str]}${str}`;
  const match = str.match(numberWithUnitRE);
  if (!match) return;
  const [, n, unit] = match;
  const num = Number.parseFloat(n);
  if (!Number.isNaN(num)) {
    if (num === 0) return "0";
    return unit ? `${round(num)}${unit}` : `${round(num / 4)}rem`;
  }
}

export function px(str: string) {
  if (unitOnlyRE.test(str)) return `${unitOnlyMap[str]}${str}`;
  const match = str?.match(numberWithUnitRE);
  if (!match) return;
  const [, n, unit] = match;
  const num = Number.parseFloat(n);
  if (!Number.isNaN(num)) return unit ? `${round(num)}${unit}` : `${round(num)}px`;
}

export function number(str: string) {
  if (!numberRE.test(str)) return;
  const num = Number.parseFloat(str);
  if (!Number.isNaN(num)) return round(num);
}

export function integer(str: string) {
  if (/^-?\d+$/.test(str)) return str;
}

export function positiveInteger(str: string) {
  if (/^[1-9]\d*$/.test(str)) return str;
}

export function customIdent(str: string) {
  const keyword = str.toLowerCase();
  if (keyword === "default" || (globalKeywords as readonly string[]).includes(keyword)) return;
  if (/^(?:-?[_A-Za-z]|--[_A-Za-z])[-_A-Za-z0-9]*$/.test(str)) return str;
}

export function url(str: string) {
  if (/^url\(.+\)$/i.test(str)) return str;
}

export function percent(str: string) {
  if (cssPercentageRE.test(str)) return str;
  if (numberRE.test(str)) {
    const num = Number.parseFloat(str);
    if (!Number.isNaN(num)) return `${round(num)}%`;
  }
}

/** Resolve TeaCSS's 0–100 alpha scale while preserving authored decimal numbers. */
export function alpha(str: string) {
  if (/^\d*\.\d+$/.test(str)) return str;
  return percent(str);
}

export function fraction(str: string) {
  if (!str) return;
  if (str === "full") return "100%";
  const parts = str.split("/");
  if (parts.length !== 2) return;
  const [left, right] = parts;
  if (!cssNumberRE.test(left) || !cssNumberRE.test(right)) return;
  const denominator = Number(right);
  if (denominator === 0) return;
  const num = Number(left) / denominator;
  if (Number.isFinite(num)) {
    if (num === 0) return "0";
    return `${round(num * 100)}%`;
  }
}

function bracketWithType(str: string, requiredType?: string) {
  if (str?.startsWith("[") && str.endsWith("]")) {
    let base: string | undefined;
    let hintedType: string | undefined;

    const match = str.match(bracketTypeRe);
    if (!match) {
      base = str.slice(1, -1);
    } else {
      if (!requiredType) hintedType = match[1];
      base = str.slice(match[0].length, -1);
    }

    if (!base) return;

    // test/preset-attributify.test.ts > fixture5
    if (base === '=""') return;

    if (isBareDashedIdentifier(base)) base = `var(${base})`;

    if (!hasBalancedSquareBrackets(base)) return;

    switch (hintedType) {
      case "string":
        return base.replace(/(^|[^\\])_/g, "$1 ").replace(/\\_/g, "_");

      case "quoted":
        return base
          .replace(/(^|[^\\])_/g, "$1 ")
          .replace(/\\_/g, "_")
          .replace(/(["\\])/g, "\\$1")
          .replace(/^(.+)$/, '"$1"');
    }

    return base
      .replace(/(url\(.*?\))/g, (v) => v.replace(/_/g, "\\_"))
      .replace(/(^|[^\\])_/g, "$1 ")
      .replace(/\\_/g, "_")
      .replace(/(?:calc|clamp|max|min)\((.*)/g, (match) => {
        const vars: string[] = [];
        return match
          .replace(/var\((--.+?)[,)]/g, (match, g1) => {
            vars.push(g1);
            return match.replace(g1, "--calc");
          })
          .replace(/(-?\d*\.?\d(?!-\d.+[,)](?![^+\-/*])\D)(?:%|[a-z]+)?|\))([+\-/*])/g, "$1 $2 ")
          .replace(/--calc/g, () => vars.shift()!);
      });
  }
}

function hasBalancedSquareBrackets(value: string): boolean {
  let depth = 0;
  let quote: string | undefined;
  let quoteStart = -1;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) {
        quote = undefined;
        quoteStart = -1;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      quoteStart = i;
    } else if (ch === "\\") i++;
    else if (ch === "[") depth++;
    else if (ch === "]" && --depth < 0) return false;
  }

  // Preserve the old brackets-only behavior for malformed, unterminated strings:
  // replay that one trailing region instead of rejecting unrelated `quoted:` data.
  if (quoteStart >= 0) {
    for (let i = quoteStart + 1; i < value.length; i++) {
      if (value[i] === "\\") i++;
      else if (value[i] === "[") depth++;
      else if (value[i] === "]" && --depth < 0) return false;
    }
  }
  return depth === 0;
}

function isBareDashedIdentifier(value: string): boolean {
  if (!value.startsWith("--") || value.length === 2) return false;

  for (let index = 2; index < value.length; index++) {
    const character = value[index];
    if (character === "-" || character === "_" || /[a-z0-9]/i.test(character) || character.charCodeAt(0) >= 0x80) continue;
    if (character !== "\\" || index + 1 >= value.length || /[\n\r\f]/.test(value[index + 1])) return false;

    index++;
    if (!/[0-9a-f]/i.test(value[index])) continue;
    let digits = 1;
    while (digits < 6 && /[0-9a-f]/i.test(value[index + 1] ?? "")) {
      index++;
      digits++;
    }
    if (/\s/.test(value[index + 1] ?? "")) index++;
  }

  return true;
}

export function spacing(str: string) {
  const v = fraction(str) || number(str);
  if (v == null) return;
  const n = String(v).endsWith("%") ? Number(String(v).slice(0, -1)) / 100 : Number(v);
  return n === 0 ? "0" : `calc(var(--spacing) * ${n})`;
}

export function bracket(str: string) {
  return bracketWithType(str);
}

export function bracketOfColor(str: string) {
  return bracketWithType(str, "color");
}

export function bracketOfLength(str: string) {
  return bracketWithType(str, "length");
}

export function bracketOfPosition(str: string) {
  return bracketWithType(str, "position");
}

export function cssvar(str: string) {
  if (!/^\$[^\s'"`;{}]/.test(str)) return;
  const body = str.slice(1);
  const fallbackSeparator = body.indexOf("|");
  const name = fallbackSeparator === -1 ? body : body.slice(0, fallbackSeparator);
  const defaultValue = fallbackSeparator === -1 ? undefined : body.slice(fallbackSeparator + 1);

  if (!name || /[,\s'"`;{}]/.test(name)) return;
  if (fallbackSeparator !== -1 && !defaultValue) return;

  return `var(--${escapeSelector(name)}${defaultValue ? `, ${defaultValue}` : ""})`;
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
  if ((globalKeywords as readonly string[]).includes(str)) return str;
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
