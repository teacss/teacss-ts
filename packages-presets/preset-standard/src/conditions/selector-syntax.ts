import { consumeCssEscape, consumeCssIdentifier, consumeCssName, decodeCssIdentifier, isCssWhitespace } from "@teacss/rule-helpers";
import { findClosingParenthesis, splitTopLevelCommas } from "@teacss/rule-helpers/css-syntax";

interface CompoundResult {
  end: number;
  pseudoElement: boolean;
}

interface PseudoResult {
  end: number;
  name: string;
  pseudoElement: boolean;
}

const MAX_SELECTOR_NESTING = 32;

type NthToken =
  | { end: number; kind: "delim"; start: number; value: string }
  | { end: number; kind: "dimension"; number: string; start: number; unit: string }
  | { end: number; kind: "ident"; start: number; value: string }
  | { end: number; kind: "number"; start: number; value: string }
  | { end: number; kind: "whitespace"; start: number };

function isAsciiDigit(character: string | undefined): boolean {
  if (character == null) return false;
  const code = character.charCodeAt(0);
  return code >= 48 && code <= 57;
}

function consumeComment(value: string, start: number): number | undefined {
  const end = value.indexOf("*/", start + 2);
  return end === -1 ? undefined : end + 2;
}

function skipTrivia(value: string, start: number): { end: number; whitespace: boolean } | undefined {
  let cursor = start;
  let whitespace = false;

  while (cursor < value.length) {
    if (isCssWhitespace(value[cursor])) {
      whitespace = true;
      cursor++;
      continue;
    }
    if (value[cursor] !== "/" || value[cursor + 1] !== "*") break;
    const end = consumeComment(value, cursor);
    if (end == null) return;
    cursor = end;
  }

  return { end: cursor, whitespace };
}

function consumeString(value: string, start: number): number | undefined {
  const quote = value[start];
  for (let cursor = start + 1; cursor < value.length; cursor++) {
    const character = value[cursor];
    if (character === quote) return cursor + 1;
    if (character === "\n" || character === "\r" || character === "\f") return;
    if (character !== "\\") continue;

    if (value[cursor + 1] === "\r" && value[cursor + 2] === "\n") {
      cursor += 2;
      continue;
    }
    if (value[cursor + 1] === "\n" || value[cursor + 1] === "\r" || value[cursor + 1] === "\f") {
      cursor++;
      continue;
    }
    const end = consumeCssEscape(value, cursor);
    if (end == null) return;
    cursor = end - 1;
  }
}

function consumeQualifiedName(value: string, start: number, allowUniversalLocal: boolean): number | undefined {
  let cursor = start;
  if (value[cursor] === "|") {
    if (value[cursor + 1] === "|") return;
    cursor++;
  } else if (value[cursor] === "*") {
    cursor++;
    if (value[cursor] !== "|" || value[cursor + 1] === "|") return allowUniversalLocal ? cursor : undefined;
    cursor++;
  } else {
    const end = consumeCssIdentifier(value, cursor);
    if (end == null) return;
    cursor = end;
    if (value[cursor] !== "|" || value[cursor + 1] === "|" || value[cursor + 1] === "=") return cursor;
    cursor++;
  }

  if (allowUniversalLocal && value[cursor] === "*") return cursor + 1;
  return consumeCssIdentifier(value, cursor);
}

function consumeAttribute(value: string, start: number): number | undefined {
  let trivia = skipTrivia(value, start + 1);
  if (trivia == null) return;
  let cursor = trivia.end;

  const nameEnd = consumeQualifiedName(value, cursor, false);
  if (nameEnd == null) return;
  cursor = nameEnd;

  trivia = skipTrivia(value, cursor);
  if (trivia == null) return;
  cursor = trivia.end;
  if (value[cursor] === "]") return cursor + 1;

  if ("~|^$*".includes(value[cursor] ?? "") && value[cursor + 1] === "=") cursor += 2;
  else if (value[cursor] === "=") cursor++;
  else return;

  trivia = skipTrivia(value, cursor);
  if (trivia == null) return;
  cursor = trivia.end;
  if (value[cursor] === "'" || value[cursor] === '"') {
    const end = consumeString(value, cursor);
    if (end == null) return;
    cursor = end;
  } else {
    const end = consumeCssIdentifier(value, cursor);
    if (end == null) return;
    cursor = end;
  }

  trivia = skipTrivia(value, cursor);
  if (trivia == null) return;
  cursor = trivia.end;
  if (value[cursor] === "]") return cursor + 1;

  const modifierEnd = consumeCssIdentifier(value, cursor);
  if (modifierEnd == null || !["i", "s"].includes(decodeCssIdentifier(value.slice(cursor, modifierEnd)).toLowerCase())) return;
  trivia = skipTrivia(value, modifierEnd);
  return trivia != null && value[trivia.end] === "]" ? trivia.end + 1 : undefined;
}

function hasForbiddenSelectorToken(value: string): boolean {
  let quote: "'" | '"' | undefined;

  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (quote != null) {
      if (character === "\\") index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      continue;
    }
    if (character === "\\") {
      const end = consumeCssEscape(value, index);
      if (end == null) return true;
      index = end - 1;
      continue;
    }
    if (character === "/" && value[index + 1] === "*") {
      const end = consumeComment(value, index);
      if (end == null) return true;
      index = end - 1;
      continue;
    }
    if (character === "{" || character === "}" || character === ";" || character === "@") return true;
  }

  return quote != null;
}

export function isWithinSelectorNestingBudget(value: string): boolean {
  let depth = 0;
  let quote: "'" | '"' | undefined;

  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (quote != null) {
      if (character === "\\") {
        const end = consumeCssEscape(value, index);
        if (end == null) return false;
        index = end - 1;
      } else if (character === quote) {
        quote = undefined;
      }
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      continue;
    }
    if (character === "\\") {
      const end = consumeCssEscape(value, index);
      if (end == null) return false;
      index = end - 1;
      continue;
    }
    if (character === "/" && value[index + 1] === "*") {
      const end = consumeComment(value, index);
      if (end == null) return false;
      index = end - 1;
      continue;
    }
    if (character === "(") {
      depth++;
      if (depth > MAX_SELECTOR_NESTING) return false;
    } else if (character === ")") {
      depth--;
      if (depth < 0) return false;
    }
  }

  return quote == null && depth === 0;
}

function tokenizeNthArgument(value: string): NthToken[] | undefined {
  const tokens: NthToken[] = [];

  for (let cursor = 0; cursor < value.length; ) {
    const start = cursor;
    if (value[cursor] === "'" || value[cursor] === '"') {
      const end = consumeString(value, cursor);
      if (end == null) return;
      tokens.push({ start, end, kind: "delim", value: value[cursor] });
      cursor = end;
      continue;
    }
    if (isCssWhitespace(value[cursor]) || (value[cursor] === "/" && value[cursor + 1] === "*")) {
      while (cursor < value.length) {
        if (isCssWhitespace(value[cursor])) {
          cursor++;
          continue;
        }
        if (value[cursor] !== "/" || value[cursor + 1] !== "*") break;
        const end = consumeComment(value, cursor);
        if (end == null) return;
        cursor = end;
      }
      tokens.push({ start, end: cursor, kind: "whitespace" });
      continue;
    }

    const startsNumber = isAsciiDigit(value[cursor]) || ((value[cursor] === "+" || value[cursor] === "-") && isAsciiDigit(value[cursor + 1]));
    if (startsNumber) {
      if (value[cursor] === "+" || value[cursor] === "-") cursor++;
      while (isAsciiDigit(value[cursor])) cursor++;
      const number = value.slice(start, cursor);
      const unitEnd = consumeCssIdentifier(value, cursor);
      if (unitEnd != null) {
        tokens.push({
          start,
          end: unitEnd,
          kind: "dimension",
          number,
          unit: decodeCssIdentifier(value.slice(cursor, unitEnd)).toLowerCase(),
        });
        cursor = unitEnd;
      } else {
        tokens.push({ start, end: cursor, kind: "number", value: number });
      }
      continue;
    }

    const identifierEnd = consumeCssIdentifier(value, cursor);
    if (identifierEnd != null) {
      tokens.push({
        start,
        end: identifierEnd,
        kind: "ident",
        value: decodeCssIdentifier(value.slice(cursor, identifierEnd)).toLowerCase(),
      });
      cursor = identifierEnd;
      continue;
    }

    cursor++;
    tokens.push({ start, end: cursor, kind: "delim", value: value[start] });
  }

  return tokens;
}

function skipNthWhitespace(tokens: NthToken[], start: number): number {
  let cursor = start;
  while (tokens[cursor]?.kind === "whitespace") cursor++;
  return cursor;
}

function consumeNthOffset(tokens: NthToken[], start: number): number {
  let cursor = skipNthWhitespace(tokens, start);
  const token = tokens[cursor];
  if (token?.kind === "number" && /^[+-]\d+$/.test(token.value)) return cursor + 1;
  if (token?.kind !== "delim" || (token.value !== "+" && token.value !== "-")) return start;

  cursor = skipNthWhitespace(tokens, cursor + 1);
  const integer = tokens[cursor];
  return integer?.kind === "number" && /^\d+$/.test(integer.value) ? cursor + 1 : start;
}

function consumeRequiredNthOffset(tokens: NthToken[], start: number): number | undefined {
  const cursor = skipNthWhitespace(tokens, start);
  const token = tokens[cursor];
  return token?.kind === "number" && /^\d+$/.test(token.value) ? cursor + 1 : undefined;
}

function consumeNthName(tokens: NthToken[], start: number, value: string, allowNegative: boolean): number | undefined {
  if (value === "n" || (allowNegative && value === "-n")) return consumeNthOffset(tokens, start);
  if (/^n-\d+$/.test(value) || (allowNegative && /^-n-\d+$/.test(value))) return start;
  if (value === "n-" || (allowNegative && value === "-n-")) return consumeRequiredNthOffset(tokens, start);
}

function consumeAnPlusB(tokens: NthToken[]): number | undefined {
  const cursor = skipNthWhitespace(tokens, 0);
  const token = tokens[cursor];
  if (token == null) return;

  if (token.kind === "ident") {
    if (token.value === "odd" || token.value === "even") return cursor + 1;
    return consumeNthName(tokens, cursor + 1, token.value, true);
  }
  if (token.kind === "dimension") {
    if (!/^[+-]?\d+$/.test(token.number)) return;
    return consumeNthName(tokens, cursor + 1, token.unit, false);
  }
  if (token.kind === "number") return /^[+-]?\d+$/.test(token.value) ? cursor + 1 : undefined;
  if (token.kind !== "delim" || token.value !== "+") return;

  const name = tokens[cursor + 1];
  return name?.kind === "ident" ? consumeNthName(tokens, cursor + 2, name.value, false) : undefined;
}

function isValidNthArgumentAtDepth(name: string, argument: string, depth: number): boolean {
  if (!isWithinSelectorNestingBudget(argument)) return false;
  const tokens = tokenizeNthArgument(argument);
  if (tokens == null) return false;
  const formulaEnd = consumeAnPlusB(tokens);
  if (formulaEnd == null) return false;

  let cursor = skipNthWhitespace(tokens, formulaEnd);
  if (cursor === tokens.length) return true;
  const ofToken = tokens[cursor];
  if (cursor === formulaEnd || ofToken?.kind !== "ident" || ofToken.value !== "of") return false;
  if (!["nth", "nth-last", "nth-child", "nth-last-child"].includes(name)) return false;

  const ofEnd = cursor + 1;
  cursor = skipNthWhitespace(tokens, ofEnd);
  if (cursor === ofEnd || cursor === tokens.length) return false;
  return depth <= MAX_SELECTOR_NESTING && isValidSelectorList(argument.slice(tokens[cursor].start), true, false, false, depth);
}

export function isValidNthArgument(name: string, argument: string): boolean {
  return isValidNthArgumentAtDepth(name, argument, 0);
}

function consumeSingleIdentifier(value: string): string | undefined {
  const leading = skipTrivia(value, 0);
  if (leading == null) return;
  const identifierEnd = consumeCssIdentifier(value, leading.end);
  if (identifierEnd == null) return;
  const trailing = skipTrivia(value, identifierEnd);
  if (trailing == null || trailing.end !== value.length) return;
  return decodeCssIdentifier(value.slice(leading.end, identifierEnd));
}

function isValidLangArgument(value: string): boolean {
  const ranges = splitTopLevelCommas(value);
  return (
    ranges.length > 0 &&
    ranges.every((range) => {
      const leading = skipTrivia(range, 0);
      if (leading == null) return false;
      let end: number | undefined;
      if (range[leading.end] === "'" || range[leading.end] === '"') end = consumeString(range, leading.end);
      else end = consumeCssIdentifier(range, leading.end);
      if (end == null) return false;
      const trailing = skipTrivia(range, end);
      return trailing != null && trailing.end === range.length;
    })
  );
}

function isValidPartArgument(value: string): boolean {
  let trivia = skipTrivia(value, 0);
  if (trivia == null) return false;
  let cursor = trivia.end;
  let count = 0;

  while (cursor < value.length) {
    const identifierEnd = consumeCssIdentifier(value, cursor);
    if (identifierEnd == null) return false;
    count++;
    trivia = skipTrivia(value, identifierEnd);
    if (trivia == null) return false;
    if (trivia.end === identifierEnd && trivia.end !== value.length) return false;
    cursor = trivia.end;
  }

  return count > 0;
}

function isValidCompoundSelector(value: string, depth: number): boolean {
  const leading = skipTrivia(value, 0);
  if (leading == null) return false;
  const compound = consumeCompound(value, leading.end, depth);
  if (compound == null || compound.pseudoElement) return false;
  const trailing = skipTrivia(value, compound.end);
  return trailing != null && trailing.end === value.length;
}

function isValidNameArgument(value: string, allowUniversal = false): boolean {
  if (allowUniversal) {
    const leading = skipTrivia(value, 0);
    if (leading != null && value[leading.end] === "*") {
      const trailing = skipTrivia(value, leading.end + 1);
      return trailing != null && trailing.end === value.length;
    }
  }
  return consumeSingleIdentifier(value) != null;
}

const FORBIDDEN_CUSTOM_IDENTIFIERS = new Set(["default", "inherit", "initial", "revert", "revert-layer", "unset"]);

function isValidCustomIdentArgument(value: string, allowUniversal = false): boolean {
  if (allowUniversal && isValidNameArgument(value, true) && consumeSingleIdentifier(value) == null) return true;
  const identifier = consumeSingleIdentifier(value);
  return identifier != null && !FORBIDDEN_CUSTOM_IDENTIFIERS.has(identifier.toLowerCase());
}

function isValidCustomIdentListArgument(value: string): boolean {
  const names = splitTopLevelCommas(value);
  return names.length > 0 && names.every((item) => isValidCustomIdentArgument(item));
}

/** Pseudos whose argument can nest further selectors, so they draw on the nesting budget. */
const nestingBudgetedPseudos = new Set(["cue", "cue-region", "has", "host", "nth-child", "nth-last-child", "not", "slotted"]);

type PseudoArgumentValidator = (body: string, nestedDepth: number) => boolean;

/** Build one entry per name in a family that shares a validator. */
function sharedValidator(names: readonly string[], validate: PseudoArgumentValidator): [string, PseudoArgumentValidator][] {
  return names.map((name) => [name, validate]);
}

/**
 * How each argument-bearing pseudo validates its body; a pseudo absent here
 * accepts whatever the parenthesis matcher returned. Kept as data so the rule
 * per pseudo reads at a glance, and so the name lists are allocated once
 * instead of on every selector check.
 */
const pseudoArgumentValidators = new Map<string, PseudoArgumentValidator>([
  ["not", (body, nestedDepth) => isValidSelectorList(body, true, false, false, nestedDepth)],
  // `:has()` takes an unforgiving relative selector list; unlike `:is()`/`:where()`
  // (forgiving lists), an invalid body invalidates the whole selector.
  ["has", (body, nestedDepth) => isValidSelectorList(body, true, true, false, nestedDepth)],
  ...sharedValidator(["host", "slotted"], (body, nestedDepth) => isValidCompoundSelector(body, nestedDepth)),
  ...(["nth-child", "nth-last-child", "nth-of-type", "nth-last-of-type", "nth-col", "nth-last-col"] as const).map((name) => [name, (body: string, nestedDepth: number) => isValidNthArgumentAtDepth(name, body, nestedDepth)] as [string, PseudoArgumentValidator]),
  ["lang", (body) => isValidLangArgument(body)],
  ["dir", (body) => dirKeywords.has(consumeSingleIdentifier(body)?.toLowerCase() ?? "")],
  ["active-view-transition-type", (body) => isValidCustomIdentListArgument(body)],
  ["part", (body) => isValidPartArgument(body)],
  ...sharedValidator(["cue", "cue-region"], (body, nestedDepth) => isValidSelectorList(body, false, false, true, nestedDepth)),
  ...sharedValidator(["highlight", "state"], (body) => isValidCustomIdentArgument(body)),
  ["picker", (body) => isValidNameArgument(body)],
  ...sharedValidator(["view-transition-group", "view-transition-image-pair", "view-transition-old", "view-transition-new"], (body) => isValidCustomIdentArgument(body, true)),
]);

const dirKeywords = new Set(["ltr", "rtl"]);

function consumePseudo(value: string, start: number, depth: number): PseudoResult | undefined {
  const doubleColon = value[start + 1] === ":";
  let nameStart = start + (doubleColon ? 2 : 1);
  while (value[nameStart] === "/" && value[nameStart + 1] === "*") {
    const end = consumeComment(value, nameStart);
    if (end == null) return;
    nameStart = end;
  }
  const nameEnd = consumeCssIdentifier(value, nameStart);
  if (nameEnd == null) return;

  const name = decodeCssIdentifier(value.slice(nameStart, nameEnd)).toLowerCase();
  const pseudoElement = doubleColon || ["before", "after", "first-line", "first-letter"].includes(name);
  if (value[nameEnd] !== "(") return { end: nameEnd, name, pseudoElement };

  const close = findClosingParenthesis(value, nameEnd);
  if (close == null) return;
  const body = value.slice(nameEnd + 1, close);
  if (hasForbiddenSelectorToken(body)) return;

  const nestedDepth = depth + 1;
  if (nestedDepth > MAX_SELECTOR_NESTING && nestingBudgetedPseudos.has(name)) return;
  const isValidArgument = pseudoArgumentValidators.get(name);
  if (isValidArgument && !isValidArgument(body, nestedDepth)) return;

  return { end: close + 1, name, pseudoElement };
}

function combinatorLength(value: string, start: number): number {
  return value[start] === ">" || value[start] === "+" || value[start] === "~" ? 1 : 0;
}

function canFollowPseudoElement(source: string | undefined, target: string): boolean {
  if (source !== "part" && source !== "slotted") return false;
  if (["before", "after", "marker", "placeholder", "file-selector-button"].includes(target)) return true;
  return source === "part" && (target === "first-line" || target === "first-letter");
}

function consumeCompound(value: string, start: number, depth: number): CompoundResult | undefined {
  let cursor = start;
  let hasSimple = false;
  let typeAllowed = true;
  let subjectAdjacent = false;
  let pseudoElement = false;
  let pseudoElementSource: string | undefined;

  while (cursor < value.length) {
    const character = value[cursor];
    if (isCssWhitespace(character) || character === "," || combinatorLength(value, cursor) > 0) break;
    if (character === "/" && value[cursor + 1] === "*") {
      const end = consumeComment(value, cursor);
      if (end == null) return;
      cursor = end;
      subjectAdjacent = false;
      continue;
    }
    if (character === "." || character === "#") {
      if (pseudoElement) return;
      const end = consumeCssIdentifier(value, cursor + 1);
      if (end == null) return;
      cursor = end;
      hasSimple = true;
      typeAllowed = false;
      subjectAdjacent = false;
      continue;
    }
    if (character === "[") {
      if (pseudoElement) return;
      const end = consumeAttribute(value, cursor);
      if (end == null) return;
      cursor = end;
      hasSimple = true;
      typeAllowed = false;
      subjectAdjacent = false;
      continue;
    }
    if (character === ":") {
      const pseudo = consumePseudo(value, cursor, depth);
      if (pseudo == null) return;
      if (pseudoElement && pseudo.pseudoElement) {
        if (!canFollowPseudoElement(pseudoElementSource, pseudo.name)) return;
        pseudoElementSource = undefined;
      } else if (pseudo.pseudoElement) {
        pseudoElementSource = pseudo.name === "part" || pseudo.name === "slotted" ? pseudo.name : undefined;
      }
      cursor = pseudo.end;
      pseudoElement ||= pseudo.pseudoElement;
      hasSimple = true;
      typeAllowed = false;
      subjectAdjacent = false;
      continue;
    }
    if (character === "&") {
      if (pseudoElement) return;
      cursor++;
      hasSimple = true;
      typeAllowed = false;
      subjectAdjacent = true;
      continue;
    }
    if (subjectAdjacent) {
      const end = consumeCssName(value, cursor);
      if (end === cursor) return;
      cursor = end;
      subjectAdjacent = false;
      continue;
    }
    if (!typeAllowed || character === "(" || character === ")" || character === "]") return;

    const end = consumeQualifiedName(value, cursor, true);
    if (end == null) return;
    cursor = end;
    hasSimple = true;
    typeAllowed = false;
    subjectAdjacent = false;
  }

  return hasSimple ? { end: cursor, pseudoElement } : undefined;
}

function isValidComplexSelector(value: string, allowRelative: boolean, allowPseudoElement: boolean, depth: number): boolean {
  let trivia = skipTrivia(value, 0);
  if (trivia == null) return false;
  let cursor = trivia.end;

  if (allowRelative) {
    const leadingCombinator = combinatorLength(value, cursor);
    if (leadingCombinator > 0) {
      cursor += leadingCombinator;
      trivia = skipTrivia(value, cursor);
      if (trivia == null) return false;
      cursor = trivia.end;
    }
  }

  while (cursor < value.length) {
    const compound = consumeCompound(value, cursor, depth);
    if (compound == null) return false;
    cursor = compound.end;

    trivia = skipTrivia(value, cursor);
    if (trivia == null) return false;
    cursor = trivia.end;
    if (cursor === value.length) return allowPseudoElement || !compound.pseudoElement;
    if (compound.pseudoElement) return false;

    const explicitCombinator = combinatorLength(value, cursor);
    if (explicitCombinator > 0) {
      cursor += explicitCombinator;
      trivia = skipTrivia(value, cursor);
      if (trivia == null) return false;
      cursor = trivia.end;
    } else if (!trivia.whitespace) {
      return false;
    }
  }

  return false;
}

function isValidSelectorList(value: string, allowList: boolean, allowRelative: boolean, allowPseudoElement = true, depth = 0): boolean {
  const selectors = splitTopLevelCommas(value);
  return (allowList || selectors.length === 1) && selectors.length > 0 && selectors.every((selector) => isValidComplexSelector(selector, allowRelative, allowPseudoElement, depth));
}

export function isValidSelector(value: string, allowList = false): boolean {
  return isWithinSelectorNestingBudget(value) && isValidSelectorList(value, allowList, false);
}
