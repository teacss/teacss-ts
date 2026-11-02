import { defineArrayAppend as appendOwn } from "./array-internal";
import { consumeBalanced, consumeIdentifier, decodeIdentifier, isValidPseudoClassSequence, skipComments } from "./utils/selector-target";

/** A token's conditions name a pseudo-element chain no selector can end with. */
export class TooManyPseudoElementsError extends Error {
  constructor(found: number) {
    super(`[Teacss] a token may use at most one pseudo-element, found ${found}`);
  }
}

const LEGACY_PSEUDO_ELEMENTS = new Set(["before", "after", "first-line", "first-letter"]);

function isLegacyPseudoElement(value: string, index: number): boolean {
  const token = pseudoElementName(value, index);
  return token !== undefined && LEGACY_PSEUDO_ELEMENTS.has(token.name);
}

function scanTopLevelPseudoElements(value: string, visit: (index: number) => boolean): void {
  let brackets = 0;
  let parentheses = 0;
  let quote: string | undefined;

  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
    } else if (char === "\\") {
      index++;
    } else if (char === "/" && value[index + 1] === "*") {
      const commentEnd = value.indexOf("*/", index + 2);
      if (commentEnd === -1) return;
      index = commentEnd + 1;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "[") {
      brackets++;
    } else if (char === "]") {
      if (brackets > 0) brackets--;
    } else if (char === "(") {
      parentheses++;
    } else if (char === ")") {
      if (parentheses > 0) parentheses--;
    } else if (char === ":" && brackets === 0 && parentheses === 0) {
      const next = skipComments(value, index + 1);
      if (value[next] === ":") {
        if (visit(index)) return;
        index = next;
      } else if (isLegacyPseudoElement(value, index) && visit(index)) {
        return;
      }
    }
  }
}

export function findTopLevelPseudoElement(value: string): number {
  let found = -1;
  scanTopLevelPseudoElements(value, (index) => {
    found = index;
    return true;
  });
  return found;
}

/**
 * Whether every top-level pseudo-element in `value` starts a CSS identifier.
 * Missing or invalid names would emit a selector the browser drops whole.
 * An unrecognized name still counts as named — vendor-prefixed
 * pseudo-elements such as `::-webkit-scrollbar` are legitimate.
 */
export function hasNamedTopLevelPseudoElements(value: string): boolean {
  let named = true;
  scanTopLevelPseudoElements(value, (index) => {
    if (pseudoElementName(value, index)) return false;
    named = false;
    return true;
  });
  return named;
}

/**
 * Only pseudo-classes may follow the last top-level pseudo-element; a selector
 * list holding `::before.x` or `::before[x]` is dropped whole.
 */
export function hasPseudoClassTail(value: string): boolean {
  let last = -1;
  scanTopLevelPseudoElements(value, (index) => {
    last = index;
    return false;
  });
  const token = last === -1 ? undefined : pseudoElementName(value, last);
  if (!token) return true;
  let end = token.end;
  if (value[end] === "(") {
    const close = consumeBalanced(value, end, "(", ")");
    if (close === undefined) return false;
    end = close;
  }
  const tail = value.slice(end);
  return skipComments(tail, 0) === tail.length || isValidPseudoClassSequence(tail);
}

/** Whether a selector may end with these pseudo-elements, written one after another. */
export function isPseudoElementChain(value: string): boolean {
  return countTopLevelPseudoElements(value) <= 1 || isSupportedTopLevelPseudoElementChain(value);
}

export function countTopLevelPseudoElements(value: string): number {
  let count = 0;
  scanTopLevelPseudoElements(value, () => {
    count++;
    return false;
  });
  return count;
}

function pseudoElementName(value: string, index: number): { end: number; name: string } | undefined {
  let cursor = skipComments(value, index + 1);
  if (value[cursor] === ":") cursor = skipComments(value, cursor + 1);

  const end = consumeIdentifier(value, cursor);
  if (end === undefined) return;
  // Decode only for identity checks; selectors retain their authored spelling.
  const name = decodeIdentifier(value.slice(cursor, end));
  // An escape that decodes to a non-name character (`\"` left by markup inside a JS or JSON
  // string) names no pseudo-element a browser knows, and one unknown pseudo-element drops the
  // whole selector list it is merged into. Valid escapes such as `be\66ore` still count.
  if (![...name].every((char) => /[A-Za-z0-9_-]/.test(char) || char.codePointAt(0)! > 0x7f)) return;
  return { end, name: name.toLowerCase() };
}

function nonEmptyFunctionalArgument(value: string, open: number, before: number, allowPseudoClasses: boolean): boolean {
  let depth = 0;
  let quote: string | undefined;
  for (let index = open; index < before; index++) {
    const char = value[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === "\\") {
      index++;
    } else if (char === "/" && value[index + 1] === "*") {
      const commentEnd = value.indexOf("*/", index + 2);
      if (commentEnd === -1 || commentEnd >= before) return false;
      index = commentEnd + 1;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "(") {
      depth++;
    } else if (char === ")") {
      depth--;
      if (depth === 0) {
        const argument = value.slice(open + 1, index).replaceAll(/\/\*[\s\S]*?\*\//g, "");
        const gap = value.slice(index + 1, before);
        // Non-ASCII spaces can be identifiers, but no whitespace can separate
        // chained pseudo-elements. Only comments or permitted part states fit.
        const emptyGap = skipComments(gap, 0) === gap.length;
        return /[^ \t\n\r\f]/.test(argument) && (emptyGap || (allowPseudoClasses && isValidPseudoClassSequence(gap)));
      }
      if (depth < 0) return false;
    }
  }
  return false;
}

/**
 * CSS permits one tree-abiding pseudo-element after `::part()` / `::slotted()`.
 * Treat that validated chain as one styled pseudo-element contribution while
 * continuing to reject unrelated chains such as `::before::after`.
 */
export function isSupportedTopLevelPseudoElementChain(value: string): boolean {
  const tokens: Array<{ end: number; index: number; name: string }> = [];
  let count = 0;
  let invalidName = false;
  scanTopLevelPseudoElements(value, (index) => {
    count++;
    const token = pseudoElementName(value, index);
    if (token) appendOwn(tokens, { ...token, index });
    else invalidName = true;
    return count > 2;
  });
  if (count <= 1) return true;
  if (invalidName || count !== 2 || tokens.length !== 2) return false;

  const [sourceToken, targetToken] = tokens;
  const source = sourceToken.name;
  const target = targetToken.name;
  if (source !== "part" && source !== "slotted") return false;
  if (value[skipComments(value, sourceToken.index + 1)] !== ":" || value[sourceToken.end] !== "(") return false;
  if (!nonEmptyFunctionalArgument(value, sourceToken.end, targetToken.index, source === "part")) return false;
  if (target === "before" || target === "after" || target === "marker" || target === "placeholder" || target === "file-selector-button") return true;
  return source === "part" && (target === "first-line" || target === "first-letter");
}
