import { isValidPseudoClassSequence } from "./utils/selector-target";

const LEGACY_PSEUDO_ELEMENTS = [":before", ":after", ":first-line", ":first-letter"] as const;

function isIdentifierContinuation(char: string | undefined): boolean {
  if (!char) return false;
  const codePoint = char.codePointAt(0);
  return char === "-" || char === "_" || char === "\\" || (codePoint !== undefined && ((codePoint >= 48 && codePoint <= 57) || (codePoint >= 65 && codePoint <= 90) || (codePoint >= 97 && codePoint <= 122) || codePoint >= 0x80));
}

function isLegacyPseudoElement(value: string, index: number): boolean {
  for (const pseudoElement of LEGACY_PSEUDO_ELEMENTS) {
    if (value.slice(index, index + pseudoElement.length).toLowerCase() === pseudoElement && !isIdentifierContinuation(value[index + pseudoElement.length])) return true;
  }
  return false;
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
      if (value[index + 1] === ":") {
        if (visit(index)) return;
        index++;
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
 * Whether every top-level pseudo-element in `value` names something. A bare
 * `::`, or one followed only by a comment, would emit a selector the browser
 * drops whole. An unrecognized name still counts as named — vendor-prefixed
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

export function countTopLevelPseudoElements(value: string): number {
  let count = 0;
  scanTopLevelPseudoElements(value, () => {
    count++;
    return false;
  });
  return count;
}

function pseudoElementName(value: string, index: number): { end: number; name: string } | undefined {
  let cursor = index + (value[index + 1] === ":" ? 2 : 1);
  while (value[cursor] === "/" && value[cursor + 1] === "*") {
    const commentEnd = value.indexOf("*/", cursor + 2);
    if (commentEnd === -1) return;
    cursor = commentEnd + 2;
  }

  const start = cursor;
  while (/[a-z0-9_-]/i.test(value[cursor] ?? "")) cursor++;
  return cursor === start ? undefined : { end: cursor, name: value.slice(start, cursor).toLowerCase() };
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
        const argument = value
          .slice(open + 1, index)
          .replaceAll(/\/\*[\s\S]*?\*\//g, "")
          .trim();
        const gap = value.slice(index + 1, before).trim();
        const emptyGap = gap.replaceAll(/\/\*[\s\S]*?\*\//g, "").trim().length === 0;
        return argument.length > 0 && (emptyGap || (allowPseudoClasses && isValidPseudoClassSequence(gap)));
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
    if (token) tokens.push({ ...token, index });
    else invalidName = true;
    return count > 2;
  });
  if (count <= 1) return true;
  if (invalidName || count !== 2 || tokens.length !== 2) return false;

  const [sourceToken, targetToken] = tokens;
  const source = sourceToken.name;
  const target = targetToken.name;
  if (source !== "part" && source !== "slotted") return false;
  if (value[sourceToken.index + 1] !== ":" || value[sourceToken.end] !== "(") return false;
  if (!nonEmptyFunctionalArgument(value, sourceToken.end, targetToken.index, source === "part")) return false;
  if (target === "before" || target === "after" || target === "marker" || target === "placeholder" || target === "file-selector-button") return true;
  return source === "part" && (target === "first-line" || target === "first-letter");
}
