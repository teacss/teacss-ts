/**
 * Structural validation for the target selector of a `@>li` / `@_p` / `@+span`
 * condition.
 *
 * Core keeps the target verbatim so state written on the target survives
 * (`@>li:hover`), which means whatever the class carries is what reaches the
 * stylesheet. Text that cannot begin a compound selector — `@_5` produced the
 * selector `.…\@_5 5` — makes the browser drop the whole rule, so the token
 * must not match in the first place.
 *
 * This is CSS *syntax*, not preset vocabulary: it accepts one complex selector
 * built from compounds and the three combinators a class token can spell. It
 * deliberately does not know which type names, pseudo-classes, or attributes
 * exist — that is the preset's business.
 */

const COMBINATORS = new Set([">", "+", "~"]);

function isNameCharacter(character: string | undefined): boolean {
  if (character === undefined) return false;
  const code = character.charCodeAt(0);
  return (code >= 97 && code <= 122) || (code >= 65 && code <= 90) || (code >= 48 && code <= 57) || character === "-" || character === "_" || code >= 0x80;
}

function isIdentifierStartCharacter(character: string | undefined): boolean {
  if (character === undefined) return false;
  const code = character.charCodeAt(0);
  return (code >= 97 && code <= 122) || (code >= 65 && code <= 90) || character === "_" || code >= 0x80;
}

/**
 * CSS Syntax §4.3.9 "would start an identifier". A leading `-` only does so
 * before another `-`, an identifier-start character, or an escape: on its own it
 * is a delim, and `-5` tokenizes as a number. Accepting those emitted targets
 * such as `> -` and `-5`, which is the same dead-rule failure this module exists
 * to stop — `@_5` was already rejected while `@_-5` was not.
 */
function startsIdentifier(value: string, index: number): boolean {
  const character = value[index];
  if (character === "-") {
    const next = value[index + 1];
    return next === "-" || next === "\\" || isIdentifierStartCharacter(next);
  }
  return isIdentifierStartCharacter(character);
}

/** Consume one non-string CSS escape, including a hex escape's whitespace terminator. */
export function consumeSelectorEscape(value: string, start: number): number | undefined {
  const escaped = /^(?:[\da-f]{1,6}(?:\r\n|[ \t\n\r\f])?|[^\n\r\f])/i.exec(value.slice(start + 1));
  return escaped ? start + 1 + escaped[0].length : undefined;
}

/** Consume a possibly escaped identifier, returning the index after it. */
export function consumeIdentifier(value: string, start: number): number | undefined {
  let index = start;
  if (value[index] !== "\\" && !startsIdentifier(value, index)) return;

  while (index < value.length) {
    if (value[index] === "\\") {
      const end = consumeSelectorEscape(value, index);
      if (end === undefined) return;
      index = end;
      continue;
    }
    if (!isNameCharacter(value[index])) break;
    index++;
  }
  return index > start ? index : undefined;
}

/** Decode identifier data for identity checks, never to reparse it as CSS syntax. */
export function decodeIdentifier(value: string): string {
  return value.replace(/\\([\da-f]{1,6})(?:\r\n|[ \t\n\r\f])?|\\([^\n\r\f])/gi, (_, hex: string | undefined, escaped: string) => {
    if (!hex) return escaped;
    const code = Number.parseInt(hex, 16);
    return String.fromCodePoint(code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff) ? 0xfffd : code);
  });
}

/** Internal quoted-string scanner; callers have already checked the opening quote. */
export function consumeSelectorString(value: string, start: number): number | undefined {
  const quote = value[start];
  for (let index = start + 1; index < value.length; index++) {
    const character = value[index];
    if (character === quote) return index + 1;
    if (character === "\\") {
      // Consume one bounded escape, never backtrack across the entire string.
      // Hex escapes allow one CSS whitespace terminator; CRLF counts as one.
      const escaped = /^(?:[\da-f]{1,6}(?:\r\n|[ \t\n\r\f])?|\r\n|[\s\S])/i.exec(value.slice(index + 1));
      if (!escaped) return;
      index += escaped[0].length;
    } else if (/[\n\r\f]/.test(character)) return;
  }
}

/** Consume a balanced `(…)` or `[…]` region, returning the index after it. */
export function consumeBalanced(value: string, start: number, open: string, close: string): number | undefined {
  if (value[start] !== open) return;
  let depth = 0;
  for (let index = start; index < value.length; index++) {
    const character = value[index];
    if (character === "\\") {
      const end = consumeSelectorEscape(value, index);
      if (end === undefined) return;
      index = end - 1;
    } else if (character === "/" && value[index + 1] === "*") {
      const end = value.indexOf("*/", index + 2);
      if (end === -1) return;
      index = end + 1;
    } else if (character === '"' || character === "'") {
      const end = consumeSelectorString(value, index);
      if (end === undefined) return;
      index = end - 1;
    } else if (character === open) depth++;
    else if (character === close && --depth === 0) return index + 1;
  }
}

/**
 * Skip complete CSS comments without treating them as whitespace or joining
 * surrounding tokens. An unterminated comment is not skippable
 * and leaves the index untouched so the caller rejects it.
 */
export function skipComments(value: string, start: number): number {
  let index = start;
  while (value[index] === "/" && value[index + 1] === "*") {
    const close = value.indexOf("*/", index + 2);
    if (close === -1) return index;
    index = close + 2;
  }
  return index;
}

/** Consume a pseudo-class after its colon, without joining tokens across comments. */
function consumePseudoClass(value: string, start: number): number | undefined {
  const name = consumeIdentifier(value, skipComments(value, start + 1));
  if (name === undefined) return;
  return value[name] === "(" ? consumeBalanced(value, name, "(", ")") : name;
}

/** Consume one compound selector, returning the index after it. */
function consumeCompound(value: string, start: number): number | undefined {
  let index = skipComments(value, start);
  const bodyStart = index;
  // `*|` and `|` need no `@namespace`; a named prefix is undeclared, as in `@[…]`.
  const local = value[index] === "|" ? index + 1 : value[index] === "*" && value[index + 1] === "|" ? index + 2 : undefined;
  if (local !== undefined) {
    const end = value[local] === "*" ? local + 1 : consumeIdentifier(value, local);
    if (end === undefined) return;
    index = end;
  } else if (value[index] === "*" && !(value[index + 1] === "/" && index > start)) index++;
  else {
    const type = consumeIdentifier(value, index);
    if (type !== undefined) index = type;
  }

  let parts = index > bodyStart ? 1 : 0;
  while (index < value.length) {
    const skipped = skipComments(value, index);
    if (skipped !== index) {
      index = skipped;
      continue;
    }
    const character = value[index];
    if (character === "." || character === "#") {
      // `.` and the name are separate tokens; `#name` must remain one hash token.
      const name = consumeIdentifier(value, character === "." ? skipComments(value, index + 1) : index + 1);
      if (name === undefined) return;
      index = name;
    } else if (character === "[") {
      const end = consumeBalanced(value, index, "[", "]");
      // Only CSS whitespace is empty here; NBSP can be an attribute name.
      if (end === undefined || !/[^ \t\n\r\f]/.test(value.slice(index + 1, end - 1).replace(/\/\*[\s\S]*?\*\//g, ""))) return;
      index = end;
    } else if (character === ":") {
      // A pseudo-element is split off before validation; a lone `:` here is a
      // pseudo-class, optionally functional.
      const end = consumePseudoClass(value, index);
      if (end === undefined) return;
      index = end;
    } else break;
    parts++;
  }
  return parts > 0 ? index : undefined;
}

/** Internal structural check for pseudo-classes following an exposed part. */
export function isValidPseudoClassSequence(value: string): boolean {
  let index = skipComments(value, 0);
  if (index === value.length) return false;
  while (index < value.length) {
    if (value[index] !== ":") return false;
    const end = consumePseudoClass(value, index);
    if (end === undefined) return false;
    index = skipComments(value, end);
  }
  return true;
}

/** True when `target` is one complex selector that can begin a compound. */
export function isValidTargetSelector(target: string): boolean {
  if (!target) return false;
  let index = 0;
  for (;;) {
    const end = consumeCompound(target, index);
    if (end === undefined) return false;
    index = skipComments(target, end);
    if (index === target.length) return true;
    if (!COMBINATORS.has(target[index])) return false;
    index = skipComments(target, index + 1);
    if (index === target.length) return false;
  }
}
