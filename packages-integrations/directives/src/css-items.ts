import { stylusInterpolationEnd } from "@teacss/config";
import { isCssNameCharacter, isCssWhitespace } from "@teacss/rule-helpers";

/** A range of the stylesheet text. */
export type Span = readonly [start: number, end: number];

export type CssItem = { readonly start: number; readonly end: number } & (
  | { readonly kind: "at-rule"; readonly name: string; readonly prelude: Span; readonly block?: Span }
  | { readonly kind: "declaration"; readonly name: string; readonly value: Span }
  | { readonly kind: "rule"; readonly prelude: Span; readonly block: Span }
  /** A preprocessor statement that is neither, such as `.m();` or Less `each(@list, { … });`, with its `{…}` arguments. */
  | { readonly kind: "call"; readonly rulesets: readonly Span[] }
);
export type RuleItem = Extract<CssItem, { kind: "rule" }>;
export type AtRuleItem = Extract<CssItem, { kind: "at-rule" }>;
export type DeclarationItem = Extract<CssItem, { kind: "declaration" }>;
export type CallItem = Extract<CssItem, { kind: "call" }>;

/** Whether a stylesheet is written for a preprocessor, whose `#{…}` and `@{…}` are interpolations; Stylus also reads an attached `{name}` as one. */
export type Preprocessor = boolean | "stylus";

type HeaderEnd = { readonly type: "block" | "semicolon" | "end"; readonly at: number /** The text ended inside a `(` or `[`. */; readonly open?: boolean };

/** Sass `#{…}` or Less `@{…}`. */
export function opensInterpolation(text: string, index: number): boolean {
  return (text[index] === "#" || text[index] === "@") && text[index + 1] === "{";
}

/**
 * Past the string opened at `start`, or to the line that ends one left open:
 * `parseSource` turned the line breaks of closed strings into spaces.
 */
export function stringEnd(text: string, start: number, limit: number): number {
  for (let index = start + 1; index < limit; index++) {
    const character = text[index];
    if (character === "\\") index++;
    else if (character === text[start]) return index + 1;
    else if (character === "\n" || character === "\r" || character === "\f") return index;
  }
  return limit;
}

/** Whether an unquoted `url(` starts at `index`. A name after `.` or `#` is a Less mixin call. */
export function opensUrl(text: string, index: number): boolean {
  if ((text[index] !== "u" && text[index] !== "U") || text.slice(index, index + 4).toLowerCase() !== "url(") return false;
  const previous = text[index - 1];
  if (previous === "." || previous === "#" || isCssNameCharacter(previous)) return false;
  let argument = index + 4;
  while (isCssWhitespace(text[argument])) argument++;
  return text[argument] !== '"' && text[argument] !== "'";
}

/**
 * Past the `)` of the unquoted `url(` at `start`, or -1 when the text ends first.
 * Everything before it is one token (CSS Syntax 3 §4.3.6), so `/*`, `[`, `;` and
 * quotes there open nothing; only an interpolation can hold a `)`.
 */
export function urlEnd(text: string, start: number, limit: number, interpolation: Preprocessor): number {
  let braces = 0;
  for (let index = start + 4; index < limit; index++) {
    const character = text[index];
    if (character === "\\") index++;
    else if (interpolation && opensInterpolation(text, index)) {
      braces++;
      index++;
    } else if (!braces) {
      if (character === ")") return index + 1;
    } else if (character === "}") braces--;
    else if (character === '"' || character === "'") index = stringEnd(text, index, limit) - 1;
  }
  return -1;
}

/** Past the escape, comment, string or unquoted `url()` at `index`; `index` when none starts there. */
function skipOpaque(text: string, index: number, limit: number, interpolation: Preprocessor): number {
  const character = text[index];
  if (character === "\\") return Math.min(index + 2, limit);
  if (character === '"' || character === "'") return stringEnd(text, index, limit);
  if (character === "/" && text[index + 1] === "*") {
    const close = text.indexOf("*/", index + 2);
    return close === -1 || close + 2 > limit ? limit : close + 2;
  }
  if (opensUrl(text, index)) {
    const end = urlEnd(text, index, limit, interpolation);
    return end === -1 ? limit : end;
  }
  return index;
}

function closerOf(character: string): string | undefined {
  if (character === "(") return ")";
  if (character === "[") return "]";
}

/** Where the statement at `start` ends: its block, its `;`, or the end of what can be read. */
function scanHeader(text: string, start: number, limit: number, nestBraces: boolean, interpolation: Preprocessor): HeaderEnd {
  const closers: string[] = [];
  let index = start;
  while (index < limit) {
    const past = skipOpaque(text, index, limit, interpolation);
    if (past !== index) {
      index = past;
      continue;
    }
    if (interpolation === "stylus") {
      const close = stylusInterpolationEnd(text, index, limit);
      if (close !== undefined) {
        index = close + 1;
        continue;
      }
    }
    if (interpolation && opensInterpolation(text, index)) {
      closers.push("}");
      index += 2;
      continue;
    }
    const character = text[index];
    const closer = closerOf(character);
    if (closer) closers.push(closer);
    else if (nestBraces && character === "{") closers.push("}");
    else if (closers.at(-1) === character) closers.pop();
    else if (!closers.length) {
      if (character === "{") return { type: "block", at: index };
      if (character === ";") return { type: "semicolon", at: index };
      if (character === "}") return { type: "end", at: index };
    }
    index++;
  }
  return { type: "end", at: limit, open: closers.length > 0 };
}

/** The `}` that closes the block opened at `open`; `limit` when the text ends first. */
function findBlockEnd(text: string, open: number, limit: number, interpolation: Preprocessor): number {
  const closers: string[] = [];
  let depth = 1;
  let index = open + 1;
  while (index < limit) {
    const past = skipOpaque(text, index, limit, interpolation);
    if (past !== index) {
      index = past;
      continue;
    }
    if (interpolation === "stylus") {
      const close = stylusInterpolationEnd(text, index, limit);
      if (close !== undefined) {
        index = close + 1;
        continue;
      }
    }
    if (interpolation && opensInterpolation(text, index)) {
      closers.push("}");
      index += 2;
      continue;
    }
    const character = text[index];
    const closer = closerOf(character);
    if (closer) closers.push(closer);
    else if (closers.at(-1) === character) closers.pop();
    else if (!closers.length) {
      if (character === "{") depth++;
      else if (character === "}" && --depth === 0) return index;
    }
    index++;
  }
  return limit;
}

/** The first `:` of a declaration, outside strings, comments and brackets. */
function findDeclarationColon(text: string, start: number, limit: number, interpolation: Preprocessor): number {
  const closers: string[] = [];
  let index = start;
  while (index < limit) {
    const past = skipOpaque(text, index, limit, interpolation);
    if (past !== index) {
      index = past;
      continue;
    }
    if (interpolation === "stylus") {
      const close = stylusInterpolationEnd(text, index, limit);
      if (close !== undefined) {
        index = close + 1;
        continue;
      }
    }
    if (interpolation && opensInterpolation(text, index)) {
      closers.push("}");
      index += 2;
      continue;
    }
    const character = text[index];
    const closer = closerOf(character);
    if (closer) closers.push(closer);
    else if (closers.at(-1) === character) closers.pop();
    else if (!closers.length && character === ":") return index;
    index++;
  }
  return -1;
}

function trimmed(text: string, start: number, end: number): Span {
  const slice = text.slice(start, end);
  const from = start + slice.length - slice.trimStart().length;
  return [from, from + slice.trim().length];
}

// One trailing `!important`, as teacss-rs reads it; `!default` and `!global` stay in the value.
function withoutImportant(text: string, [start, end]: Span): Span {
  const match = /\s*!\s*important$/i.exec(text.slice(start, end));
  return match ? [start, start + match.index] : [start, end];
}

/** The declaration in `[start, end)`, or why teacss-rs does not read one there. */
function readDeclaration(text: string, start: number, end: number, interpolation: Preprocessor): { name: string; value: Span } | string {
  const colon = findDeclarationColon(text, start, end, interpolation);
  if (colon === -1) return "declaration requires a property name and colon";
  const [nameStart, nameEnd] = trimmed(text, start, colon);
  const value = trimmed(text, colon + 1, end);
  const name = text.slice(nameStart, nameEnd);
  // A custom property's value may be empty (CSS Variables §2).
  const custom = name.startsWith("--");
  if (!name || (value[0] === value[1] && !custom)) return "declaration property name and value must be non-empty";
  const kept = withoutImportant(text, value);
  if (kept[0] === kept[1] && !custom) return "declaration value before !important must be non-empty";
  return { name, value: kept };
}

function parseDeclaration(text: string, start: number, end: number, interpolation: Preprocessor): { name: string; value: Span } | undefined {
  const declaration = readDeclaration(text, start, end, interpolation);
  return typeof declaration === "string" ? undefined : declaration;
}

/** The `{…}` arguments of a statement that is not a rule, which can only stand in parentheses. */
function detachedRulesets(text: string, start: number, limit: number, preprocessor: Preprocessor): Span[] {
  const rulesets: Span[] = [];
  let index = start;
  while (index < limit) {
    const past = skipOpaque(text, index, limit, true);
    if (past !== index) {
      index = past;
      continue;
    }
    const stylus = preprocessor === "stylus" ? stylusInterpolationEnd(text, index, limit) : undefined;
    if (stylus !== undefined) {
      index = stylus + 1;
      continue;
    }
    if (opensInterpolation(text, index)) {
      index = findBlockEnd(text, index + 1, limit, preprocessor) + 1;
      continue;
    }
    if (text[index] === "{") {
      const close = findBlockEnd(text, index, limit, preprocessor);
      rulesets.push([index + 1, close]);
      index = close;
    }
    index++;
  }
  return rulesets;
}

function atRuleNameEnd(text: string, start: number, limit: number): number {
  let index = start;
  while (index < limit && /[\w-]/.test(text[index])) index++;
  return index;
}

/** The deepest block nesting a stylesheet with directives may have. */
export const MAX_CSS_NESTING = 512;

/** A stylesheet teacss-rs cannot parse; the transform names the file. */
export class CssSyntaxError {
  constructor(readonly message: string) {}
}

const fail = (message: string): never => {
  throw new CssSyntaxError(message);
};

/** Past the block comment at `start`, failing when it is not closed. */
function rustCommentEnd(text: string, start: number, limit: number): number {
  const close = text.indexOf("*/", start + 2);
  return close === -1 || close + 2 > limit ? fail("unclosed CSS comment") : close + 2;
}

function isUrlNameCharacter(character: string): boolean {
  return /[A-Za-z0-9_\\-]/.test(character) || character.charCodeAt(0) >= 0x80;
}

/** teacss-rs's end of an unquoted `url(` whose `(` is at `open`: past its matching `)`, or `limit`. */
function rustUrlEnd(text: string, open: number, limit: number): number | undefined {
  if (text[open] !== "(" || open < 3 || text.slice(open - 3, open).toLowerCase() !== "url" || (open > 3 && isUrlNameCharacter(text[open - 4]!))) return undefined;
  let value = open + 1;
  while (value < limit && /[ \t\n\f\r]/.test(text[value]!)) value++;
  if (text[value] === '"' || text[value] === "'") return undefined;
  let depth = 0;
  for (let index = open; index < limit; index++) {
    if (text[index] === "\\") index++;
    else if (text[index] === "(") depth++;
    else if (text[index] === ")" && --depth === 0) return index + 1;
  }
  return limit;
}

/**
 * Scans the statement or block at `start` as teacss-rs does: a quote runs to its match whatever
 * lines it spans, a block comment must close, and a `{` outside brackets past `MAX_CSS_NESTING`
 * levels fails. Returns where the statement's header ends, or the `}` that closes the block.
 */
function rustScan(text: string, start: number, limit: number, mode: { readonly block: boolean; readonly nestBraces: boolean; readonly interpolation: Preprocessor }): { at: number; type: "block" | "semicolon" | "end"; open: boolean; quoted: boolean } {
  const closers: string[] = [];
  let quote: string | undefined;
  let depth = 1;
  let index = start;
  while (index < limit) {
    const character = text[index]!;
    if (quote) {
      if (character === "\\") index += 2;
      else {
        if (character === quote) quote = undefined;
        index++;
      }
      continue;
    }
    if (character === "\\") {
      index += 2;
      continue;
    }
    if (character === "/" && text[index + 1] === "*") {
      index = rustCommentEnd(text, index, limit);
      continue;
    }
    if (mode.interpolation === "stylus") {
      const close = stylusInterpolationEnd(text, index, limit);
      if (close !== undefined) {
        index = close + 1;
        continue;
      }
    }
    if (mode.interpolation && opensInterpolation(text, index)) {
      closers.push("}");
      index += 2;
      continue;
    }
    const url = rustUrlEnd(text, index, limit);
    if (url !== undefined) {
      index = url;
      continue;
    }
    if (character === '"' || character === "'") quote = character;
    else if (character === "(" || character === "[") closers.push(character === "(" ? ")" : "]");
    else if (!mode.block && mode.nestBraces && character === "{") closers.push("}");
    else if (closers.at(-1) === character) closers.pop();
    else if (!closers.length && mode.block) {
      if (character === "{" && ++depth > MAX_CSS_NESTING) fail(`CSS blocks nest deeper than ${MAX_CSS_NESTING} levels`);
      if (character === "}" && --depth === 0) return { at: index, type: "block", open: false, quoted: false };
    } else if (!closers.length) {
      if (character === "{") return { at: index, type: "block", open: false, quoted: false };
      if (character === ";") return { at: index, type: "semicolon", open: false, quoted: false };
      if (character === "}") fail("unexpected closing brace");
    }
    index++;
  }
  if (mode.block) fail("CSS block is not closed");
  return { at: limit, type: "end", open: closers.length > 0, quoted: quote !== undefined };
}

/** Whether teacss-rs reads the preprocessor statement in `[start, end)` as a declaration. */
function isRustDeclaration(text: string, start: number, end: number, preprocessor: Preprocessor): boolean {
  return parseDeclaration(text, start, end, preprocessor) !== undefined;
}

/** Checks the `{…}` rulesets and interpolations of a statement in `[start, limit)` as teacss-rs's `detached_rulesets` does. */
function rustDetachedRulesets(text: string, start: number, limit: number, preprocessor: Preprocessor): void {
  let quote: string | undefined;
  for (let index = start; index < limit; index++) {
    const character = text[index]!;
    if (quote) {
      if (character === "\\") index++;
      else if (character === quote) quote = undefined;
    } else if (character === "\\") index++;
    else if (character === "/" && text[index + 1] === "*") index = rustCommentEnd(text, index, limit) - 1;
    else if (preprocessor === "stylus" && stylusInterpolationEnd(text, index, limit) !== undefined) index = stylusInterpolationEnd(text, index, limit)!;
    else if (opensInterpolation(text, index)) index = rustScan(text, index + 2, limit, { block: true, nestBraces: false, interpolation: preprocessor }).at;
    else if (rustUrlEnd(text, index, limit) !== undefined) index = rustUrlEnd(text, index, limit)! - 1;
    else if (character === '"' || character === "'") quote = character;
    else if (character === "{") index = rustScan(text, index + 1, limit, { block: true, nestBraces: false, interpolation: preprocessor }).at;
  }
}

/**
 * What stops teacss-rs from reading the top level of a stylesheet with directives, the first in
 * text order. CSS reads it as a list of rules: a statement other than an at-rule needs a block,
 * and an at-rule a name. A preprocessor also takes a statement or an at sign without them, and a
 * statement the text ends, but the `{…}` rulesets of one that is not a declaration must close.
 */
export function syntaxProblem(text: string, preprocessor: Preprocessor): string | undefined {
  const limit = text.length;
  let index = 0;
  try {
    while (index < limit) {
      if (/\s/.test(text[index]!)) {
        index++;
        continue;
      }
      if (text.startsWith("/*", index)) {
        index = rustCommentEnd(text, index, limit);
        continue;
      }
      if (text[index] === "}") fail("unexpected closing brace");
      const isApply = text.startsWith("@apply", index) && atRuleNameEnd(text, index + 1, limit) === index + 6;
      const header = rustScan(text, index, limit, { block: false, nestBraces: isApply, interpolation: preprocessor });
      if (header.type === "end" && !preprocessor && (text[index] !== "@" || header.open || header.quoted)) fail("CSS statement has no semicolon or block");
      // A preprocessor statement that is not a declaration may hold `{…}` rulesets, and each must close.
      if (preprocessor && header.type !== "block" && (text[index] !== "@" || opensInterpolation(text, index)) && !isRustDeclaration(text, index, header.at, preprocessor)) rustDetachedRulesets(text, index, header.at, preprocessor);
      const end = header.type === "block" ? rustScan(text, header.at + 1, limit, { block: true, nestBraces: false, interpolation: preprocessor }).at + 1 : header.at + 1;
      if (!preprocessor && text[index] === "@" && atRuleNameEnd(text, index + 1, header.at) === index + 1) fail("at-rule name is empty");
      if (!preprocessor && text[index] !== "@" && header.type !== "block") fail("qualified rule requires a block");
      index = end;
    }
  } catch (error) {
    if (error instanceof CssSyntaxError) return error.message;
    throw error;
  }
}

/**
 * The statements of a stylesheet or block, without descending into blocks.
 * With `preprocessor` set, `#{…}` and `@{…}` are balanced text and a statement
 * that is neither a rule, an at-rule nor a declaration, such as a mixin call
 * `.m();`, is a call; without it such text yields no item and is left as
 * written. A block left open ends with the text.
 */
export function parseItems(text: string, start: number, limit: number, preprocessor: Preprocessor, ruleList = false): CssItem[] {
  const items: CssItem[] = [];
  let index = start;
  while (index < limit) {
    if (text.startsWith("/*", index)) {
      index = skipOpaque(text, index, limit, preprocessor);
      continue;
    }
    if (/[\s;}]/.test(text[index])) {
      if (ruleList && !preprocessor && text[index] === ";") throw new CssSyntaxError("qualified rule requires a block");
      index++;
      continue;
    }

    const itemStart = index;
    // `@apply` is a statement whose prelude may hold `{…}` groups: `@apply {p:4} card;`.
    const isApply = text.startsWith("@apply", itemStart) && atRuleNameEnd(text, itemStart + 1, limit) === itemStart + 6;
    let header = scanHeader(text, itemStart, limit, isApply, preprocessor);
    if (!ruleList && header.type === "block" && text.startsWith("--", itemStart) && findDeclarationColon(text, itemStart, header.at, preprocessor) !== -1) {
      header = scanHeader(text, itemStart, limit, true, preprocessor);
    }

    const delimiter = header.at;
    let end = header.type === "semicolon" ? delimiter + 1 : delimiter;
    let block: Span | undefined;
    if (header.type === "block") {
      const close = findBlockEnd(text, delimiter, limit, preprocessor);
      block = [delimiter + 1, close];
      end = Math.min(close + 1, limit);
    }
    index = end;

    if (text[itemStart] === "@" && !(preprocessor && opensInterpolation(text, itemStart))) {
      const nameEnd = atRuleNameEnd(text, itemStart + 1, delimiter);
      if (nameEnd === itemStart + 1 && ruleList && !preprocessor) throw new CssSyntaxError("at-rule name is empty");
      if (nameEnd > itemStart + 1) items.push({ kind: "at-rule", start: itemStart, end, name: text.slice(itemStart + 1, nameEnd), prelude: trimmed(text, nameEnd, delimiter), block });
    } else if (block) {
      items.push({ kind: "rule", start: itemStart, end, prelude: trimmed(text, itemStart, delimiter), block });
    } else if (ruleList && !preprocessor) {
      throw new CssSyntaxError("qualified rule requires a block");
    } else {
      const declaration = readDeclaration(text, itemStart, delimiter, preprocessor);
      if (typeof declaration !== "string") items.push({ kind: "declaration", start: itemStart, end, ...declaration });
      else if (!preprocessor) throw new CssSyntaxError(declaration);
      else items.push({ kind: "call", start: itemStart, end, rulesets: detachedRulesets(text, itemStart, delimiter, preprocessor) });
    }
  }
  return items;
}

/**
 * The statements of an at-rule's block, as teacss-rs reads them: a list of rules when it is one,
 * and otherwise a list of declarations, where `--name: {…}` is a declaration.
 */
export function blockItems(text: string, start: number, limit: number, preprocessor: Preprocessor): CssItem[] {
  try {
    return parseItems(text, start, limit, preprocessor, true);
  } catch (error) {
    if (!(error instanceof CssSyntaxError)) throw error;
    return parseItems(text, start, limit, preprocessor);
  }
}
