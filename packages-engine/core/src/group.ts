/**
 * Grouping `{decl;decl;…}@cond`.
 *
 * A pure, textual expansion run before the whitespace split: a `{ }` group is
 * local DRY sugar that expands to individual atomic tokens and itself emits no
 * CSS. Declarations inside are `;`-separated; any `@cond` immediately following
 * the closing `}` is distributed to every declaration.
 *
 *   {bg:red;c:white;p:4}@hover   →   bg:red@hover c:white@hover p:4@hover
 *   {bg:red;c:white}            →   bg:red c:white
 *
 * `()` and `[]` inside the group are literal regions: `;`, `}`, `@` inside
 * them do not terminate the group or a declaration. Text outside groups is kept
 * verbatim, so this is safe to run over whole source strings.
 */

import { defineArrayAppend as appendOwn } from "./array-internal";
import { attachedBracketRanges, type BracketRange } from "./literal-internal";

interface LiteralState {
  blockComment?: boolean;
  closers: string[];
  quote?: string;
}

/** Consume CSS escapes, or delimiter/string characters protected inside `()` / `[]`. */
function consumeLiteral(code: string, index: number, state: LiteralState): number | undefined {
  const ch = code[index];
  if (state.blockComment) {
    if (ch === "*" && code[index + 1] === "/") {
      state.blockComment = false;
      return index + 1;
    }
    return index;
  }
  if (state.quote) {
    if (ch === "\\") return index + 1;
    if (ch === state.quote) state.quote = undefined;
    return index;
  }
  if (state.closers.length > 0 && ch === "/" && code[index + 1] === "*") {
    state.blockComment = true;
    return index + 1;
  }
  if (state.closers.length > 0 && (ch === '"' || ch === "'")) {
    state.quote = ch;
    return index;
  }
  if (ch === "\\") return index + 1;
  if (ch === "(" || ch === "[") {
    appendOwn(state.closers, ch === "(" ? ")" : "]");
    return index;
  }
  if (ch === state.closers.at(-1)) {
    state.closers.pop();
    return index;
  }
}

interface GroupBoundary {
  index: number;
  kind: "close" | "host" | "limit" | "open";
}

/** Find the next group boundary, respecting `()`/`[]` literal regions. */
function findClassGroupBoundary(code: string, open: number, limit = code.length): GroupBoundary {
  const state: LiteralState = { closers: [] };
  for (let i = open + 1; i < limit; i++) {
    const ch = code[i];
    const consumed = consumeLiteral(code, i, state);
    if (consumed !== undefined) {
      i = consumed;
      continue;
    }
    if (state.closers.length === 0) {
      if (ch === "}") return { index: i, kind: "close" };
      if (ch === "{") return { index: i, kind: "open" };
    }
  }
  return { index: limit, kind: "limit" };
}

function findHostGroupBoundary(code: string, open: number, limit = code.length): GroupBoundary {
  const state: LiteralState = { closers: [] };
  const expression = createHostExpressionState();
  for (let i = open + 1; i < limit; i++) {
    const ch = code[i];
    const consumed = consumeLiteral(code, i, state);
    if (consumed !== undefined) {
      i = consumed;
      continue;
    }
    if (state.closers.length > 0) continue;
    if (ch === "}") return { index: i, kind: "close" };
    if (ch === "{") return { index: i, kind: "open" };
    if (ch === "'" || ch === '"' || ch === "`" || (ch === "/" && (code[i + 1] === "/" || code[i + 1] === "*" || startsRegexLiteral(code, i, expression.forceRegex, expression.canEnd)))) {
      return { index: i, kind: "host" };
    }
    if (!/\s/.test(ch)) expression.forceRegex = false;
    expression.canEnd = updateExpressionEndState(code, i, expression.canEnd, expression);
  }
  return { index: limit, kind: "limit" };
}

const trailingConditionBoundaryRE = /[\s'"`;{},\])]/;

function isTrailingConditionBoundary(code: string, index: number): boolean {
  const ch = code[index]!;
  return trailingConditionBoundaryRE.test(ch) || (ch === "/" && (code[index + 1] === "/" || code[index + 1] === "*"));
}

/** Read the `@cond` run immediately after `}`, stopping at a host boundary. */
function readTrailingConditions(code: string, from: number, limit = code.length): { conds: string; end: number } {
  if (code[from] !== "@") return { conds: "", end: from };
  const state: LiteralState = { closers: [] };
  let i = from;
  for (; i < limit; i++) {
    const consumed = consumeLiteral(code, i, state);
    if (consumed !== undefined) {
      i = consumed;
      continue;
    }
    if (state.closers.length === 0 && isTrailingConditionBoundary(code, i)) break;
  }
  // An escape as the last unit before `limit` consumes the unit after it.
  const end = Math.min(i, limit);
  return { conds: code.slice(from, end), end };
}

/** A group's `!` and `@` conditions after its `}`; the `!` makes every member important. */
function readGroupSuffix(code: string, from: number, limit = code.length): { conds: string; end: number; important: boolean } {
  const important = code[from] === "!" && (from + 1 >= limit || code[from + 1] === "@" || isTrailingConditionBoundary(code, from + 1));
  return { ...readTrailingConditions(code, from + Number(important), limit), important };
}

const skipKeyRE = /@teacss-skip-bracket-[\da-z]{6}/y;

/** The member with `!` before its own conditions, as `p:4@md` becomes `p:4!@md`; a masked bracket's key is part of the declaration. */
function groupMember(member: string, important: boolean): string {
  if (!important) return member;
  const state: LiteralState = { closers: [] };
  let index = 0;
  for (; index < member.length; index++) {
    const consumed = consumeLiteral(member, index, state);
    if (consumed !== undefined) {
      index = consumed;
      continue;
    }
    if (state.closers.length > 0 || member[index] !== "@") continue;
    skipKeyRE.lastIndex = index;
    if (!skipKeyRE.test(member)) break;
    index = skipKeyRE.lastIndex - 1;
  }
  const declaration = member.slice(0, index);
  return `${declaration}${declaration.endsWith("!") ? "" : "!"}${member.slice(index)}`;
}

/** Keep host classification semicolon-only; expansion also splits settled inner members. */
function splitDeclarations(body: string, includeWhitespace = false): string[] {
  const out: string[] = [];
  const state: LiteralState = { closers: [] };
  let start = 0;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    const consumed = consumeLiteral(body, i, state);
    if (consumed !== undefined) {
      i = consumed;
      continue;
    }
    if ((ch === ";" || (includeWhitespace && /\s/.test(ch))) && state.closers.length === 0) {
      appendOwn(out, body.slice(start, i));
      start = i + 1;
    }
  }
  appendOwn(out, body.slice(start));
  return out.map((s) => s.trim()).filter(Boolean);
}

// A provisional JSX match can span a TypeScript angle assertion through a
// close-like string. Only syntax that cannot be a JSX expression is safe to
// recover as a TeaCSS group while the main scanner is in JSX text mode.
function isUnambiguousJsxTextGroupBody(body: string): boolean {
  const state: LiteralState = { closers: [] };
  let hasColon = false;
  let hasQuestion = false;
  for (let index = 0; index < body.length; index++) {
    const char = body[index];
    const consumed = consumeLiteral(body, index, state);
    if (consumed !== undefined) {
      index = consumed;
      continue;
    }
    if (state.closers.length > 0) continue;
    if (char === "<" && jsxTagCandidate(body, index)) return false;
    if (char === ";") return true;
    if (char === ":") hasColon = true;
    else if (char === "?") hasQuestion = true;
  }
  return hasColon && !hasQuestion;
}

interface ExpandedJsxTextGroup {
  end: number;
  value: string;
}

function expandUnambiguousJsxTextGroup(code: string, open: number): ExpandedJsxTextGroup | undefined {
  const boundary = findHostGroupBoundary(code, open);
  if (boundary.kind !== "close") return;
  const body = code.slice(open + 1, boundary.index);
  if (!isUnambiguousJsxTextGroupBody(body)) return;
  const declarations = splitDeclarations(body, true);
  if (declarations.length === 0) return;
  const { conds, end, important } = readGroupSuffix(code, boundary.index + 1);
  return {
    end,
    value: declarations.map((declaration) => `${groupMember(declaration, important)}${conds}`).join(" "),
  };
}

/**
 * The first nested `{` of the text group opened at `open`, when its own members, the body
 * without the nested groups, read as unambiguously as a flat group's.
 */
function nestedJsxTextGroupOpening(code: string, open: number): number | undefined {
  let own = "";
  let firstNested: number | undefined;
  let depth = 0;
  for (let from = open; ; ) {
    const boundary = findHostGroupBoundary(code, from);
    if (boundary.kind === "open") {
      if (depth === 0) {
        own += code.slice(from + 1, boundary.index);
        firstNested ??= boundary.index;
      }
      depth++;
    } else if (boundary.kind === "close") {
      if (depth === 0) {
        own += code.slice(from + 1, boundary.index);
        break;
      }
      depth--;
    } else {
      return;
    }
    from = boundary.index;
  }
  return isUnambiguousJsxTextGroupBody(own) ? firstNested : undefined;
}

type HostQuote = "'" | '"';

interface CssBlockState {
  blockComment: boolean;
  depth: number;
  lineComment: boolean;
  parenDepth: number;
  quote?: HostQuote;
}

interface TemplateFrame {
  classLiteral: boolean;
  css?: CssBlockState;
  cssBoundary: number;
  groupLimit: number;
  inText: boolean;
  interpolationDepth: number;
}

interface JsxRootFrame {
  baseDepth: number;
  resumeExpression: boolean;
}

function escapedSequenceEnd(code: string, slash: number, templateText = false): number {
  const escaped = slash + 1;
  if (escaped >= code.length) return code.length;
  if (code[escaped] === "\r" && code[escaped + 1] === "\n") return escaped + 2;
  if (templateText && code[escaped] === "$" && code[escaped + 1] === "{") return escaped + 2;
  if (code[escaped] === "u" && code[escaped + 1] === "{") {
    let close = escaped + 2;
    while (/[0-9a-f]/i.test(code[close] ?? "")) close++;
    if (close > escaped + 2 && code[close] === "}") return close + 1;
  }
  return escaped + 1;
}

function consumeCssBlock(code: string, index: number, state: CssBlockState): number {
  const ch = code[index];
  if (state.lineComment) {
    if (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") state.lineComment = false;
    return index + 1;
  }
  if (state.blockComment) {
    if (ch === "*" && code[index + 1] === "/") {
      state.blockComment = false;
      return index + 2;
    }
    return index + 1;
  }
  if (state.quote) {
    if (ch === "\\") return escapedSequenceEnd(code, index);
    if (ch === state.quote) state.quote = undefined;
    return index + 1;
  }
  if (ch === "\\") return escapedSequenceEnd(code, index);
  if (ch === "/" && code[index + 1] === "*") {
    state.blockComment = true;
    return index + 2;
  }
  if (ch === "/" && code[index + 1] === "/" && state.parenDepth === 0) {
    state.lineComment = true;
    return index + 2;
  }
  if (ch === "'" || ch === '"') {
    state.quote = ch;
  } else if (ch === "(") {
    state.parenDepth++;
  } else if (ch === ")" && state.parenDepth > 0) {
    state.parenDepth--;
  } else if (ch === "{" && state.parenDepth === 0) {
    state.depth++;
  } else if (ch === "}" && state.parenDepth === 0) {
    state.depth--;
  }
  return index + 1;
}

function findCssBlockEnd(code: string, open: number, limit: number): number {
  const state: CssBlockState = { blockComment: false, depth: 1, lineComment: false, parenDepth: 0 };
  for (let index = open + 1; index < limit; ) {
    const current = index;
    index = consumeCssBlock(code, index, state);
    if (state.depth === 0) return current;
  }
  return -1;
}

/**
 * Whether the block from `open` to its `}` at `end` can only be a TeaCSS group: a `}` followed by
 * `!` or `@`, or a `{` right after `{` or `;` with no selector, is never CSS. A `${…}`
 * interpolation's `}` proves nothing.
 */
function isTeaGroupBlock(code: string, open: number, end: number): boolean {
  const state: CssBlockState = { blockComment: false, depth: 1, lineComment: false, parenDepth: 0 };
  const interpolations = [false];
  let previous = "{";
  for (let index = open + 1; index <= end; ) {
    const ch = code[index];
    const inLiteral = state.quote !== undefined || state.blockComment || state.lineComment;
    const parenDepth = state.parenDepth;
    const after = consumeCssBlock(code, index, state);
    if (inLiteral || after !== index + 1) {
      index = after;
      continue;
    }
    if (parenDepth === 0 && ch === "{") {
      if (previous === "{" || previous === ";") return true;
      appendOwn(interpolations, previous === "$");
    } else if (parenDepth === 0 && ch === "}" && interpolations.pop() === false && (code[index + 1] === "!" || code[index + 1] === "@")) {
      return true;
    }
    if (!/\s/.test(ch)) previous = ch;
    index = after;
  }
  return false;
}

const hostExpressionBoundaryChars = "=([{,:>)$?|&.!~+-*/%^<";
const hostExpressionBoundaryWords = new Set([
  "as",
  "assert",
  "await",
  "case",
  "catch",
  "class",
  "const",
  "default",
  "delete",
  "do",
  "else",
  "export",
  "extends",
  "finally",
  "implements",
  "import",
  "in",
  "instanceof",
  "is",
  "keyof",
  "let",
  "new",
  "of",
  "return",
  "satisfies",
  "static",
  "throw",
  "type",
  "typeof",
  "try",
  "var",
  "void",
  "with",
  "yield",
]);
const regexExpressionBoundaryChars = "=([{,:;!?&|+-*%^~<>";
const regexExpressionBoundaryWords = new Set(["await", "case", "delete", "do", "else", "in", "new", "of", "return", "throw", "typeof", "void", "yield"]);
const regexControlStatementWords = new Set(["catch", "for", "if", "switch", "while", "with"]);
const cssBareElementSelectorRE =
  /^(?:a|abbr|address|animate|animateMotion|animateTransform|annotation|area|article|aside|audio|b|base|bdi|bdo|blockquote|body|br|button|canvas|caption|circle|cite|clipPath|code|col|colgroup|data|datalist|dd|defs|del|desc|details|dfn|dialog|discard|div|dl|dt|ellipse|em|embed|feBlend|feColorMatrix|feComponentTransfer|feComposite|feConvolveMatrix|feDiffuseLighting|feDisplacementMap|feDistantLight|feDropShadow|feFlood|feFuncA|feFuncB|feFuncG|feFuncR|feGaussianBlur|feImage|feMerge|feMergeNode|feMorphology|feOffset|fePointLight|feSpecularLighting|feSpotLight|feTile|feTurbulence|fieldset|figcaption|figure|filter|footer|foreignObject|form|g|h[1-6]|head|header|hgroup|hr|html|i|iframe|image|img|input|ins|kbd|label|legend|li|line|linearGradient|link|maction|maligngroup|malignmark|main|map|mark|marker|mask|math|menu|meta|metadata|meter|menclose|merror|mfenced|mfrac|mglyph|mi|mlabeledtr|mlongdiv|mmultiscripts|mn|mo|mover|mpadded|mpath|mphantom|mprescripts|mroot|mrow|ms|mscarries|mscarry|msgroup|msline|mspace|msqrt|msrow|mstack|mstyle|msub|msubsup|msup|mtable|mtd|mtext|mtr|munder|munderover|nav|noscript|object|ol|optgroup|option|output|p|path|pattern|picture|polygon|polyline|pre|progress|q|radialGradient|rect|rp|rt|ruby|s|samp|script|search|section|select|selectedcontent|semantics|set|slot|small|source|span|stop|strong|style|sub|summary|sup|svg|switch|symbol|table|tbody|td|template|text|textPath|textarea|tfoot|th|thead|time|title|tr|track|tspan|u|ul|use|var|video|view|wbr|[a-z][-\w]*-[\w-]+)$/i;
const cssIdentifierRE = /^(?:--|-?)[_a-z][-\w]*$/i;
const cssPercentageRE = /^[+-]?(?:(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)%$/i;

function isCssKeyframeSelector(selector: string): boolean {
  if (/^(?:from|to)$/i.test(selector) || cssPercentageRE.test(selector)) return true;
  const space = selector.search(/\s/u);
  if (space < 1) return false;
  const percentage = selector.slice(space).trim();
  return cssIdentifierRE.test(selector.slice(0, space)) && cssPercentageRE.test(percentage);
}

function hasFunctionDeclarationPrefix(code: string, open: number, lowerBound = 0): boolean {
  const prefix = code.slice(lowerBound, open);
  return /(?:^|[;}\n\r])\s*(?:(?:export|default|declare|async)\s+)*function(?:\s*\*)?[\s\S]*$/.test(prefix);
}

function hasFunctionLikePrefix(code: string, open: number, lowerBound = 0): boolean {
  return /\bfunction(?:\s*\*)?[\s\S]*$/.test(code.slice(lowerBound, open));
}

function hasClassDeclarationPrefix(code: string, open: number, lowerBound = 0): boolean {
  const prefix = code.slice(lowerBound, open);
  return /(?:^|[;{}\n\r])\s*(?:(?:export|default|declare|abstract)\s+)*(?:class|interface|namespace|enum|module|global)\b[^{};]*$/.test(prefix);
}

function hasClassLikePrefix(code: string, open: number, lowerBound = 0): boolean {
  return /(?:^|[^\w$])(?:abstract\s+)?class\b[^{};]*$/.test(code.slice(lowerBound, open));
}

function hasHostBlockDeclarationPrefix(code: string, open: number, lowerBound = 0): boolean {
  return hasClassDeclarationPrefix(code, open, lowerBound) || hasClassLikePrefix(code, open, lowerBound) || hasFunctionLikePrefix(code, open, lowerBound);
}

function cssSelectorBoundary(prefix: string, insideTemplate: boolean): number {
  let boundary = -1;
  let bracketDepth = 0;
  let interpolationDepth = 0;
  let parenDepth = 0;
  let quote: HostQuote | undefined;
  for (let index = 0; index < prefix.length; index++) {
    const ch = prefix[index];
    if (quote) {
      if (ch === "\\") index++;
      else if (ch === quote) quote = undefined;
      continue;
    }
    if (interpolationDepth > 0) {
      if (ch === "\\") {
        index++;
      } else if (ch === "'" || ch === '"') {
        quote = ch;
      } else if (ch === "{") {
        interpolationDepth++;
      } else if (ch === "}") {
        interpolationDepth--;
      }
      continue;
    }
    if (((insideTemplate && ch === "$") || ch === "#" || ch === "@") && prefix[index + 1] === "{") {
      interpolationDepth = 1;
      index++;
      continue;
    }
    if (ch === "\\") {
      index++;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === "[") bracketDepth++;
    else if (ch === "]" && bracketDepth > 0) bracketDepth--;
    else if (ch === "(") parenDepth++;
    else if (ch === ")" && parenDepth > 0) parenDepth--;
    else if (bracketDepth === 0 && parenDepth === 0 && (ch === ";" || ch === "{" || ch === "}" || ch === "\n" || ch === "\r" || (insideTemplate && ch === "`"))) boundary = index;
  }
  return boundary;
}

function containsNonAscii(value: string): boolean {
  for (const character of value) {
    if ((character.codePointAt(0) ?? 0) > 0x7f) return true;
  }
  return false;
}

function hasHostCssBlockPrefix(code: string, open: number, insideTemplate = false, lowerBound = 0): boolean {
  const prefix = code.slice(lowerBound, open);
  const boundary = cssSelectorBoundary(prefix, insideTemplate);
  const selector = prefix.slice(boundary + 1).trim();
  if (selector.length === 0) return false;
  const bareSelectors = selector.split(/\s*(?:,|>|\+|~)\s*|\s+/).filter(Boolean);
  const keyframeSelectors = selector.split(",").map((part) => part.trim());
  return (
    /^@(?:-[a-z]+-)?[a-z][-\w]*\b/i.test(selector) ||
    /^%[-_a-z][-\w]*$/i.test(selector) ||
    /(?:^|[\s>+~,])(?:&|[-_a-z][-\w]*|\*)?(?:[.#](?=\S)|\[[^\]]*\])/i.test(selector) ||
    /(?:^|[\s>+~,])(?:\*|[-\w]+)\|(?:\*|[-\w]+)(?=$|[\s.#:[>+~,])/i.test(selector) ||
    /^(?:(?:[a-z][-\w]*)?|&):{1,2}[-\w(]/i.test(selector) ||
    /(?:^|[\s>+~,])\\[0-9a-f]{1,6}\s?/i.test(selector) ||
    containsNonAscii(selector) ||
    (insideTemplate && selector.includes("${")) ||
    selector.includes("#{") ||
    selector.includes("@{") ||
    keyframeSelectors.every(isCssKeyframeSelector) ||
    (bareSelectors.length > 0 && bareSelectors.every((part) => part === "*" || cssBareElementSelectorRE.test(part)))
  );
}

function startsWithQuotedHostKey(code: string, open: number): boolean {
  let index = open + 1;
  while (/\s/.test(code[index] ?? "")) index++;
  const quote = code[index];
  if (quote !== "'" && quote !== '"') return false;
  for (index++; index < code.length; index++) {
    const ch = code[index];
    if (ch === "\\") {
      index++;
    } else if (ch === quote) {
      index++;
      while (/\s/.test(code[index] ?? "")) index++;
      return code[index] === ":";
    }
  }
  return false;
}

function startsWithHostSpread(code: string, open: number): boolean {
  let index = open + 1;
  while (/\s/.test(code[index] ?? "")) index++;
  return code.startsWith("...", index);
}

function isEscapedAt(code: string, index: number): boolean {
  let slashes = 0;
  for (index--; index >= 0 && code[index] === "\\"; index--) slashes++;
  return slashes % 2 === 1;
}

function hasHostExpressionBoundary(code: string, open: number, declarationBoundary = 0): boolean {
  let before = open - 1;
  while (before >= 0 && /\s/.test(code[before])) before--;
  if (before < 0) return false;
  if (hostExpressionBoundaryChars.includes(code[before])) return true;

  const wordEnd = before + 1;
  while (before >= 0 && /[\w$]/.test(code[before])) before--;
  const word = code.slice(before + 1, wordEnd);
  return hostExpressionBoundaryWords.has(word) || hasHostBlockDeclarationPrefix(code, open, declarationBoundary);
}

const hostBlockWords = new Set(["catch", "class", "do", "else", "finally", "switch", "try"]);
const hostStatementBodyRE = /^(?:(?:await\s+)?using|break|class|const|continue|debugger|declare|do|enum|export|for|function|if|import|interface|let|namespace|return|switch|throw|try|type|var|while|with)(?=$|[\s;(){}])/;
const hostExpressionStatementRE = /^(?:await\s+)?[$_\p{ID_Start}][$\p{ID_Continue}]*(?:\s*(?:(?:\.|\?\.)\s*#?[$_\p{ID_Start}][$\p{ID_Continue}]*|(?:\?\.)?\[[^\]]+\]))*\s*(?:(?:\?\.)?\(|\+\+|--|[-+*/%&|^]?=(?!=|>))/u;
const hostMemberReadStatementRE = /^(?:await\s+)?[$_\p{ID_Start}][$\p{ID_Continue}]*\s*(?:(?:\.|\?\.)\s*#?[$_\p{ID_Start}][$\p{ID_Continue}]*)+\s*$/u;
const hostComputedMemberReadStatementRE = /^(?:await\s+)?[$_\p{ID_Start}][$\p{ID_Continue}]*(?:\s*(?:\.|\?\.)\s*#?[$_\p{ID_Start}][$\p{ID_Continue}]*)*\s*(?:\?\.)?\[[^\]]+\]\s*$/u;
const hostConstructStatementRE = /^new\s+(?:class\b|function\b|[$_\p{ID_Start}])/u;
const hostParenthesizedExpressionStatementRE = /^\([\s\S]*\)$/;
const hostParenthesizedCallStatementRE = /^\([\s\S]*\)\s*(?:\(|\?\.|\.)/;
const hostUnaryStatementRE = /^(?:(?:await|delete|typeof|void)\s+\S|yield(?:\s+\S|\s*\*\s*\S))/u;
const hostPrefixUnaryStatementRE = /^(?:\+\+|--|!|~)\s*\S/u;
const hostArrayAssignmentStatementRE = /^\[[\s\S]*\]\s*=(?!=|>)/;
const hostTypeOperatorWords = new Set(["as", "in", "instanceof", "satisfies"]);
const hostComputedAssignmentRE = /^(?:=(?!=|>)|\+=|-=|\*\*=|\*=|\/=|%=|&&=|&=|\|\|=|\|=|\^=|\?\?=|<<=|>>>=|>>=)/;
const hostNumberPrefixRE = /^(?:(?:0[xX][\da-fA-F](?:_?[\da-fA-F])*|0[bB][01](?:_?[01])*|0[oO][0-7](?:_?[0-7])*)n?|(?:\d(?:_?\d)*)n|(?:\d(?:_?\d)*\.(?:\d(?:_?\d)*)?|\.\d(?:_?\d)*)(?:[eE][+-]?\d(?:_?\d)*)?|\d(?:_?\d)*(?:[eE][+-]?\d(?:_?\d)*)?)/;

type TeaTokenStructure = "condition" | "declaration" | "important";

function teaTokenStructure(declaration: string): TeaTokenStructure | undefined {
  const literal: LiteralState = { closers: [] };
  let bodyStarted = false;
  let bodyHasWhitespace = false;
  for (let index = 0; index < declaration.length; index++) {
    const char = declaration[index];
    const wasTopLevel = literal.closers.length === 0;
    const consumed = consumeLiteral(declaration, index, literal);
    if (consumed !== undefined) {
      if (wasTopLevel && (char === "(" || char === "[")) bodyStarted = true;
      index = consumed;
      continue;
    }
    if (literal.closers.length > 0) continue;
    if (char === ":" || char === "@") {
      if (!bodyStarted || bodyHasWhitespace) return;
      return char === ":" ? "declaration" : "condition";
    }
    if (char === "!" && index === declaration.length - 1) {
      if (!bodyStarted || bodyHasWhitespace) return;
      return "important";
    }
    if (/\s/u.test(char)) {
      bodyHasWhitespace = true;
    } else {
      bodyStarted = true;
    }
  }
}

function isClearlyHostUnaryStatement(declaration: string, singleDeclaration: boolean): boolean {
  if (hostUnaryStatementRE.test(declaration)) return true;
  if (!hostPrefixUnaryStatementRE.test(declaration)) return false;
  const structure = teaTokenStructure(declaration);
  return structure === undefined || (singleDeclaration && structure === "important");
}

function isClearlyHostArrayAssignmentStatement(declaration: string, singleDeclaration: boolean): boolean {
  if (!hostArrayAssignmentStatementRE.test(declaration)) return false;
  const structure = teaTokenStructure(declaration);
  return structure === undefined || (singleDeclaration && structure === "important");
}

function hostLiteralEnd(code: string, start: number): number | undefined {
  const literal: LiteralState = { closers: [] };
  for (let index = start; index < code.length; index++) {
    const consumed = consumeLiteral(code, index, literal);
    if (consumed === undefined) continue;
    index = consumed;
    if (literal.closers.length === 0) return index + 1;
  }
}

function compactTeaDeclarationSeparator(declaration: string): number {
  const literal: LiteralState = { closers: [] };
  let separator = -1;
  for (let index = 0; index < declaration.length; index++) {
    const consumed = consumeLiteral(declaration, index, literal);
    if (consumed !== undefined) {
      index = consumed;
      continue;
    }
    if (literal.closers.length > 0) continue;
    if (/\s/u.test(declaration[index]!)) return -1;
    if (separator === -1 && (declaration[index] === ":" || declaration[index] === "@") && index > 0) separator = index;
  }
  return separator;
}

function isClearlyHostChainedExpressionStatement(declaration: string, singleDeclaration: boolean): boolean {
  const skipWhitespace = (from: number): number => {
    while (from < declaration.length && /\s/u.test(declaration[from]!)) from++;
    return from;
  };
  let index = 0;
  while (declaration[index] === "+" || declaration[index] === "-") {
    index = skipWhitespace(index + 1);
  }
  let identifier = hostIdentifier(declaration, index);
  if (identifier?.value === "await" && /\s/u.test(declaration[identifier.end] ?? "")) {
    index = skipWhitespace(identifier.end);
    identifier = hostIdentifier(declaration, index);
  }
  let primary: "array" | "identifier" | "number" | "parenthesized";
  if (identifier !== undefined) {
    primary = "identifier";
    index = identifier.end;
  } else if (declaration[index] === "[" || declaration[index] === "(") {
    const end = hostLiteralEnd(declaration, index);
    if (end === undefined) return false;
    primary = declaration[index] === "[" ? "array" : "parenthesized";
    index = end;
  } else {
    const number = hostNumberPrefixRE.exec(declaration.slice(index));
    if (number === null) return false;
    primary = "number";
    index += number[0].length;
  }
  let sawMember = false;
  let terminalNonNull = false;
  while (index < declaration.length) {
    const segmentStart = index;
    index = skipWhitespace(index);
    if (declaration[index] === "!" && declaration[index + 1] !== "=") {
      terminalNonNull = true;
      index++;
      continue;
    }
    if (declaration[index] === "(" || declaration.startsWith("?.(", index)) return true;
    if (declaration.startsWith("?.", index)) {
      index = skipWhitespace(index + 2);
    } else if (declaration[index] === ".") {
      index = skipWhitespace(index + 1);
    } else if (declaration[index] !== "[") {
      index = segmentStart;
      break;
    }
    if (declaration[index] === "[") {
      const end = hostLiteralEnd(declaration, index);
      if (end === undefined) return false;
      sawMember = true;
      terminalNonNull = false;
      index = end;
      continue;
    }
    if (declaration[index] === "#") index++;
    identifier = hostIdentifier(declaration, index);
    if (identifier === undefined) return false;
    sawMember = true;
    terminalNonNull = false;
    index = identifier.end;
  }
  index = skipWhitespace(index);
  if (declaration[index] === "(" || declaration.startsWith("?.(", index)) return true;
  if (sawMember && declaration.slice(index).trim().length === 0) {
    return !terminalNonNull || teaTokenStructure(declaration) !== "important" || singleDeclaration;
  }
  if (primary === "array" && !sawMember) return false;
  if (declaration.startsWith("++", index) || declaration.startsWith("--", index)) {
    return declaration.slice(index + 2).trim().length === 0;
  }
  const assignment = hostComputedAssignmentRE.exec(declaration.slice(index));
  return assignment !== null && declaration.slice(index + assignment[0].length).trim().length > 0;
}

function hasClearlyHostExpressionOperator(declaration: string): boolean {
  const teaSeparator = compactTeaDeclarationSeparator(declaration);
  const hasOperands = (index: number, width: number): boolean => {
    let before = index - 1;
    while (before >= 0 && /\s/.test(declaration[before])) before--;
    let after = index + width;
    while (after < declaration.length && /\s/.test(declaration[after])) after++;
    return before >= 0 && declaration[before] !== ":" && after < declaration.length;
  };
  const hasWordOperatorOperands = (operator: string, index: number, end: number): boolean => {
    const immediateBefore = declaration[index - 1] ?? "";
    const immediateAfter = declaration[end] ?? "";
    if (!/\s/u.test(immediateBefore) && !")!]".includes(immediateBefore)) return false;
    if (!/\s/u.test(immediateAfter) && !"([".includes(immediateAfter) && !((operator === "in" || operator === "instanceof") && "!~+-".includes(immediateAfter)) && !((operator === "as" || operator === "satisfies") && immediateAfter === "-")) return false;
    return hasOperands(index, end - index);
  };
  const literal: LiteralState = { closers: [] };
  for (let index = 0; index < declaration.length; index++) {
    const char = declaration[index];
    const consumed = consumeLiteral(declaration, index, literal);
    if (consumed !== undefined) {
      index = consumed;
      continue;
    }
    if (literal.closers.length > 0) continue;
    if (teaSeparator >= 0 && index > teaSeparator) continue;
    const next = declaration[index + 1];
    const identifier = hostIdentifier(declaration, index);
    if (identifier !== undefined) {
      if (hostTypeOperatorWords.has(identifier.value) && hasWordOperatorOperands(identifier.value, index, identifier.end)) return true;
      index = identifier.end - 1;
      continue;
    }
    if ((char === "?" || char === "<" || char === ">") && hasOperands(index, next === char || next === "=" || (char === "?" && next === ".") ? 2 : 1)) return true;
    if (((char === "=" && next === "=") || (char === "!" && next === "=") || (char === "&" && next === "&") || (char === "|" && next === "|") || (char === "*" && next === "*")) && hasOperands(index, 2)) return true;
    if ("+-*/%&|^".includes(char) && (/\s/.test(declaration[index - 1] ?? "") || /\s/.test(next ?? "")) && hasOperands(index, 1)) return true;
    if (char === "," && (/\s/.test(declaration[index - 1] ?? "") || /\s/.test(next ?? "")) && hasOperands(index, 1)) return true;
  }
  return false;
}

function isClearlyHostStatementBlock(code: string, open: number): boolean {
  const boundary = findHostGroupBoundary(code, open);
  if (boundary.kind === "open") return true;
  if (boundary.kind !== "close") return false;
  const declarations = splitDeclarations(code.slice(open + 1, boundary.index));
  if (declarations.length === 0) return true;
  const singleDeclaration = declarations.length === 1;
  return declarations.some(
    (declaration) =>
      hostStatementBodyRE.test(declaration) ||
      hostExpressionStatementRE.test(declaration) ||
      hostMemberReadStatementRE.test(declaration) ||
      hostComputedMemberReadStatementRE.test(declaration) ||
      isClearlyHostChainedExpressionStatement(declaration, singleDeclaration) ||
      hostConstructStatementRE.test(declaration) ||
      hostParenthesizedExpressionStatementRE.test(declaration) ||
      hostParenthesizedCallStatementRE.test(declaration) ||
      isClearlyHostUnaryStatement(declaration, singleDeclaration) ||
      isClearlyHostArrayAssignmentStatement(declaration, singleDeclaration) ||
      hasClearlyHostExpressionOperator(declaration),
  );
}

function isHostBlockOpening(code: string, open: number, declarationBoundary = 0, parenDepth = 0, lastSignificant = ""): boolean {
  if (":|&=,(".includes(lastSignificant)) return false;
  let before = open - 1;
  while (before >= 0 && /\s/.test(code[before])) before--;
  const prefix = code.slice(declarationBoundary, open);
  if (hasFunctionLikePrefix(code, open, declarationBoundary)) {
    if (parenDepth > 0 || ":|&=,(".includes(code[before] ?? "")) return false;
    return hasFunctionDeclarationPrefix(code, open, declarationBoundary);
  }
  if (/\bclass\b[^;]*$/.test(prefix)) return hasClassDeclarationPrefix(code, open, declarationBoundary);
  if (code[before] === ")" || code[before] === ">") return code.slice(Math.max(declarationBoundary, before - 1), before + 1) !== "=>";
  const wordEnd = before + 1;
  while (before >= 0 && /[\w$]/.test(code[before])) before--;
  const word = code.slice(before + 1, wordEnd);
  if (hostBlockWords.has(word)) return true;
  return hasHostBlockDeclarationPrefix(code, open, declarationBoundary);
}

interface HostExpressionState {
  angleDepth: number;
  canEnd: boolean;
  classParenRoles: string[];
  forceRegex: boolean;
  labelCandidate: boolean;
  labelColon: number;
  lastSignificant: string;
  lastWord: string;
  parenKinds: string[];
  pendingFunctions: PendingFunction[];
  restrictedLineStatement: boolean;
  statementStart: boolean;
  typeDeclaration: boolean;
}

interface PendingFunction {
  kind: "B" | "O";
  phase: "after-params" | "before-params" | "params" | "return-type";
  typeCanEnd: boolean;
}

function createHostExpressionState(): HostExpressionState {
  return {
    angleDepth: 0,
    canEnd: false,
    classParenRoles: [],
    forceRegex: false,
    labelCandidate: false,
    labelColon: -1,
    lastSignificant: "",
    lastWord: "",
    parenKinds: [],
    pendingFunctions: [],
    restrictedLineStatement: false,
    statementStart: true,
    typeDeclaration: false,
  };
}

const statementPrefixWords = new Set(["abstract", "async", "declare", "default", "export"]);
const typePrefixWords = new Set(["abstract", "asserts", "extends", "in", "infer", "is", "keyof", "new", "readonly", "typeof", "unique"]);

function updatePendingReturnTypeWord(state: HostExpressionState, word: string): void {
  const pending = state.pendingFunctions.at(-1);
  if (pending?.phase === "return-type") pending.typeCanEnd = !typePrefixWords.has(word);
}

function updatePendingReturnTypeSymbol(state: HostExpressionState, symbol: string, canEnd: boolean): void {
  const pending = state.pendingFunctions.at(-1);
  if (pending?.phase !== "return-type") return;
  if ("|&?:=,(".includes(symbol) || symbol === "[" || symbol === "<") pending.typeCanEnd = false;
  else if (canEnd || symbol === "]" || symbol === ">" || symbol === ")") pending.typeCanEnd = true;
}

function pendingFunctionBraceKind(state: HostExpressionState): string | undefined {
  const pending = state.pendingFunctions.at(-1);
  if (!pending) return;
  if (pending.phase === "after-params") {
    state.pendingFunctions.pop();
    return pending.kind;
  }
  if (pending.phase === "return-type") {
    if (!pending.typeCanEnd) return "T";
    state.pendingFunctions.pop();
    return pending.kind;
  }
  return "O";
}

function applyRestrictedLineBoundary(state: HostExpressionState, braceDepth: number): boolean {
  if (!state.restrictedLineStatement && !(state.typeDeclaration && braceDepth === 0 && state.canEnd)) return false;
  state.canEnd = false;
  state.forceRegex = true;
  state.labelCandidate = false;
  state.labelColon = -1;
  state.lastSignificant = "";
  state.lastWord = "";
  state.restrictedLineStatement = false;
  state.statementStart = true;
  state.typeDeclaration = false;
  return true;
}

/**
 * A `;` ends a statement, and a statement can never be mid-signature — so it
 * discards the function whose body the scanner is still waiting for. Inside a
 * return type (`{a:string;b:number}`) the same character separates members
 * instead, and discarding there loses the record that turns the next `{` into
 * that function's body.
 */
function applySemicolonBoundary(state: HostExpressionState, insideReturnType = false): void {
  state.labelCandidate = false;
  state.labelColon = -1;
  state.lastSignificant = ";";
  state.lastWord = "";
  if (!insideReturnType) state.pendingFunctions.length = 0;
  state.restrictedLineStatement = false;
  state.statementStart = true;
  state.typeDeclaration = false;
}

function markExpressionEnd(state: HostExpressionState, symbol: string): void {
  state.canEnd = true;
  state.forceRegex = false;
  state.labelCandidate = false;
  state.labelColon = -1;
  state.lastSignificant = symbol;
  state.lastWord = "";
  state.statementStart = false;
  updatePendingReturnTypeSymbol(state, symbol, true);
}

function isLikelyGenericOpening(code: string, index: number, canEnd: boolean): boolean {
  if (!canEnd || /\s/.test(code[index - 1] ?? "")) return false;
  let after = index + 1;
  while (/\s/.test(code[after] ?? "")) after++;
  return /[A-Z_$\p{ID_Start}]/u.test(code[after] ?? "");
}

function updateExpressionEndState(code: string, index: number, current: boolean, state?: HostExpressionState): boolean {
  const ch = code[index];
  const previousWord = state?.lastWord ?? "";
  if (/\s/.test(ch ?? "")) return current;
  if (/[\w$\p{ID_Continue}]/u.test(ch ?? "")) {
    if (/[\w$\p{ID_Continue}]/u.test(code[index + 1] ?? "")) return current;
    let start = index;
    while (start > 0 && /[\w$\p{ID_Continue}]/u.test(code[start - 1] ?? "")) start--;
    const word = code.slice(start, index + 1);
    let beforeWord = start - 1;
    while (beforeWord >= 0 && /\s/.test(code[beforeWord] ?? "")) beforeWord--;
    const propertyAccess = code[beforeWord] === "." || code[beforeWord] === "#";
    if (state) {
      const wasStatementStart = state.statementStart;
      state.labelCandidate = wasStatementStart;
      state.labelColon = -1;
      state.lastSignificant = "word";
      state.lastWord = propertyAccess ? "" : word;
      if (!propertyAccess && word === "function") {
        appendOwn(state.pendingFunctions, {
          kind: wasStatementStart ? "B" : "O",
          phase: "before-params",
          typeCanEnd: false,
        });
      } else if (!propertyAccess) {
        updatePendingReturnTypeWord(state, word);
      }
      if (!propertyAccess && wasStatementStart && (word === "type" || word === "import" || word === "interface" || word === "declare" || word === "export")) state.typeDeclaration = true;
      if (!propertyAccess && wasStatementStart && (word === "break" || word === "continue" || word === "debugger")) state.restrictedLineStatement = true;
      state.statementStart = !propertyAccess && wasStatementStart && statementPrefixWords.has(word);
    }
    return propertyAccess || !(hostExpressionBoundaryWords.has(word) || regexControlStatementWords.has(word));
  }
  if (state) {
    if (ch !== ":") state.labelCandidate = false;
    if (ch !== "{") state.labelColon = -1;
    state.lastWord = "";
    state.statementStart = false;
  }
  if (/\d/.test(ch ?? "")) {
    if (state) {
      state.lastSignificant = "number";
      updatePendingReturnTypeSymbol(state, ch, true);
    }
    return true;
  }
  if (ch === "." && current && /\d/.test(code[index - 1] ?? "")) {
    if (state) {
      state.lastSignificant = "number";
      updatePendingReturnTypeSymbol(state, ch, true);
    }
    return true;
  }
  if (ch === "]") {
    if (state) {
      state.lastSignificant = ch;
      updatePendingReturnTypeSymbol(state, ch, true);
    }
    return true;
  }
  if (ch === "[") {
    if (state) {
      state.lastSignificant = ch;
      updatePendingReturnTypeSymbol(state, ch, false);
    }
    return false;
  }
  if (ch === "(") {
    if (state) {
      const pending = state.pendingFunctions.at(-1);
      appendOwn(state.classParenRoles, previousWord === "cn" ? "C" : current || pending?.phase === "before-params" || regexControlStatementWords.has(previousWord) ? "O" : "T");
      if (pending?.phase === "before-params") {
        pending.phase = "params";
        appendOwn(state.parenKinds, "F");
      } else {
        appendOwn(state.parenKinds, regexControlStatementWords.has(previousWord) ? "1" : "0");
      }
      state.forceRegex = false;
      state.lastSignificant = ch;
      updatePendingReturnTypeSymbol(state, ch, false);
    }
    return false;
  }
  if (ch === ")") {
    if (state) {
      state.classParenRoles.pop();
      const parenKind = state.parenKinds.pop();
      state.forceRegex = parenKind === "1";
      if (parenKind === "F") {
        const pending = state.pendingFunctions.at(-1);
        if (pending?.phase === "params") pending.phase = "after-params";
      }
      state.lastSignificant = ch;
      updatePendingReturnTypeSymbol(state, ch, true);
    }
    return true;
  }
  if (ch === "<") {
    if (state) {
      if (isLikelyGenericOpening(code, index, current)) state.angleDepth++;
      state.lastSignificant = ch;
      updatePendingReturnTypeSymbol(state, ch, false);
    }
    return false;
  }
  if (ch === ">") {
    if (state?.angleDepth) {
      state.angleDepth--;
      state.lastSignificant = ch;
      updatePendingReturnTypeSymbol(state, ch, true);
      return true;
    }
    if (state) {
      state.lastSignificant = ch;
      updatePendingReturnTypeSymbol(state, ch, false);
    }
    return false;
  }
  if (ch === "+" || ch === "-") {
    if (state) state.lastSignificant = ch;
    if (code[index - 1] === ch || code[index + 1] === ch) {
      if (state) updatePendingReturnTypeSymbol(state, ch, current);
      return current;
    }
    if (state) updatePendingReturnTypeSymbol(state, ch, false);
    return false;
  }
  if (ch === ":" && state) {
    const pending = state.pendingFunctions.at(-1);
    if (pending?.phase === "after-params") {
      pending.phase = "return-type";
      pending.typeCanEnd = false;
    }
    if (state.labelCandidate) state.labelColon = index;
    state.lastSignificant = ch;
    updatePendingReturnTypeSymbol(state, ch, false);
    return false;
  }
  if (ch === "!" && code[index + 1] !== "=") {
    if (state) {
      state.lastSignificant = ch;
      updatePendingReturnTypeSymbol(state, ch, current);
    }
    return current;
  }
  if (ch === "}" || ch === "'" || ch === '"' || ch === "`") {
    if (state) {
      state.lastSignificant = ch;
      updatePendingReturnTypeSymbol(state, ch, true);
    }
    return true;
  }
  if (state) {
    state.lastSignificant = ch;
    updatePendingReturnTypeSymbol(state, ch, false);
  }
  return false;
}

function startsRegexLiteral(code: string, slash: number, forceRegex = false, canEndExpression?: boolean): boolean {
  if (code[slash + 1] === "/" || code[slash + 1] === "*") return false;
  // `</` opens a closing tag in markup; comparing against a regex literal is never meant.
  if (code[slash - 1] === "<") return false;
  if (forceRegex) return true;
  if (canEndExpression !== undefined) return !canEndExpression;
  let before = slash - 1;
  while (before >= 0 && /\s/.test(code[before])) before--;
  if (before < 0) return true;
  if ((code[before] === "+" || code[before] === "-") && code[before - 1] === code[before]) return false;
  if (code[before] === "!" && before > 0 && /[\w$)\]]/.test(code[before - 1] ?? "")) return false;
  if (code[before] === ">" && before > 0 && /[\w$)>]/.test(code[before - 1] ?? "")) return false;
  if (regexExpressionBoundaryChars.includes(code[before])) return true;

  const wordEnd = before + 1;
  while (before >= 0 && /[\w$]/.test(code[before])) before--;
  return regexExpressionBoundaryWords.has(code.slice(before + 1, wordEnd));
}

interface RegexLiteralScan {
  end: number;
  failedUntil: number;
}

function scanRegexLiteral(code: string, slash: number): RegexLiteralScan {
  let inClass = false;
  for (let index = slash + 1; index < code.length; index++) {
    const ch = code[index];
    if (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") return { end: -1, failedUntil: index };
    if (ch === "\\") {
      index++;
    } else if (ch === "[") {
      inClass = true;
    } else if (ch === "]") {
      inClass = false;
    } else if (ch === "/" && !inClass) {
      index++;
      while (/[a-z]/i.test(code[index] ?? "")) index++;
      return { end: index, failedUntil: index };
    }
  }
  return { end: -1, failedUntil: code.length };
}

interface IndexedHostFrame {
  blockComment: boolean;
  braceDepth: number;
  braceKinds: string[];
  declarationBoundary: number;
  expression: HostExpressionState;
  failedRegexUntil: number;
  kind: "host";
  lineComment: boolean;
  quote?: HostQuote;
  terminating: boolean;
}

interface IndexedTagFrame {
  blockComment: boolean;
  closing: boolean;
  kind: "tag";
  name: string;
  opening: number;
  quote?: HostQuote;
  typeEnd: number;
}

interface IndexedElementFrame {
  failedBlockCommentUntil: number;
  failedQuoteUntil: Record<HostQuote | "`", number>;
  kind: "element";
  name: string;
  opening: number;
}

interface IndexedTemplateFrame {
  kind: "template";
}

type IndexedJsxFrame = IndexedElementFrame | IndexedHostFrame | IndexedTagFrame | IndexedTemplateFrame;

interface JsxTagCandidate {
  closing: boolean;
  name: string;
  nameEnd: number;
}

function jsxTagCandidate(code: string, start: number): JsxTagCandidate | undefined {
  const closing = code[start + 1] === "/";
  const nameStart = start + (closing ? 2 : 1);
  let nameEnd = nameStart;
  if (code[nameStart] !== ">") {
    const firstCodePoint = code.codePointAt(nameStart);
    if (firstCodePoint === undefined) return;
    const firstCharacter = String.fromCodePoint(firstCodePoint);
    if (!identifierStartCharacterRE.test(firstCharacter)) return;
    nameEnd += firstCharacter.length;
    while (nameEnd < code.length) {
      const codePoint = code.codePointAt(nameEnd);
      if (codePoint === undefined) break;
      const character = String.fromCodePoint(codePoint);
      if (!identifierContinueCharacterRE.test(character) && !":.-".includes(character)) break;
      nameEnd += character.length;
    }
    const boundary = code[nameEnd];
    if (!/[\s/>]/.test(boundary ?? "") && !(boundary === "<" && !closing)) return;
  }
  return { closing, name: code.slice(nameStart, nameEnd), nameEnd };
}

const htmlVoidElements = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/**
 * An HTML void element never has a closing tag, so in markup hosts its `>` closes it. Only the
 * lowercase name counts: `<Link>` or `<Input>` is a component with children.
 */
/** JSX is told apart from comparisons by reading the code, not by the file extension. */
function infersJsx(jsxPolicy: SourceJsxPolicy): boolean {
  return jsxPolicy === "auto" || jsxPolicy === "script";
}

function isHtmlVoidTag(jsxPolicy: SourceJsxPolicy, name: string): boolean {
  return infersJsx(jsxPolicy) && htmlVoidElements.has(name);
}

/** In markup hosts a `<script>` body is script code up to its `</script>`, never markup text. */
function isHtmlScriptTag(jsxPolicy: SourceJsxPolicy, name: string): boolean {
  return infersJsx(jsxPolicy) && name === "script";
}

/**
 * Finds the `</script>` after a `<script>` opening tag that ends before `from`, or `-1`. Bodies
 * are looked up in source order, so once no closing tag follows one opening, none follows a
 * later one either.
 */
function scriptBodyEnds(code: string): (from: number) => number {
  let unclosed = false;
  return (from) => {
    if (unclosed) return -1;
    for (let close = code.indexOf("</script", from); close !== -1; close = code.indexOf("</script", close + 1)) {
      const after = code[close + 8];
      if (after !== undefined && (/\s/.test(after) || after === "/" || after === ">")) return close;
    }
    unclosed = true;
    return -1;
  };
}

const svelteClosingBlockRE = /\{\/[A-Za-z]+\s*\}/y;

/**
 * The end of a Svelte closing block tag such as `{/if}` or `{/each}` at `open`, or `-1`. Read as
 * host code it is a brace and a regular expression that runs to the next `</` on the line.
 */
function svelteClosingBlockEnd(jsxPolicy: SourceJsxPolicy, code: string, open: number): number {
  if (jsxPolicy !== "auto" || code[open + 1] !== "/") return -1;
  svelteClosingBlockRE.lastIndex = open;
  return svelteClosingBlockRE.test(code) ? svelteClosingBlockRE.lastIndex : -1;
}

function jsxTypeArgumentsEnd(code: string, start: number, cachedEnds: Map<number, number>): number {
  const cached = cachedEnds.get(start);
  if (cached !== undefined) return cached;

  let blockComment = false;
  let lineComment = false;
  const openings: number[] = [];
  let quote: HostQuote | "`" | undefined;
  for (let index = start; index < code.length; index++) {
    const char = code[index];
    const next = code[index + 1];
    if (lineComment) {
      if (char === "\n" || char === "\r" || char === "\u2028" || char === "\u2029") lineComment = false;
    } else if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        index++;
      }
    } else if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
    } else if (char === "/" && next === "/") {
      lineComment = true;
      index++;
    } else if (char === "/" && next === "*") {
      blockComment = true;
      index++;
    } else if (char === "'" || char === '"' || char === "`") {
      quote = char;
    } else if (char === "<") {
      appendOwn(openings, index);
    } else if (char === ">" && code[index - 1] !== "=") {
      const opening = openings.pop();
      if (opening !== undefined) {
        cachedEnds.set(opening, index);
        if (opening === start) return index;
      }
    }
  }
  for (const opening of openings) cachedEnds.set(opening, -1);
  return -1;
}

function indexedTagTypeEnd(code: string, candidate: JsxTagCandidate, cachedEnds: Map<number, number>): number {
  return !candidate.closing && code[candidate.nameEnd] === "<" ? jsxTypeArgumentsEnd(code, candidate.nameEnd, cachedEnds) : -1;
}

function createIndexedHostFrame(terminating: boolean, declarationBoundary = 0): IndexedHostFrame {
  return {
    blockComment: false,
    braceDepth: terminating ? 1 : 0,
    braceKinds: [],
    declarationBoundary,
    expression: createHostExpressionState(),
    failedRegexUntil: -1,
    kind: "host",
    lineComment: false,
    terminating,
  };
}

function finishIndexedJsxValue(frames: IndexedJsxFrame[]): void {
  const parent = frames.at(-1);
  if (parent?.kind === "host") markExpressionEnd(parent.expression, "jsx");
}

function indexedQuotedLiteralEnd(code: string, start: number, quote: HostQuote | "`"): number {
  for (let index = start + 1; index < code.length; index++) {
    const char = code[index];
    if (char === "\\") index = escapedSequenceEnd(code, index, quote === "`") - 1;
    else if (char === quote) return index + 1;
  }
  return -1;
}

const typeParameterReservedNames = new Set([
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "debugger",
  "default",
  "delete",
  "do",
  "else",
  "enum",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "function",
  "if",
  "import",
  "in",
  "instanceof",
  "new",
  "null",
  "return",
  "super",
  "switch",
  "this",
  "throw",
  "true",
  "try",
  "typeof",
  "var",
  "void",
  "while",
  "with",
]);
const identifierStartCharacterRE = /^[$_\p{ID_Start}]$/u;
const identifierContinueCharacterRE = /^(?:[$\p{ID_Continue}]|\u200c|\u200d)$/u;

interface HostIdentifierScan {
  end: number;
  escaped: boolean;
  value: string;
}

function unicodeIdentifierEscape(code: string, start: number): { character: string; end: number } | undefined {
  if (code[start] !== "\\" || code[start + 1] !== "u") return;
  if (code[start + 2] === "{") {
    let digits = 0;
    let index = start + 3;
    let point = 0;
    while (/^[0-9a-f]$/i.test(code[index] ?? "")) {
      point = point * 16 + Number.parseInt(code[index], 16);
      if (point > 0x10ffff) return;
      digits++;
      index++;
    }
    if (digits === 0 || code[index] !== "}") return;
    return { character: String.fromCodePoint(point), end: index + 1 };
  }
  const digits = code.slice(start + 2, start + 6);
  if (!/^[0-9a-f]{4}$/i.test(digits)) return;
  return { character: String.fromCodePoint(Number.parseInt(digits, 16)), end: start + 6 };
}

function hostIdentifier(code: string, start: number): HostIdentifierScan | undefined {
  const value: string[] = [];
  let escaped = false;
  let index = start;
  let first = true;
  while (index < code.length) {
    const escape = unicodeIdentifierEscape(code, index);
    const character = escape?.character ?? String.fromCodePoint(code.codePointAt(index)!);
    const matches = first ? identifierStartCharacterRE.test(character) : identifierContinueCharacterRE.test(character);
    if (!matches) break;
    appendOwn(value, character);
    escaped ||= escape !== undefined;
    index = escape?.end ?? index + character.length;
    first = false;
  }
  return first ? undefined : { end: index, escaped, value: value.join("") };
}

function hasGenericArrowDisambiguator(code: string, start: number, end: number): boolean {
  const closers: string[] = [];
  let blockComment = false;
  let disambiguated = false;
  let lineComment = false;
  let parameterNameValid = true;
  let sawParameter = false;
  let state: "after-const" | "after-name" | "constraint" | "default" | "start" = "start";
  let typeHasToken = false;
  let quote: HostQuote | "`" | undefined;
  for (let index = start + 1; index < end; index++) {
    const char = code[index];
    const next = code[index + 1];
    if (lineComment) {
      if (char === "\n" || char === "\r" || char === "\u2028" || char === "\u2029") lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        index++;
      }
      continue;
    }
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === "/" && next === "/") {
      lineComment = true;
      index++;
      continue;
    }
    if (char === "/" && next === "*") {
      blockComment = true;
      index++;
      continue;
    }
    if (char === "'" || char === '"' || char === "`") {
      if (closers.length === 0 && state !== "constraint" && state !== "default") return false;
      quote = char;
      typeHasToken = true;
      continue;
    }
    if (char === "(" || char === "[" || char === "{" || char === "<") {
      if (closers.length === 0 && state !== "constraint" && state !== "default") return false;
      appendOwn(closers, char === "(" ? ")" : char === "[" ? "]" : char === "{" ? "}" : ">");
      typeHasToken = true;
      continue;
    }
    if (char === closers.at(-1)) {
      closers.pop();
      continue;
    }
    if (closers.length > 0 || /\s/.test(char)) continue;
    if (char === ",") {
      if (state === "start" || state === "after-const" || ((state === "constraint" || state === "default") && !typeHasToken)) return false;
      return true;
    }
    if (char === "=") {
      if (next === ">") {
        if (state !== "constraint" && state !== "default") return false;
        typeHasToken = true;
        index++;
        continue;
      }
      if (state === "constraint" && !typeHasToken) return false;
      if (state !== "after-name" && state !== "constraint") return false;
      disambiguated = true;
      state = "default";
      typeHasToken = false;
      continue;
    }
    const identifier = hostIdentifier(code, index);
    if (identifier) {
      const word = identifier.value;
      if (state === "start") {
        if (!identifier.escaped && word === "const") {
          state = "after-const";
        } else {
          sawParameter = true;
          parameterNameValid = !typeParameterReservedNames.has(word);
          state = "after-name";
        }
      } else if (state === "after-const") {
        sawParameter = true;
        parameterNameValid = !typeParameterReservedNames.has(word);
        state = "after-name";
      } else if (state === "after-name") {
        if (identifier.escaped || word !== "extends") return false;
        disambiguated = true;
        state = "constraint";
        typeHasToken = false;
      } else {
        typeHasToken = true;
      }
      index = identifier.end - 1;
    } else {
      if (char === "/") return false;
      if (state !== "constraint" && state !== "default") return false;
      typeHasToken = true;
    }
  }
  if (!sawParameter || !parameterNameValid || !disambiguated || state === "after-const") return false;
  if ((state === "constraint" || state === "default") && !typeHasToken) return false;
  return state === "after-name" || state === "constraint" || state === "default";
}

function skipHostTrivia(code: string, start: number): number {
  let index = start;
  while (index < code.length) {
    if (/\s/.test(code[index])) {
      index++;
    } else if (code[index] === "/" && code[index + 1] === "/") {
      index += 2;
      while (index < code.length && code[index] !== "\n" && code[index] !== "\r" && code[index] !== "\u2028" && code[index] !== "\u2029") index++;
    } else if (code[index] === "/" && code[index + 1] === "*") {
      const end = code.indexOf("*/", index + 2);
      if (end === -1) return code.length;
      index = end + 2;
    } else {
      break;
    }
  }
  return index;
}

function tsxGenericArrowTypeEnd(code: string, start: number, cachedTypeEnds: Map<number, number>): number {
  const typeEnd = jsxTypeArgumentsEnd(code, start, cachedTypeEnds);
  if (typeEnd === -1 || !hasGenericArrowDisambiguator(code, start, typeEnd)) return -1;
  const parameterOpen = skipHostTrivia(code, typeEnd + 1);
  return code[parameterOpen] === "(" ? typeEnd : -1;
}

/** `script` is `auto` in a JavaScript module, where `{/a}/` is a block holding a regular expression and never a Svelte closing block tag. */
export type SourceJsxPolicy = "auto" | "none" | "raw" | "script" | "tsx";

function indexMatchedJsxOpenings(code: string, typeArgumentEnds: Map<number, number>, jsxPolicy: Exclude<SourceJsxPolicy, "none">): ReadonlySet<number> {
  const matched = new Set<number>();
  // A matched element needs a closing tag or a self-closing slash before `>`.
  // Without either marker, type assertions cannot produce a JSX match. Avoid
  // constructing provisional element stacks across an entire TS source file.
  if (!code.includes("</") && !/\/\s*>/.test(code)) return matched;
  const frames: IndexedJsxFrame[] = [createIndexedHostFrame(false)];
  const scriptBodyEnd = scriptBodyEnds(code);
  let index = 0;

  while (index < code.length) {
    const frame = frames.at(-1)!;
    const char = code[index];
    const next = code[index + 1];

    if (frame.kind === "template") {
      if (char === "\\") {
        index = escapedSequenceEnd(code, index, true);
      } else if (char === "`") {
        frames.pop();
        finishIndexedJsxValue(frames);
        index++;
      } else if (char === "$" && next === "{") {
        appendOwn(frames, createIndexedHostFrame(true));
        index += 2;
      } else {
        index++;
      }
      continue;
    }

    if (frame.kind === "element") {
      if (infersJsx(jsxPolicy) && (char === "'" || char === '"' || char === "`")) {
        if (index >= frame.failedQuoteUntil[char]) {
          const literalEnd = indexedQuotedLiteralEnd(code, index, char);
          if (literalEnd !== -1) {
            index = literalEnd;
            continue;
          }
          frame.failedQuoteUntil[char] = code.length;
        }
      }
      if (infersJsx(jsxPolicy) && char === "/" && next === "*" && index >= frame.failedBlockCommentUntil) {
        const commentEnd = code.indexOf("*/", index + 2);
        if (commentEnd !== -1) {
          index = commentEnd + 2;
          continue;
        }
        frame.failedBlockCommentUntil = code.length;
      }
      if (char === "{") {
        const closingBlockEnd = svelteClosingBlockEnd(jsxPolicy, code, index);
        if (closingBlockEnd !== -1) {
          index = closingBlockEnd;
          continue;
        }
        appendOwn(frames, createIndexedHostFrame(true, index + 1));
        index++;
        continue;
      }
      if (char !== "<") {
        index++;
        continue;
      }

      const candidate = jsxTagCandidate(code, index);
      if (!candidate) {
        index++;
        continue;
      }
      appendOwn(frames, {
        blockComment: false,
        closing: candidate.closing,
        kind: "tag",
        name: candidate.name,
        opening: index,
        typeEnd: indexedTagTypeEnd(code, candidate, typeArgumentEnds),
      });
      index = candidate.nameEnd;
      continue;
    }

    if (frame.kind === "tag") {
      if (frame.blockComment) {
        if (char === "*" && next === "/") {
          frame.blockComment = false;
          index += 2;
        } else {
          index++;
        }
        continue;
      }
      if (frame.quote) {
        if (char === "\\") index = escapedSequenceEnd(code, index);
        else {
          if (char === frame.quote) frame.quote = undefined;
          index++;
        }
        continue;
      }
      if (char === "/" && next === "*") {
        frame.blockComment = true;
        index += 2;
        continue;
      }
      if (char === "'" || char === '"') {
        frame.quote = char;
        index++;
        continue;
      }
      if (index <= frame.typeEnd) {
        index++;
        continue;
      }
      if (char === "<") {
        frames.pop();
        continue;
      }
      if (char === "{") {
        appendOwn(frames, createIndexedHostFrame(true, index + 1));
        index++;
        continue;
      }
      if (char !== ">") {
        index++;
        continue;
      }

      let before = index - 1;
      while (/\s/.test(code[before] ?? "")) before--;
      const selfClosing = !frame.closing && (code[before] === "/" || isHtmlVoidTag(jsxPolicy, frame.name));
      frames.pop();
      if (frame.closing) {
        const element = frames.at(-1);
        if (element?.kind === "element" && element.name === frame.name) {
          frames.pop();
          matched.add(element.opening);
          finishIndexedJsxValue(frames);
        }
      } else if (selfClosing) {
        matched.add(frame.opening);
        finishIndexedJsxValue(frames);
      } else {
        appendOwn(frames, {
          failedBlockCommentUntil: -1,
          failedQuoteUntil: { '"': -1, "'": -1, "`": -1 },
          kind: "element",
          name: frame.name,
          opening: frame.opening,
        });
        const bodyEnd = isHtmlScriptTag(jsxPolicy, frame.name) ? scriptBodyEnd(index + 1) : -1;
        if (bodyEnd !== -1) {
          index = bodyEnd;
          continue;
        }
      }
      index++;
      continue;
    }

    if (frame.lineComment) {
      if (char === "\n" || char === "\r" || char === "\u2028" || char === "\u2029") {
        frame.lineComment = false;
        applyRestrictedLineBoundary(frame.expression, frame.braceDepth);
      }
      index++;
      continue;
    }
    if (frame.blockComment) {
      if (char === "*" && next === "/") {
        frame.blockComment = false;
        index += 2;
      } else {
        index++;
      }
      continue;
    }
    if (frame.quote) {
      if (char === "\\") index = escapedSequenceEnd(code, index);
      else {
        if (char === frame.quote) {
          frame.quote = undefined;
          markExpressionEnd(frame.expression, "string");
        }
        index++;
      }
      continue;
    }
    if (char === "/" && next === "/") {
      frame.lineComment = true;
      index += 2;
      continue;
    }
    if (char === "/" && next === "*") {
      frame.blockComment = true;
      index += 2;
      continue;
    }
    if (char === "'" || char === '"') {
      frame.quote = char;
      index++;
      continue;
    }
    if (char === "`") {
      appendOwn(frames, { kind: "template" });
      index++;
      continue;
    }
    if (char === "\\") {
      const identifierEscape = unicodeIdentifierEscape(code, index);
      if (identifierEscape) {
        index = identifierEscape.end;
        markExpressionEnd(frame.expression, "word");
        continue;
      }
    }
    if (char === "/" && index >= frame.failedRegexUntil && startsRegexLiteral(code, index, frame.expression.forceRegex, frame.expression.canEnd)) {
      const scan = scanRegexLiteral(code, index);
      if (scan.end !== -1) {
        index = scan.end;
        markExpressionEnd(frame.expression, "regex");
        continue;
      }
      frame.failedRegexUntil = scan.failedUntil;
    }
    if (char === "<" && !frame.expression.canEnd) {
      const candidate = jsxTagCandidate(code, index);
      if (candidate && !candidate.closing) {
        const genericArrowTypeEnd = jsxPolicy === "tsx" ? tsxGenericArrowTypeEnd(code, index, typeArgumentEnds) : -1;
        if (genericArrowTypeEnd !== -1) {
          index = genericArrowTypeEnd + 1;
          continue;
        }
        appendOwn(frames, {
          blockComment: false,
          closing: false,
          kind: "tag",
          name: candidate.name,
          opening: index,
          typeEnd: indexedTagTypeEnd(code, candidate, typeArgumentEnds),
        });
        index = candidate.nameEnd;
        continue;
      }
    }
    if (char === "{") {
      const closingBlockEnd = svelteClosingBlockEnd(jsxPolicy, code, index);
      if (closingBlockEnd !== -1) {
        index = closingBlockEnd;
        continue;
      }
      const pendingBraceKind = pendingFunctionBraceKind(frame.expression);
      const labeledBlock = frame.expression.labelColon >= 0;
      const statementBlock = frame.expression.statementStart && (frame.braceKinds.at(-1) === "B" || frame.declarationBoundary > 0 || (frame.braceKinds.length === 0 && isClearlyHostStatementBlock(code, index)));
      const braceKind = frame.expression.forceRegex || labeledBlock || statementBlock ? "B" : (pendingBraceKind ?? (isHostBlockOpening(code, index, frame.declarationBoundary, frame.expression.parenKinds.length, frame.expression.lastSignificant) ? "B" : "O"));
      appendOwn(frame.braceKinds, braceKind);
      frame.braceDepth++;
      frame.expression.canEnd = false;
      frame.expression.forceRegex = false;
      frame.expression.labelCandidate = false;
      frame.expression.labelColon = -1;
      frame.expression.lastSignificant = "{";
      frame.expression.lastWord = "";
      frame.expression.statementStart = braceKind === "B";
      index++;
      continue;
    }
    if (char === "}" && frame.braceDepth > 0) {
      frame.braceDepth--;
      if (frame.terminating && frame.braceDepth === 0) {
        frames.pop();
      } else {
        const braceKind = frame.braceKinds.pop();
        frame.expression.canEnd = braceKind !== "B";
        frame.expression.forceRegex = braceKind === "B";
        frame.expression.labelCandidate = false;
        frame.expression.labelColon = -1;
        frame.expression.lastSignificant = "}";
        frame.expression.lastWord = "";
        frame.expression.statementStart = braceKind === "B";
        if (braceKind === "B") frame.declarationBoundary = index + 1;
      }
      index++;
      continue;
    }
    if ((char === "\n" || char === "\r" || char === "\u2028" || char === "\u2029") && applyRestrictedLineBoundary(frame.expression, frame.braceDepth)) {
      index++;
      continue;
    }
    if (!/\s/.test(char)) frame.expression.forceRegex = false;
    frame.expression.canEnd = updateExpressionEndState(code, index, frame.expression.canEnd, frame.expression);
    if (char === ";") {
      applySemicolonBoundary(frame.expression, frame.braceKinds.at(-1) === "T");
      if (frame.braceKinds.length === 0) frame.declarationBoundary = index + 1;
    }
    index++;
  }

  return matched;
}

interface JsxTagFacts {
  script: boolean;
  /** `-1` without type arguments. */
  typeEnd: number;
  void: boolean;
}

const noJsxTag: JsxTagFacts = { script: false, typeEnd: -1, void: false };

function jsxTagFacts(code: string, start: number, jsxPolicy: SourceJsxPolicy, typeArgumentEnds: Map<number, number>): JsxTagFacts {
  const candidate = jsxTagCandidate(code, start);
  if (!candidate) return noJsxTag;
  return {
    script: !candidate.closing && isHtmlScriptTag(jsxPolicy, candidate.name),
    typeEnd: indexedTagTypeEnd(code, candidate, typeArgumentEnds),
    void: !candidate.closing && isHtmlVoidTag(jsxPolicy, candidate.name),
  };
}

function isLikelyJsxRootOpening(start: number, canEndExpression: boolean, matchedOpenings: ReadonlySet<number>): boolean {
  return !canEndExpression && matchedOpenings.has(start);
}

function isClassAttributeBefore(code: string, before: number): boolean {
  while (before >= 0 && /\s/.test(code[before] ?? "")) before--;
  if (code[before] !== "=") return false;
  before--;
  while (before >= 0 && /\s/.test(code[before] ?? "")) before--;
  const end = before + 1;
  while (before >= 0 && /[\w$-]/.test(code[before] ?? "")) before--;
  const name = code.slice(before + 1, end);
  return name === "class" || name === "className";
}

function isClassAttributeExpressionOpen(code: string, open: number): boolean {
  return isClassAttributeBefore(code, open - 1);
}

function isDirectClassAttributeLiteral(code: string, literal: number): boolean {
  let before = literal - 1;
  while (before >= 0 && /\s/.test(code[before] ?? "")) before--;
  if (code[before] === "{") {
    return isClassAttributeBefore(code, before - 1);
  }
  return isClassAttributeBefore(code, before);
}

/** `class="…"` written straight after `=`: a markup attribute value, which may span lines. */
function isMarkupClassAttributeLiteral(code: string, literal: number): boolean {
  return isClassAttributeBefore(code, literal - 1);
}

function isInsideClassHelperCall(state: HostExpressionState): boolean {
  for (let index = state.classParenRoles.length - 1; index >= 0; index--) {
    const role = state.classParenRoles[index];
    if (role === "T") continue;
    return role === "C";
  }
  return false;
}

function isClassAttributeExpressionLiteral(code: string, literal: number, state: HostExpressionState): boolean {
  let before = literal - 1;
  while (before >= 0 && /\s/.test(code[before] ?? "")) before--;
  if (code[before] === "(") return state.classParenRoles.at(-1) === "T";
  if (code[before] === "[" || code[before] === "?" || code[before] === ":") return true;
  return (code[before] === "&" && code[before - 1] === "&") || (code[before] === "|" && code[before - 1] === "|");
}

function hostLiteralGroupLimit(code: string, from: number, quote: HostQuote | undefined, quoteSpansLines: boolean, comment: "block" | "line" | undefined, templateText: boolean): number {
  if (comment === "block") {
    const close = code.indexOf("*/", from);
    return close === -1 ? code.length : close;
  }
  if (comment === "line") {
    for (let index = from; index < code.length; index++) {
      const ch = code[index];
      if (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") return index;
    }
    return code.length;
  }
  if (quote) {
    for (let index = from; index < code.length; index++) {
      const ch = code[index];
      if (ch === "\\") index = escapedSequenceEnd(code, index) - 1;
      else if (ch === quote || (!quoteSpansLines && (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029"))) return index;
    }
    return code.length;
  }
  if (templateText) {
    for (let index = from; index < code.length; index++) {
      const ch = code[index];
      if (ch === "\\") index = escapedSequenceEnd(code, index, true) - 1;
      else if (ch === "`" || (ch === "$" && code[index + 1] === "{")) return index;
    }
  }
  return code.length;
}

/**
 * Expand every `{…}@cond` group in `code` into space-separated atomic tokens.
 * Non-group text is preserved. Unbalanced `{` (no matching `}`) is left as-is,
 * and so is a group whose expansion would take the text past `limit` units.
 */
function expandHostGroups(code: string, jsxPolicy: SourceJsxPolicy, limit: number, nesting?: NestedGroupSignal): string {
  if (!code.includes("{")) return code;

  const jsxTypeArgumentEnds = new Map<number, number>();
  const matchedJsxOpenings = jsxPolicy !== "none" && code.includes("<") ? indexMatchedJsxOpenings(code, jsxTypeArgumentEnds, jsxPolicy) : new Set<number>();
  const scriptBodyEnd = scriptBodyEnds(code);
  let out = "";
  // Copy unchanged source spans only when a group expands. Per-character
  // concatenation otherwise builds a large rope even for a single final edit.
  let copiedUntil = 0;
  let i = 0;
  let hostQuote: HostQuote | undefined;
  let hostQuoteSpansLines = false;
  let hostComment: "block" | "line" | undefined;
  let hostClassLiteral = false;
  let hostLiteralLimit = -1;
  let hostLiteralCssBoundary = 0;
  const hostBraceKinds: string[] = [];
  let hostDeclarationBoundary = 0;
  let failedRegexUntil = -1;
  const hostExpression = createHostExpressionState();
  let rootCss: CssBlockState | undefined;
  let rootCssBoundary = 0;
  let jsxClosingTag = false;
  let jsxDepth = 0;
  let jsxExpressionBraceDepth = 0;
  let jsxMode: "tag" | "text" | undefined;
  let jsxTag = noJsxTag;
  const jsxClassExpressionRoles: boolean[] = [];
  const jsxResumeModes: Array<"G" | "T"> = [];
  const jsxRoots: JsxRootFrame[] = [];
  const templates: TemplateFrame[] = [];
  let previousExpansionEnd = -1;
  while (i < code.length) {
    const ch = code[i];
    if (rootCss) {
      const after = consumeCssBlock(code, i, rootCss);
      i = after;
      if (rootCss.depth === 0) {
        rootCss = undefined;
        rootCssBoundary = after;
      }
      continue;
    }
    if (hostComment) {
      if (hostComment === "line" && (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029")) {
        hostComment = undefined;
        hostLiteralLimit = -1;
        hostLiteralCssBoundary = 0;
        if (applyRestrictedLineBoundary(hostExpression, hostBraceKinds.length)) hostDeclarationBoundary = i + 1;
        i++;
        continue;
      }
      if (hostComment === "block" && ch === "*" && code[i + 1] === "/") {
        hostComment = undefined;
        hostLiteralLimit = -1;
        hostLiteralCssBoundary = 0;
        i += 2;
        continue;
      }
      if (ch !== "{") {
        i++;
        continue;
      }
    } else if (hostQuote) {
      if (!hostQuoteSpansLines && (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029")) {
        hostQuote = undefined;
        hostClassLiteral = false;
        hostLiteralLimit = -1;
        hostLiteralCssBoundary = 0;
        markExpressionEnd(hostExpression, "string");
        i++;
        continue;
      }
      if (ch === "\\") {
        const after = escapedSequenceEnd(code, i);
        i = after;
        continue;
      }
      if (ch === hostQuote) {
        hostQuote = undefined;
        hostClassLiteral = false;
        hostLiteralLimit = -1;
        hostLiteralCssBoundary = 0;
        markExpressionEnd(hostExpression, "string");
        i++;
        continue;
      }
      if (ch !== "{") {
        i++;
        continue;
      }
    } else if (templates.at(-1)?.inText) {
      const template = templates.at(-1)!;
      if (ch === "\\") {
        const after = escapedSequenceEnd(code, i, true);
        i = after;
        continue;
      }
      if (ch === "`") {
        templates.pop();
        markExpressionEnd(hostExpression, "template");
        i++;
        continue;
      }
      if (ch === "{" && code[i - 1] === "$") {
        template.groupLimit = -1;
        template.inText = false;
        template.interpolationDepth = 1;
        appendOwn(hostBraceKinds, "I");
        hostExpression.canEnd = false;
        hostExpression.forceRegex = false;
        hostExpression.lastSignificant = "{";
        hostExpression.lastWord = "";
        i++;
        continue;
      }
      if (template.css) {
        const after = consumeCssBlock(code, i, template.css);
        i = after;
        if (template.css.depth === 0) {
          template.css = undefined;
          template.cssBoundary = after;
        }
        continue;
      }
      if (ch !== "{") {
        i++;
        continue;
      }
    } else if (jsxMode === "text") {
      const closingBlockEnd = ch === "{" ? svelteClosingBlockEnd(jsxPolicy, code, i) : -1;
      if (closingBlockEnd !== -1) {
        i = closingBlockEnd;
        continue;
      }
      if (ch === "{") {
        const group = infersJsx(jsxPolicy) ? expandUnambiguousJsxTextGroup(code, i) : undefined;
        if (group) {
          out += code.slice(copiedUntil, i);
          copiedUntil = group.end;
          if (previousExpansionEnd === i && out.length > 0 && !/\s/.test(out.at(-1)!)) out += " ";
          out += group.value;
          previousExpansionEnd = group.end;
          i = group.end;
          continue;
        }
        const nested = infersJsx(jsxPolicy) ? nestedJsxTextGroupOpening(code, i) : undefined;
        if (nested !== undefined) {
          if (nesting) nesting.seen = true;
          i = nested;
          continue;
        }
        appendOwn(jsxResumeModes, "T");
        jsxMode = undefined;
        appendOwn(hostBraceKinds, "J");
        jsxExpressionBraceDepth++;
        appendOwn(jsxClassExpressionRoles, false);
        hostExpression.canEnd = false;
        hostExpression.forceRegex = false;
        hostExpression.lastSignificant = "{";
        hostExpression.lastWord = "";
      } else if (ch === "<" && (code[i + 1] === "/" || code[i + 1] === ">" || /[A-Z_$a-z]/.test(code[i + 1] ?? ""))) {
        jsxClosingTag = code[i + 1] === "/";
        jsxMode = "tag";
        jsxTag = jsxTagFacts(code, i, jsxPolicy, jsxTypeArgumentEnds);
      }
      i++;
      continue;
    } else if (jsxMode === "tag" && i <= jsxTag.typeEnd) {
      i++;
      continue;
    } else if (jsxMode === "tag" && ch === "{") {
      appendOwn(jsxResumeModes, "G");
      jsxMode = undefined;
      appendOwn(hostBraceKinds, "J");
      jsxExpressionBraceDepth++;
      appendOwn(jsxClassExpressionRoles, isClassAttributeExpressionOpen(code, i));
      hostExpression.canEnd = false;
      hostExpression.forceRegex = false;
      hostExpression.lastSignificant = "{";
      hostExpression.lastWord = "";
      i++;
      continue;
    } else if (jsxMode === "tag" && ch === ">") {
      let before = i - 1;
      while (/\s/.test(code[before] ?? "")) before--;
      const selfClosing = code[before] === "/" || jsxTag.void;
      if (jsxClosingTag) jsxDepth = Math.max(0, jsxDepth - 1);
      else if (!selfClosing) jsxDepth++;

      const root = jsxRoots.at(-1);
      if (root && jsxDepth === root.baseDepth && (jsxClosingTag || selfClosing)) {
        jsxRoots.pop();
        jsxMode = root.resumeExpression ? undefined : jsxDepth > 0 ? "text" : undefined;
        markExpressionEnd(hostExpression, "jsx");
      } else {
        jsxMode = "text";
      }
      jsxClosingTag = false;
      const script = jsxTag.script && !selfClosing && jsxMode === "text";
      jsxTag = noJsxTag;
      i++;
      const bodyEnd = script ? scriptBodyEnd(i) : -1;
      if (bodyEnd !== -1) {
        if (code.slice(i, bodyEnd).includes("{")) {
          out += code.slice(copiedUntil, i);
          out += expandHostGroups(code.slice(i, bodyEnd), jsxPolicy, limit - out.length - (code.length - bodyEnd), nesting);
          copiedUntil = bodyEnd;
        }
        i = bodyEnd;
      }
      continue;
    } else if (jsxMode === "tag" && ch !== "'" && ch !== '"') {
      i++;
      continue;
    } else if (ch === "<" && isLikelyJsxRootOpening(i, hostExpression.canEnd, matchedJsxOpenings)) {
      appendOwn(jsxRoots, { baseDepth: jsxDepth, resumeExpression: jsxExpressionBraceDepth > 0 });
      jsxClosingTag = false;
      jsxMode = "tag";
      jsxTag = jsxTagFacts(code, i, jsxPolicy, jsxTypeArgumentEnds);
      i++;
      continue;
    } else if (ch === "\\") {
      const identifierEscape = unicodeIdentifierEscape(code, i);
      if (identifierEscape) {
        i = identifierEscape.end;
        markExpressionEnd(hostExpression, "word");
        continue;
      }
    } else if (ch === "'" || ch === '"') {
      hostQuote = ch;
      hostQuoteSpansLines = isMarkupClassAttributeLiteral(code, i);
      hostClassLiteral = isDirectClassAttributeLiteral(code, i) || isInsideClassHelperCall(hostExpression) || (jsxMode === undefined && jsxClassExpressionRoles.at(-1) === true && isClassAttributeExpressionLiteral(code, i, hostExpression));
      hostLiteralLimit = -1;
      hostLiteralCssBoundary = i + 1;
      i++;
      continue;
    } else if (ch === "`") {
      appendOwn(templates, {
        classLiteral: isDirectClassAttributeLiteral(code, i) || isInsideClassHelperCall(hostExpression) || (jsxMode === undefined && jsxClassExpressionRoles.at(-1) === true && isClassAttributeExpressionLiteral(code, i, hostExpression)),
        cssBoundary: i + 1,
        groupLimit: -1,
        inText: true,
        interpolationDepth: 0,
      });
      i++;
      continue;
    } else if (ch === "/" && code[i + 1] === "/") {
      hostComment = "line";
      hostLiteralLimit = -1;
      hostLiteralCssBoundary = i + 2;
      i += 2;
      continue;
    } else if (ch === "/" && code[i + 1] === "*") {
      hostComment = "block";
      hostLiteralLimit = -1;
      hostLiteralCssBoundary = i + 2;
      i += 2;
      continue;
    } else if (ch === "/" && i >= failedRegexUntil && startsRegexLiteral(code, i, hostExpression.forceRegex, hostExpression.canEnd)) {
      const scan = scanRegexLiteral(code, i);
      if (scan.end !== -1) {
        i = scan.end;
        markExpressionEnd(hostExpression, "regex");
        continue;
      }
      failedRegexUntil = scan.failedUntil;
    }

    if (ch === "}") {
      const closedKind = hostBraceKinds.pop();
      const template = templates.at(-1);
      if (template && !template.inText) {
        template.interpolationDepth--;
        if (template.interpolationDepth === 0) {
          template.groupLimit = -1;
          template.inText = true;
        }
      }
      if (closedKind === "J") {
        jsxExpressionBraceDepth--;
        jsxClassExpressionRoles.pop();
        jsxMode = jsxResumeModes.at(-1) === "G" ? "tag" : "text";
        jsxResumeModes.pop();
      }
      if (closedKind === "T") {
        const pending = hostExpression.pendingFunctions.at(-1);
        if (pending?.phase === "return-type") pending.typeCanEnd = true;
      }
      hostExpression.canEnd = closedKind !== "B";
      hostExpression.forceRegex = closedKind === "B";
      hostExpression.labelCandidate = false;
      hostExpression.labelColon = -1;
      hostExpression.lastSignificant = "}";
      hostExpression.lastWord = "";
      hostExpression.statementStart = closedKind === "B";
      if (closedKind === "B") hostDeclarationBoundary = i + 1;
      i++;
      continue;
    }
    if (ch !== "{") {
      if ((ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") && applyRestrictedLineBoundary(hostExpression, hostBraceKinds.length)) {
        hostDeclarationBoundary = i + 1;
      }
      if (!/\s/.test(ch)) hostExpression.forceRegex = false;
      hostExpression.canEnd = updateExpressionEndState(code, i, hostExpression.canEnd, hostExpression);
      if (ch === ";") {
        applySemicolonBoundary(hostExpression, hostBraceKinds.at(-1) === "T");
        if (hostBraceKinds.length === 0) hostDeclarationBoundary = i + 1;
      }
      i++;
      continue;
    }
    const hostLexicalBrace = hostComment === undefined && hostQuote === undefined && !templates.at(-1)?.inText;
    const closingBlockEnd = hostLexicalBrace ? svelteClosingBlockEnd(jsxPolicy, code, i) : -1;
    if (closingBlockEnd !== -1) {
      i = closingBlockEnd;
      continue;
    }
    const pendingBraceKind = hostLexicalBrace ? pendingFunctionBraceKind(hostExpression) : undefined;
    const labeledBlock = hostLexicalBrace && hostExpression.labelColon >= 0;
    const statementBlock = hostLexicalBrace && hostExpression.statementStart && (hostBraceKinds.at(-1) === "B" || hostDeclarationBoundary > 0 || (hostBraceKinds.length === 0 && isClearlyHostStatementBlock(code, i)));
    if (
      hostLexicalBrace &&
      (hostBraceKinds.length > 0 ||
        pendingBraceKind !== undefined ||
        labeledBlock ||
        statementBlock ||
        hostExpression.forceRegex ||
        (!!hostExpression.lastSignificant && hostExpressionBoundaryChars.includes(hostExpression.lastSignificant)) ||
        hostExpressionBoundaryWords.has(hostExpression.lastWord) ||
        hasHostExpressionBoundary(code, i, Math.max(hostDeclarationBoundary, rootCssBoundary)) ||
        startsWithQuotedHostKey(code, i) ||
        startsWithHostSpread(code, i))
    ) {
      const braceKind = hostExpression.forceRegex || labeledBlock || statementBlock ? "B" : (pendingBraceKind ?? (isHostBlockOpening(code, i, hostDeclarationBoundary, hostExpression.parenKinds.length, hostExpression.lastSignificant) ? "B" : "O"));
      appendOwn(hostBraceKinds, braceKind);
      const template = templates.at(-1);
      if (template && !template.inText) template.interpolationDepth++;
      hostExpression.canEnd = false;
      hostExpression.forceRegex = false;
      hostExpression.labelCandidate = false;
      hostExpression.labelColon = -1;
      hostExpression.lastSignificant = "{";
      hostExpression.lastWord = "";
      hostExpression.statementStart = braceKind === "B";
      i++;
      continue;
    }

    const template = templates.at(-1);
    let literalLimit = code.length;
    if (hostQuote || hostComment) {
      if (hostLiteralLimit < i) hostLiteralLimit = hostLiteralGroupLimit(code, i + 1, hostQuote, hostQuoteSpansLines, hostComment, false);
      literalLimit = hostLiteralLimit;
    } else if (template?.inText) {
      if (template.groupLimit < i) template.groupLimit = hostLiteralGroupLimit(code, i + 1, undefined, false, undefined, true);
      literalLimit = template.groupLimit;
    }
    if ((code[i - 1] === "#" || code[i - 1] === "@") && !isEscapedAt(code, i - 1)) {
      const interpolationEnd = findCssBlockEnd(code, i, literalLimit);
      if (interpolationEnd !== -1) {
        i = interpolationEnd + 1;
        continue;
      }
    }
    const inTemplateText = template?.inText === true;
    const hostAware = hostQuote === undefined && hostComment === undefined && !inTemplateText;
    const boundary = hostAware ? findHostGroupBoundary(code, i, literalLimit) : findClassGroupBoundary(code, i, literalLimit);
    const end = boundary.kind === "close" ? boundary.index : -1;
    const cssContext = template === undefined || inTemplateText || hostQuote !== undefined || hostComment !== undefined;
    const cssLowerBound = inTemplateText ? template.cssBoundary : hostQuote || hostComment ? hostLiteralCssBoundary : rootCssBoundary;
    const cssPrefix = cssContext && !hostClassLiteral && !(inTemplateText && template.classLiteral) && hasHostCssBlockPrefix(code, i, inTemplateText, cssLowerBound);
    const cssEnd = cssPrefix ? findCssBlockEnd(code, i, literalLimit) : -1;
    const crossesBoundedHostLiteral = (hostQuote !== undefined || hostComment !== undefined) && cssEnd === -1;
    if (cssPrefix && !crossesBoundedHostLiteral && (cssEnd === -1 || !isTeaGroupBlock(code, i, cssEnd))) {
      const css: CssBlockState = { blockComment: false, depth: 1, lineComment: false, parenDepth: 0 };
      if (inTemplateText) template.css = css;
      else rootCss = css;
      i++;
      continue;
    }
    if (boundary.kind !== "close") {
      if (boundary.kind === "open" && nesting) nesting.seen = true;
      i = boundary.index;
      if (inTemplateText) template.cssBoundary = boundary.index;
      else if (hostQuote || hostComment) hostLiteralCssBoundary = boundary.index;
      else rootCssBoundary = boundary.index;
      continue;
    }

    const body = code.slice(i + 1, end);
    const { conds, end: after, important } = readGroupSuffix(code, end + 1, literalLimit);
    const decls = splitDeclarations(body, true);
    if (decls.length === 0 || out.length + (i - copiedUntil) + expandedLength(decls, conds) + (code.length - after) > limit) {
      i++;
      continue;
    }
    out += code.slice(copiedUntil, i);
    copiedUntil = after;
    if (previousExpansionEnd === i && out.length > 0 && !/\s/.test(out.at(-1)!)) out += " ";
    out += decls.map((d) => `${groupMember(d, important)}${conds}`).join(" ");
    previousExpansionEnd = after;
    if (inTemplateText) template.cssBoundary = after;
    else if (hostQuote || hostComment) hostLiteralCssBoundary = after;
    else {
      rootCssBoundary = after;
    }
    i = after;
  }

  return out + code.slice(copiedUntil);
}

/**
 * A group body may hold another group. One pass expands the inner one and
 * leaves the outer `{` in place, because a `{` inside a body ends the candidate
 * — that guard is what keeps host object literals out. Repeating settles the
 * outer group too; without it the leftover braces reach the whitespace split,
 * which eats them and detaches the outer `@cond`.
 */
export const MAX_GROUP_NESTING = 5;

/**
 * Raised when a `{` inside a group candidate ended that candidate's scan, which
 * is the only way a pass can leave an outer group behind. Repeating a pass over
 * a whole source file is far too expensive to do on the chance one is there —
 * this says when there is.
 */
export interface NestedGroupSignal {
  seen: boolean;
}

export interface GroupExpansion {
  code: string;
  nestedOpening: boolean;
}

/**
 * How many UTF-16 units a text of `units` units may grow to through group
 * expansion, over all passes. Members times conditions is otherwise quadratic
 * in the length of one group.
 */
export function groupExpansionLimit(units: number): number {
  return units * 4 + 1_048_576;
}

/** What a group's members and their conditions take once expanded, separators included. */
function expandedLength(declarations: readonly string[], conds: string): number {
  let length = 0;
  for (const declaration of declarations) length += declaration.length + conds.length + 2;
  return length;
}

/** Expand groups in host source, including groups nested in strings/arrays. */
export function expandGroups(code: string): string {
  return expandHostGroups(code, "auto", groupExpansionLimit(code.length));
}

/**
 * Internal source-aware entry used by the default extractor. One pass only:
 * the extractor re-masks attached literals between rounds, and expanding
 * again without that would read a literal the previous round kept whole.
 */
export function expandGroupsWithJsxPolicy(code: string, jsxPolicy: SourceJsxPolicy): string {
  return expandHostGroups(code, jsxPolicy, groupExpansionLimit(code.length));
}

/**
 * The same single pass, reporting whether repeating it could settle anything.
 * `limit` is that of the text the passes started from, so that together they
 * cannot multiply it.
 */
export function expandGroupsReportingNesting(code: string, jsxPolicy: SourceJsxPolicy, limit = groupExpansionLimit(code.length)): GroupExpansion {
  const nesting: NestedGroupSignal = { seen: false };
  const expanded = expandHostGroups(code, jsxPolicy, limit, nesting);
  return { code: expanded, nestedOpening: nesting.seen };
}

const attachedClassPropertyRE = /^(?:--?[\w-]+|[A-Z_$][\w$-]*|@teacss-skip-bracket-[\da-z]{6})$/i;

function isAttachedClassFunctionStart(code: string, start: number): boolean {
  let functionStart = start;
  while (functionStart > 0 && /[\w-]/.test(code[functionStart - 1])) functionStart--;
  if (functionStart === start || code[functionStart - 1] !== ":") return false;
  const propertyEnd = functionStart - 1;
  let propertyStart = propertyEnd;
  while (propertyStart > 0 && /[\w$@-]/.test(code[propertyStart - 1])) propertyStart--;
  if (!attachedClassPropertyRE.test(code.slice(propertyStart, propertyEnd))) return false;

  let previous = propertyStart - 1;
  while (previous >= 0 && /\s/.test(code[previous])) previous--;
  return previous < 0 || !"{,?".includes(code[previous]);
}

function attachedClassFunctionRanges(code: string): readonly BracketRange[] {
  interface FunctionFrame {
    attached: boolean;
    start: number;
  }

  const candidates: BracketRange[] = [];
  const frames: FunctionFrame[] = [];
  const bracketClosers: string[] = [];
  let blockComment = false;
  let quote: HostQuote | "`" | undefined;
  for (let index = 0; index < code.length; index++) {
    const char = code[index];
    const next = code[index + 1];
    if (frames.length === 0) {
      if (char === "(" && isAttachedClassFunctionStart(code, index)) appendOwn(frames, { attached: true, start: index });
      continue;
    }
    if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        index++;
      }
    } else if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
    } else if (char === "\\") {
      index++;
    } else if (char === "/" && next === "*") {
      blockComment = true;
      index++;
    } else if (char === "'" || char === '"' || char === "`") {
      quote = char;
    } else if (bracketClosers.length > 0) {
      if (char === "[" || char === "(") appendOwn(bracketClosers, char === "[" ? "]" : ")");
      else if (char === bracketClosers.at(-1)) bracketClosers.pop();
    } else if (char === "[") {
      appendOwn(bracketClosers, "]");
    } else if (char === "(") {
      appendOwn(frames, { attached: isAttachedClassFunctionStart(code, index), start: index });
    } else if (char === ")") {
      const frame = frames.pop()!;
      if (frame.attached) appendOwn(candidates, { end: index + 1, start: frame.start });
    }
  }

  const ranges: BracketRange[] = [];
  for (const candidate of candidates.sort((left, right) => left.start - right.start || right.end - left.end)) {
    if (ranges.length === 0 || candidate.start >= ranges.at(-1)!.end) appendOwn(ranges, candidate);
  }
  return ranges;
}

/** Expand groups in a class list while preserving braces inside attached literals. */
export function expandClassGroups(code: string): string {
  const nesting: NestedGroupSignal = { seen: false };
  const limit = groupExpansionLimit(code.length);
  let expanded = expandClassGroupPass(code, limit, nesting);

  // Each pass re-reads the attached literals, so a nested group settles here.
  for (let depth = 1; depth < MAX_GROUP_NESTING && nesting.seen; depth++) {
    nesting.seen = false;
    const next = expandClassGroupPass(expanded, limit, nesting);
    if (next === expanded) break;
    expanded = next;
  }
  return expanded;
}

function expandClassGroupPass(code: string, limit: number, nesting: NestedGroupSignal): string {
  if (!code.includes("{")) return code;

  let out = "";
  let index = 0;
  let previousExpansionEnd = -1;
  let bracketRangeIndex = 0;
  let functionRangeIndex = 0;
  const bracketRanges = code.includes("[") ? attachedBracketRanges(code) : [];
  const functionRanges = code.includes("(") ? attachedClassFunctionRanges(code) : [];
  const literal: LiteralState = { closers: [] };
  while (index < code.length) {
    while (bracketRangeIndex < bracketRanges.length && bracketRanges[bracketRangeIndex]!.end <= index) bracketRangeIndex++;
    while (functionRangeIndex < functionRanges.length && functionRanges[functionRangeIndex]!.end <= index) functionRangeIndex++;
    const bracketRange = bracketRangeIndex < bracketRanges.length ? bracketRanges[bracketRangeIndex] : undefined;
    const functionRange = functionRangeIndex < functionRanges.length ? functionRanges[functionRangeIndex] : undefined;
    const protectedRange = bracketRange?.start === index ? bracketRange : functionRange?.start === index ? functionRange : undefined;
    if (protectedRange && literal.blockComment !== true && literal.quote === undefined) {
      out += code.slice(index, protectedRange.end);
      index = protectedRange.end;
      continue;
    }
    if (literal.closers.length > 0 && /\s/.test(code[index])) {
      literal.blockComment = false;
      literal.closers.length = 0;
      literal.quote = undefined;
    }
    const consumed = consumeLiteral(code, index, literal);
    if (consumed !== undefined) {
      out += code.slice(index, consumed + 1);
      index = consumed + 1;
      continue;
    }
    const ch = code[index];
    if (literal.closers.length > 0 || ch !== "{") {
      out += ch;
      index++;
      continue;
    }

    const boundary = findClassGroupBoundary(code, index);
    if (boundary.kind !== "close") {
      if (boundary.kind === "open") nesting.seen = true;
      out += code.slice(index, boundary.index);
      index = boundary.index;
      continue;
    }
    const end = boundary.index;
    const body = code.slice(index + 1, end);
    const { conds, end: after, important } = readGroupSuffix(code, end + 1);
    const declarations = splitDeclarations(body, true);
    if (declarations.length === 0 || out.length + expandedLength(declarations, conds) + (code.length - after) > limit) {
      out += ch;
      index++;
      continue;
    }
    if (previousExpansionEnd === index && out.length > 0 && !/\s/.test(out.at(-1)!)) out += " ";
    out += declarations.map((declaration) => `${groupMember(declaration, important)}${conds}`).join(" ");
    previousExpansionEnd = after;
    index = after;
  }
  return out;
}
