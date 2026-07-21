import { bracketTypeRe } from "./regex";

export function isBareDashedIdentifier(value: string): boolean {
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

function hasBalancedSquareBrackets(value: string): boolean {
  let depth = 0;
  let quote: string | undefined;
  let quoteStart = -1;
  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (quote) {
      if (character === "\\") index++;
      else if (character === quote) {
        quote = undefined;
        quoteStart = -1;
      }
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      quoteStart = index;
    } else if (character === "\\") index++;
    else if (character === "[") depth++;
    else if (character === "]" && --depth < 0) return false;
  }

  // Preserve the old brackets-only behavior for malformed, unterminated strings:
  // replay that one trailing region instead of rejecting unrelated `quoted:` data.
  if (quoteStart >= 0) {
    for (let index = quoteStart + 1; index < value.length; index++) {
      if (value[index] === "\\") index++;
      else if (value[index] === "[") depth++;
      else if (value[index] === "]" && --depth < 0) return false;
    }
  }
  return depth === 0;
}

/** @internal Return a plain bracket body only when decoding cannot change it. */
function decodePlainArbitraryValue(value: string): string | undefined {
  if (!value) return;
  const end = value.length - 1;
  if (end < 2 || value.charCodeAt(0) !== 91 || value.charCodeAt(end) !== 93) return;
  if (value.charCodeAt(1) === 45 && value.charCodeAt(2) === 45) return;

  for (let index = 1; index < end; index++) {
    switch (value.charCodeAt(index)) {
      case 34: // "
      case 39: // '
      case 40: // (
      case 41: // )
      case 58: // :
      case 91: // [
      case 92: // \
      case 93: // ]
      case 95: // _
      case 96: // `
        return;
    }
  }

  return value.slice(1, end);
}

function decodePlainUnderscores(value: string): string {
  return value.replace(/(^|[^\\])_/g, "$1 ").replace(/\\_/g, "_");
}

/** Convert TeaCSS underscore spaces while keeping complete url() contents literal. */
function decodeUnderscores(value: string): string {
  const output: string[] = [];
  let plainStart = 0;
  const urlFunctionRe = /url\(/gi;

  let match: RegExpExecArray | null;
  while ((match = urlFunctionRe.exec(value)) !== null) {
    const urlStart = match.index;

    output.push(decodePlainUnderscores(value.slice(plainStart, urlStart)));
    const urlEnd = findUrlEnd(value, urlStart + 4);
    if (urlEnd === undefined) {
      output.push(decodePlainUnderscores(value.slice(urlStart)));
      return output.join("");
    }

    output.push(value.slice(urlStart, urlEnd));
    plainStart = urlEnd;
    urlFunctionRe.lastIndex = urlEnd;
  }

  output.push(decodePlainUnderscores(value.slice(plainStart)));
  return output.join("");
}

function findUrlEnd(value: string, start: number): number | undefined {
  let depth = 1;
  let quote: string | undefined;

  for (let index = start; index < value.length; index++) {
    const character = value[index];
    if (character === "\\") {
      index++;
      continue;
    }
    if (quote) {
      if (character === quote) quote = undefined;
    } else if (character === '"' || character === "'") quote = character;
    else if (character === "(") depth++;
    else if (character === ")" && --depth === 0) return index + 1;
  }
}

function decode(value: string, useTypeHint: boolean): string | undefined {
  const plain = decodePlainArbitraryValue(value);
  if (plain !== undefined) return plain;
  if (!value?.startsWith("[") || !value.endsWith("]")) return;

  const type = value.match(bracketTypeRe);
  let fragment = value.slice(type?.[0].length ?? 1, -1);
  if (!fragment || fragment === '=""' || !hasBalancedSquareBrackets(fragment)) return;

  if (isBareDashedIdentifier(fragment)) fragment = `var(${fragment})`;
  const hintedType = useTypeHint ? type?.[1] : undefined;
  if (hintedType === "string") return fragment.replace(/(^|[^\\])_/g, "$1 ").replace(/\\_/g, "_");
  if (hintedType === "quoted")
    return `"${fragment
      .replace(/(^|[^\\])_/g, "$1 ")
      .replace(/\\_/g, "_")
      .replace(/(["\\])/g, "\\$1")}"`;

  return decodeUnderscores(fragment).replace(/(?:calc|clamp|max|min)\((.*)/g, (calculation) => {
    const variables: string[] = [];
    return calculation
      .replace(/var\((--.+?)[,)]/g, (variable, name) => {
        variables.push(name);
        return variable.replace(name, "--calc");
      })
      .replace(/(-?\d*\.?\d(?!-\d.+[,)](?![^+\-/*])\D)(?:%|[a-z]+)?|\))([+\-/*])/g, "$1 $2 ")
      .replace(/--calc/g, () => variables.shift()!);
  });
}

/** Decode a TeaCSS arbitrary value using the same rules as `h.bracket`. */
export function decodeArbitraryValue(value: string): string | undefined {
  return decode(value, true);
}

/** @internal Decode a bracket value while treating a type hint as plain content metadata. */
export function decodeArbitraryValueWithoutTypeHint(value: string): string | undefined {
  return decode(value, false);
}
