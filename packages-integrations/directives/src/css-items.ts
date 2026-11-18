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
export function urlEnd(text: string, start: number, limit: number, interpolation: boolean): number {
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
function skipOpaque(text: string, index: number, limit: number, interpolation: boolean): number {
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
function scanHeader(text: string, start: number, limit: number, nestBraces: boolean, interpolation: boolean): HeaderEnd {
  const closers: string[] = [];
  let index = start;
  while (index < limit) {
    const past = skipOpaque(text, index, limit, interpolation);
    if (past !== index) {
      index = past;
      continue;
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
function findBlockEnd(text: string, open: number, limit: number, interpolation: boolean): number {
  const closers: string[] = [];
  let depth = 1;
  let index = open + 1;
  while (index < limit) {
    const past = skipOpaque(text, index, limit, interpolation);
    if (past !== index) {
      index = past;
      continue;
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
function findDeclarationColon(text: string, start: number, limit: number, interpolation: boolean): number {
  const closers: string[] = [];
  let index = start;
  while (index < limit) {
    const past = skipOpaque(text, index, limit, interpolation);
    if (past !== index) {
      index = past;
      continue;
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

function parseDeclaration(text: string, start: number, end: number, interpolation: boolean): { name: string; value: Span } | undefined {
  const colon = findDeclarationColon(text, start, end, interpolation);
  if (colon === -1) return;
  const [nameStart, nameEnd] = trimmed(text, start, colon);
  const value = trimmed(text, colon + 1, end);
  const name = text.slice(nameStart, nameEnd);
  // A custom property's value may be empty (CSS Variables §2).
  if (!name || (value[0] === value[1] && !name.startsWith("--"))) return;
  return { name, value: withoutImportant(text, value) };
}

/** The `{…}` arguments of a statement that is not a rule, which can only stand in parentheses. */
function detachedRulesets(text: string, start: number, limit: number): Span[] {
  const rulesets: Span[] = [];
  let index = start;
  while (index < limit) {
    const past = skipOpaque(text, index, limit, true);
    if (past !== index) {
      index = past;
      continue;
    }
    if (opensInterpolation(text, index)) {
      index = findBlockEnd(text, index + 1, limit, true) + 1;
      continue;
    }
    if (text[index] === "{") {
      const close = findBlockEnd(text, index, limit, true);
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

/**
 * Why the top-level statements of a stylesheet cannot be read. An unclosed `(` or `[` (`bracket`)
 * runs to the end of the text, and so does an unclosed `block`, so no rule after either exists and
 * a directive there has no rule to land in. A `statement` other than an at-rule ends with the text
 * without `;` or a block, which CSS does not allow and a preprocessor does. A stray `}` (`close`),
 * at the start of a statement or inside it, stops both. CSS also reads its top level as a list of rules, as teacss-rs does: a statement other
 * than an at-rule without a block, an empty `;` included (`rule`), and an at sign without a `name` stop it.
 */
export function unreadableStatement(text: string, preprocessor: boolean): "block" | "bracket" | "statement" | "close" | "rule" | "name" | undefined {
  const limit = text.length;
  let index = 0;
  while (index < limit) {
    if (text.startsWith("/*", index)) {
      index = skipOpaque(text, index, limit, preprocessor);
      continue;
    }
    if (/\s/.test(text[index]) || (preprocessor && text[index] === ";")) {
      index++;
      continue;
    }
    if (text[index] === "}") return "close";
    const isApply = text.startsWith("@apply", index) && atRuleNameEnd(text, index + 1, limit) === index + 6;
    const header = scanHeader(text, index, limit, isApply, preprocessor);
    const close = header.type === "block" ? findBlockEnd(text, header.at, limit, preprocessor) : -1;
    if (close === limit) return "block";
    if (header.type === "end" && header.at < limit && text[header.at] === "}") return "close";
    if (header.type === "end" && header.at === limit && (header.open || text[index] !== "@")) return header.open ? "bracket" : "statement";
    if (!preprocessor && text[index] === "@" && atRuleNameEnd(text, index + 1, header.at) === index + 1) return "name";
    if (!preprocessor && text[index] !== "@" && header.type !== "block") return "rule";
    index = close === -1 ? header.at + 1 : close + 1;
  }
}

/**
 * The statements of a stylesheet or block, without descending into blocks.
 * With `preprocessor` set, `#{…}` and `@{…}` are balanced text and a statement
 * that is neither a rule, an at-rule nor a declaration, such as a mixin call
 * `.m();`, is a call; without it such text yields no item and is left as
 * written. A block left open ends with the text.
 */
export function parseItems(text: string, start: number, limit: number, preprocessor: boolean): CssItem[] {
  const items: CssItem[] = [];
  let index = start;
  while (index < limit) {
    if (text.startsWith("/*", index)) {
      index = skipOpaque(text, index, limit, preprocessor);
      continue;
    }
    if (/[\s;}]/.test(text[index])) {
      index++;
      continue;
    }

    const itemStart = index;
    // `@apply` is a statement whose prelude may hold `{…}` groups: `@apply {p:4} card;`.
    const isApply = text.startsWith("@apply", itemStart) && atRuleNameEnd(text, itemStart + 1, limit) === itemStart + 6;
    let header = scanHeader(text, itemStart, limit, isApply, preprocessor);
    if (header.type === "block" && text.startsWith("--", itemStart) && findDeclarationColon(text, itemStart, header.at, preprocessor) !== -1) {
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
      if (nameEnd > itemStart + 1) items.push({ kind: "at-rule", start: itemStart, end, name: text.slice(itemStart + 1, nameEnd), prelude: trimmed(text, nameEnd, delimiter), block });
    } else if (block) {
      items.push({ kind: "rule", start: itemStart, end, prelude: trimmed(text, itemStart, delimiter), block });
    } else {
      const declaration = parseDeclaration(text, itemStart, delimiter, preprocessor);
      if (declaration) items.push({ kind: "declaration", start: itemStart, end, ...declaration });
      else if (preprocessor) items.push({ kind: "call", start: itemStart, end, rulesets: detachedRulesets(text, itemStart, delimiter) });
    }
  }
  return items;
}
