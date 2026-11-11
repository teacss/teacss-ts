import { mathFunctionNames } from "@teacss/core";
import { cssLengthUnits } from "./constants";
import { consumeCssEscape, consumeCssIdentifier, decodeCssIdentifier, isCssIdentifier, isCssNameCharacter, isCssWhitespace, toAsciiLowerCase } from "./css-identifier";
import { bracketTypeRe } from "./css-value-patterns";

const attrTypeNames = new Set([...cssLengthUnits, "angle", "color", "dpcm", "deg", "dpi", "dppx", "flex", "fr", "frequency", "grad", "hz", "integer", "khz", "length", "ms", "number", "percentage", "rad", "raw-string", "resolution", "s", "string", "time", "turn", "url", "x"]);

export function isBareDashedIdentifier(value: string): boolean {
  return value.length > 2 && value.startsWith("--") && isCssIdentifier(value);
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

  // The quoted hint accepts literal unmatched quotes. Its square-bracket budget
  // is independent of the CSS string that serialization will create.
  if (quoteStart >= 0) {
    for (let index = quoteStart + 1; index < value.length; index++) {
      if (value[index] === "\\") index++;
      else if (value[index] === "[") depth++;
      else if (value[index] === "]" && --depth < 0) return false;
    }
  }
  return depth === 0;
}

/**
 * Emitted declaration values must not be able to break out of their rule.
 * Shared by every path that splices caller text into a declaration: bracket
 * values and `$name|fallback` fallbacks. A top-level `!` is the importance
 * flag, which a value cannot carry.
 */
export function hasSafeDeclarationStructure(value: string): boolean {
  return topLevelBlock(value) != null;
}

/**
 * Safe as the whole value of an ordinary property: also no top-level `{}`
 * block, which would end the declaration there, and something other than
 * whitespace.
 */
function isPropertyValue(value: string): boolean {
  if (topLevelBlock(value) !== false) return false;
  for (const character of value) if (!isCssWhitespace(character)) return true;
  return false;
}

/** `undefined` when the value is not safe, otherwise whether it holds a `{}` block at its top level. */
function topLevelBlock(value: string): boolean | undefined {
  let block = false;
  const closers: string[] = [];
  let quote: string | undefined;
  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (!quote && hasIdentifierBoundary(value, index)) {
      const end = consumeCssIdentifier(value, index);
      if (end != null) {
        // Raw URL and bad-URL tokens both end at the first unescaped `)`.
        // Their contents do not open nested blocks, comments, or strings.
        // Hashes and at-keywords consume the name instead of starting a function.
        if (value[index - 1] !== "#" && value[index - 1] !== "@" && value[end] === "(" && toAsciiLowerCase(decodeCssIdentifier(value.slice(index, end))) === "url") {
          let argument = end + 1;
          while (isCssWhitespace(value[argument])) argument++;
          if (value[argument] !== '"' && value[argument] !== "'") {
            const close = consumeUnquotedUrl(value, argument);
            if (close == null) return;
            index = close - 1;
            continue;
          }
        }
        index = end - 1;
        continue;
      }
    }
    if (character === "\\") {
      // A CSS string may continue across an escaped newline.
      if (quote && /[\n\r\f]/.test(value[index + 1] ?? "")) {
        index += value[index + 1] === "\r" && value[index + 2] === "\n" ? 2 : 1;
        continue;
      }
      const end = consumeCssEscape(value, index);
      if (end == null) return;
      index = end - 1;
      continue;
    }
    if (quote) {
      if (character === quote) quote = undefined;
      else if (/[\n\r\f]/.test(character)) return;
      continue;
    }
    if (character === '"' || character === "'") quote = character;
    else if (character === "/" && value[index + 1] === "*") {
      const close = value.indexOf("*/", index + 2);
      if (close === -1) return;
      index = close + 1;
    } else if (character === "*" && value[index + 1] === "/") return;
    else if (character === "(") closers.push(")");
    else if (character === "[") closers.push("]");
    else if (character === "{") {
      block ||= closers.length === 0;
      closers.push("}");
    } else if (character === ")" || character === "]" || character === "}") {
      if (closers.pop() !== character) return;
    } else if ((character === ";" || character === "!") && closers.length === 0) return;
  }
  return quote == null && closers.length === 0 ? block : undefined;
}

function consumeUnquotedUrl(value: string, start: number): number | undefined {
  for (let index = start; index < value.length; index++) {
    if (value[index] === ")") return index + 1;
    if (value[index] === "\\") {
      const end = consumeCssEscape(value, index);
      if (end == null) return;
      index = end - 1;
    }
  }
}

function quoteCssString(value: string): string {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: CSS strings must escape control characters.
  return `"${value.replace(/[\0-\x1f\x7f"\\]/g, (character) => (character === "\0" ? "�" : character === '"' || character === "\\" ? `\\${character}` : `\\${character.charCodeAt(0).toString(16)} `))}"`;
}

/** @internal Return a plain bracket body only when decoding cannot change it and it needs no structure check. */
function decodePlainArbitraryValue(value: string): string | undefined {
  if (!value) return;
  const end = value.length - 1;
  if (end < 2 || value.charCodeAt(0) !== 91 || value.charCodeAt(end) !== 93) return;
  if (value.charCodeAt(1) === 45 && value.charCodeAt(2) === 45) return;

  let blank = true;
  for (let index = 1; index < end; index++) {
    switch (value.charCodeAt(index)) {
      case 33: // !
      case 34: // "
      case 39: // '
      case 40: // (
      case 41: // )
      case 58: // :
      case 59: // ;
      case 91: // [
      case 92: // \
      case 93: // ]
      case 95: // _
      case 96: // `
      case 123: // {
      case 125: // }
        return;
      // `/` and `*` only matter next to each other: `/*` and `*/` are comment
      // delimiters that would run past the value. Hand those to the full scan.
      case 42: // *
      case 47: // /
        if (value.charCodeAt(index + 1) === 42 || value.charCodeAt(index + 1) === 47) return;
        blank = false;
        break;
      case 9: // \t
      case 10: // \n
      case 12: // \f
      case 13: // \r
      case 32: // space
        break;
      default:
        blank = false;
    }
  }

  return blank ? undefined : value.slice(1, end);
}

function decodePlainUnderscores(value: string): string {
  let decoded = "";
  for (let index = 0; index < value.length; index++) {
    if (value[index] === "\\" && value[index + 1] === "_") {
      decoded += "_";
      index++;
    } else {
      decoded += value[index] === "_" ? " " : value[index];
    }
  }
  return decoded;
}

function isEscaped(value: string, index: number): boolean {
  let backslashes = 0;
  while (index > 0 && value[--index] === "\\") backslashes++;
  return backslashes % 2 === 1;
}

function hasIdentifierBoundary(value: string, start: number): boolean {
  if (start === 0) return true;
  const previous = value[start - 1];
  if (previous === "_" && !isEscaped(value, start - 1)) return true;
  return previous !== "\\" && !isCssNameCharacter(previous);
}

function protectIdentifierUnderscores(value: string, start: number, end: number, protectedIndexes: Set<number>): void {
  for (let index = start; index < end; index++) {
    if (value[index] === "_" && !isEscaped(value, index) && !followsHexEscape(value, index)) protectedIndexes.add(index);
  }
}

function followsHexEscape(value: string, index: number): boolean {
  let cursor = index - 1;
  let digits = 0;
  while (cursor >= 0 && digits < 6 && /[0-9a-f]/i.test(value[cursor])) {
    cursor--;
    digits++;
  }
  return digits > 0 && value[cursor] === "\\" && !isEscaped(value, cursor);
}

function lastUnescapedUnderscore(value: string, start: number, end: number): number {
  let index = value.lastIndexOf("_", end - 1);
  while (index >= start && isEscaped(value, index)) index = value.lastIndexOf("_", index - 1);
  return index;
}

function attrNameEnd(value: string, start: number, identifierEnd: number): number {
  const separator = lastUnescapedUnderscore(value, start, identifierEnd);
  if (separator < start) return identifierEnd;
  if (separator === identifierEnd - 1 && value[identifierEnd] === "%") return separator;
  const type = toAsciiLowerCase(decodeCssIdentifier(value.slice(separator + 1, identifierEnd)));
  if (attrTypeNames.has(type) || (type === "type" && value[identifierEnd] === "(")) return separator;
  return identifierEnd;
}

function isDecimalDigit(character: string | undefined): boolean {
  return character != null && character >= "0" && character <= "9";
}

function envNameEnd(value: string, start: number, identifierEnd: number): number {
  const indexedAfterIdentifier = isDecimalDigit(value[identifierEnd]) || (value[identifierEnd] === "+" && isDecimalDigit(value[identifierEnd + 1]));
  if (value[identifierEnd - 1] === "_" && !isEscaped(value, identifierEnd - 1) && indexedAfterIdentifier) return identifierEnd - 1;

  let cursor = identifierEnd;
  while (cursor > start && isDecimalDigit(value[cursor - 1])) cursor--;
  if (cursor === identifierEnd) return identifierEnd;

  let separator = identifierEnd;
  while (cursor > start && value[cursor - 1] === "_" && !isEscaped(value, cursor - 1)) {
    separator = --cursor;
    const digitsEnd = cursor;
    while (cursor > start && isDecimalDigit(value[cursor - 1])) cursor--;
    if (cursor === digitsEnd) break;
  }
  return separator;
}

interface LiteralRange {
  end: number;
  start: number;
}

const calculationPlaceholder = "--calc";

/**
 * `var(--name` names are set aside as `--calc`, binary operators after an operand
 * get spaces, and the names come back where they were; a `--calc` the author
 * wrote is left alone.
 */
function normalizeCalculation(calculation: string): string {
  // Each set-aside name with the offset of its placeholder in `masked`.
  const variables: [offset: number, name: string][] = [];
  let shortened = 0;
  const masked = calculation.replace(/var\((--.+?)[,)]/g, (variable: string, name: string, offset: number) => {
    variables.push([offset + 4 - shortened, name]);
    shortened += name.length - calculationPlaceholder.length;
    return `var(${calculationPlaceholder}${variable.at(-1)}`;
  });
  // Where each spaced operator sat in `masked`: everything after it moves two characters right.
  const operators: number[] = [];
  const spaced = masked.replace(/(-?\d*\.?\d(?!-\d.+[,)](?![^+\-/*])\D)(?:%|[a-z]+)?|\))(?!(?<=\d[eE])[+-]\d)([+\-/*])/g, (_, operand: string, operator: string, offset: number) => {
    operators.push(offset + operand.length);
    return `${operand} ${operator} `;
  });
  let restored = "";
  let copied = 0;
  let spacedBefore = 0;
  for (const [offset, name] of variables) {
    while (spacedBefore < operators.length && operators[spacedBefore] < offset) spacedBefore++;
    const start = offset + 2 * spacedBefore;
    restored += spaced.slice(copied, start) + name;
    copied = start + calculationPlaceholder.length;
  }
  return restored + spaced.slice(copied);
}

const mathFunctionSource = `(?:${[...mathFunctionNames].join("|")})\\(`;

function normalizeMathFunctions(value: string): string {
  const output: string[] = [];
  const mathFunctionRe = new RegExp(mathFunctionSource, "iy");
  let copiedUntil = 0;

  for (let index = 0; index < value.length; ) {
    if (value[index] === "\\") {
      index += 2;
      continue;
    }
    const literalEnd = nonStructuralEnd(value, index);
    if (literalEnd != null) {
      index = literalEnd;
      continue;
    }
    mathFunctionRe.lastIndex = index;
    if (!mathFunctionRe.test(value)) {
      index++;
      continue;
    }
    const matchEnd = mathFunctionRe.lastIndex;
    const end = hasIdentifierBoundary(value, index) ? findFunctionEnd(value, matchEnd) : undefined;
    if (end == null) {
      index = matchEnd;
      continue;
    }

    output.push(value.slice(copiedUntil, index), normalizeCalculation(value.slice(index, end)));
    copiedUntil = end;
    index = end;
  }

  if (copiedUntil === 0) return value;
  output.push(value.slice(copiedUntil));
  return output.join("");
}

function nonStructuralEnd(value: string, start: number): number | undefined {
  const quote = value[start];
  if (quote === '"' || quote === "'") {
    for (let index = start + 1; index < value.length; index++) {
      if (value[index] === "\\") index++;
      else if (value[index] === quote) return index + 1;
    }
    return value.length;
  }
  if (value[start] === "/" && value[start + 1] === "*") {
    const close = value.indexOf("*/", start + 2);
    return close < 0 ? value.length : close + 2;
  }
}

function skipArgumentTrivia(value: string, start: number): number {
  let index = start;
  while (index < value.length) {
    if (isCssWhitespace(value[index]) || (value[index] === "_" && !isEscaped(value, index))) {
      index++;
      continue;
    }
    if (value[index] !== "/" || value[index + 1] !== "*") return index;
    const commentEnd = nonStructuralEnd(value, index);
    if (commentEnd == null) return index;
    index = commentEnd;
  }
  return index;
}

function collectProtectedUnderscores(value: string): { indexes: ReadonlySet<number>; literals: LiteralRange[] } {
  const indexes = new Set<number>();
  const literals: LiteralRange[] = [];

  for (let index = 0; index < value.length; ) {
    const opaqueEnd = nonStructuralEnd(value, index);
    if (opaqueEnd != null) {
      index = opaqueEnd;
      continue;
    }
    const identifierEnd = consumeCssIdentifier(value, index);
    if (identifierEnd == null) {
      index++;
      continue;
    }
    if (!hasIdentifierBoundary(value, index)) {
      // `index` sits inside a name run that started earlier, and every inner
      // segment ends at the same `identifierEnd`. Only a segment followed by
      // `(` is a function call worth inspecting, so skip the run in one step
      // instead of re-consuming it from each character — that retry made a
      // value like `1px_1px_…` quadratic.
      if (value[identifierEnd] !== "(") {
        index = identifierEnd;
        continue;
      }
      const lastUnderscore = value.lastIndexOf("_", identifierEnd - 1);
      index = lastUnderscore > index ? lastUnderscore + 1 : identifierEnd;
      continue;
    }

    if (value[identifierEnd] !== "(") {
      index = identifierEnd;
      continue;
    }

    // A separating `_` is a space, so the name this `(` belongs to starts after
    // the last one in the run: `1px_var(` and `-_var(` are both `var(`. The
    // mid-name branch above already recovers this way, but a run that begins at
    // a real boundary — after `)`, `%`, or the start — never reaches it, and
    // reading the name as `_var` skips the protection below entirely.
    const separator = lastUnescapedUnderscore(value, index, identifierEnd);
    if (separator >= index) {
      index = separator + 1;
      continue;
    }

    const name = toAsciiLowerCase(decodeCssIdentifier(value.slice(index, identifierEnd)));
    if (name === "url") {
      const end = findFunctionEnd(value, identifierEnd + 1);
      if (end == null) break;
      literals.push({ start: index, end });
      index = end;
      continue;
    }

    if (name === "attr" || name === "env" || name === "var") {
      const argumentStart = skipArgumentTrivia(value, identifierEnd + 1);
      const argumentEnd = consumeCssIdentifier(value, argumentStart);
      if (argumentEnd != null) {
        const protectedEnd = name === "attr" ? attrNameEnd(value, argumentStart, argumentEnd) : name === "env" ? envNameEnd(value, argumentStart, argumentEnd) : argumentEnd;
        protectIdentifierUnderscores(value, argumentStart, protectedEnd, indexes);
      }
    }

    index = identifierEnd + 1;
  }

  return { indexes, literals };
}

/** Convert TeaCSS underscore spaces while preserving unambiguous CSS identifiers. */
function decodeUnderscores(value: string): string {
  const protectedUnderscores = collectProtectedUnderscores(value);
  let literalIndex = 0;
  let decoded = "";

  for (let index = 0; index < value.length; index++) {
    const literal = protectedUnderscores.literals[literalIndex];
    if (literal && index === literal.start) {
      decoded += value.slice(literal.start, literal.end);
      index = literal.end - 1;
      literalIndex++;
      continue;
    }
    if (value[index] === "\\" && value[index + 1] === "_") {
      decoded += "_";
      index++;
      continue;
    }
    decoded += value[index] === "_" && !protectedUnderscores.indexes.has(index) ? " " : value[index];
  }

  return decoded;
}

function findFunctionEnd(value: string, start: number): number | undefined {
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

function decode(value: string, accepts: (decoded: string) => boolean): string | undefined {
  const plain = decodePlainArbitraryValue(value);
  if (plain !== undefined) return plain;
  if (!value?.startsWith("[") || !value.endsWith("]")) return;

  const type = value.match(bracketTypeRe);
  let fragment = value.slice(type?.[0].length ?? 1, -1);
  if (!fragment || fragment === '=""') return;

  const hintedType = type?.[1] === undefined ? undefined : toAsciiLowerCase(type[1]);
  // The `quoted:` hint emits a quoted, escaped CSS string — structurally inert.
  if (hintedType === "quoted") return hasBalancedSquareBrackets(fragment) ? quoteCssString(decodePlainUnderscores(fragment)) : undefined;
  // Everything else — including the raw-text `string:` hint — lands unquoted
  // in a declaration value and must not be able to break out of it.
  if (!hasSafeDeclarationStructure(fragment)) return;
  // The literal hint keeps the fragment as text — a bare dashed identifier
  // must not be rewritten into a var() reference inside a string.
  if (hintedType === "string") {
    const decoded = decodePlainUnderscores(fragment);
    return accepts(decoded) ? decoded : undefined;
  }
  if (isBareDashedIdentifier(fragment)) fragment = `var(${fragment})`;
  const decoded = normalizeMathFunctions(decodeUnderscores(fragment));
  return accepts(decoded) ? decoded : undefined;
}

/** Decode a TeaCSS arbitrary value using the same rules as `h.bracket`. */
export function decodeArbitraryValue(value: string): string | undefined {
  return decode(value, isPropertyValue);
}

/** Decode a bracket written as the value of a custom property, which may hold a `{}` block and may be empty. */
export function decodeCustomPropertyValue(value: string): string | undefined {
  return decode(value, hasSafeDeclarationStructure);
}
