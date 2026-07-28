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

interface LiteralState {
  blockComment?: boolean;
  closers: string[];
  quote?: string;
}

/** Consume a delimiter/string character that is protected inside `()` / `[]`. */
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
  if (state.closers.length > 0 && ch === "\\") return index + 1;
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

/** Read the `@cond` run immediately after `}`, stopping at a host boundary. */
function readTrailingConditions(code: string, from: number, limit = code.length): { conds: string; end: number } {
  if (code[from] !== "@") return { conds: "", end: from };
  const state: LiteralState = { closers: [] };
  let i = from;
  for (; i < limit; i++) {
    const ch = code[i];
    const consumed = consumeLiteral(code, i, state);
    if (consumed !== undefined) {
      i = consumed;
      continue;
    }
    if (ch === "/" && (code[i + 1] === "/" || code[i + 1] === "*") && state.closers.length === 0) break;
    if (trailingConditionBoundaryRE.test(ch) && state.closers.length === 0) break;
  }
  return { conds: code.slice(from, i), end: i };
}

/** Split the group body on depth-0 `;` (literal regions protected). */
function splitDeclarations(body: string): string[] {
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
    if (ch === ";" && state.closers.length === 0) {
      appendOwn(out, body.slice(start, i));
      start = i + 1;
    }
  }
  appendOwn(out, body.slice(start));
  return out.map((s) => s.trim()).filter(Boolean);
}

function appendOwn<Value>(values: Value[], value: Value): void {
  Object.defineProperty(values, values.length, {
    configurable: true,
    enumerable: true,
    value,
    writable: true,
  });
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
  /^(?:a|abbr|address|annotation|article|aside|audio|b|blockquote|body|button|canvas|caption|circle|clipPath|code|col|colgroup|data|dd|defs|details|dialog|discard|div|dl|dt|ellipse|em|fieldset|figcaption|figure|filter|footer|foreignObject|form|g|h[1-6]|head|header|html|i|iframe|image|img|input|label|legend|li|line|linearGradient|link|main|marker|mask|math|menu|metadata|meter|merror|mfenced|mfrac|mglyph|mi|mlabeledtr|mmultiscripts|mn|mo|mover|mpadded|mpath|mphantom|mprescripts|mroot|mrow|ms|mspace|msqrt|mstyle|msub|msubsup|msup|mtable|mtd|mtext|mtr|munder|munderover|nav|ol|optgroup|option|output|p|path|pattern|picture|polygon|polyline|pre|progress|radialGradient|rect|script|section|select|set|small|source|span|stop|strong|style|summary|svg|switch|symbol|table|tbody|td|template|text|textPath|textarea|tfoot|th|thead|time|title|tr|track|tspan|u|ul|use|video|view|[a-z][-\w]*-[\w-]+)$/i;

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
  return (
    /^@(?:-[a-z]+-)?[a-z][-\w]*\b/i.test(selector) ||
    /^%[-_a-z][-\w]*$/i.test(selector) ||
    /(?:^|[\s>+~,])(?:[.#](?=\S)|\[[^\]]*\])/.test(selector) ||
    /(?:^|[\s>+~,])(?:\*|[-\w]+)\|(?:\*|[-\w]+)(?=$|[\s.#:[>+~,])/i.test(selector) ||
    /^(?:[a-z][-\w]*)?:{1,2}[-\w(]/i.test(selector) ||
    /(?:^|[\s>+~,])\\[0-9a-f]{1,6}\s?/i.test(selector) ||
    containsNonAscii(selector) ||
    (insideTemplate && selector.includes("${")) ||
    selector.includes("#{") ||
    selector.includes("@{") ||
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

function applySemicolonBoundary(state: HostExpressionState): void {
  state.labelCandidate = false;
  state.labelColon = -1;
  state.lastSignificant = ";";
  state.lastWord = "";
  state.pendingFunctions.length = 0;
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
    if (state) {
      const wasStatementStart = state.statementStart;
      state.labelCandidate = wasStatementStart;
      state.labelColon = -1;
      state.lastSignificant = "word";
      state.lastWord = word;
      if (word === "function") {
        appendOwn(state.pendingFunctions, {
          kind: wasStatementStart ? "B" : "O",
          phase: "before-params",
          typeCanEnd: false,
        });
      } else {
        updatePendingReturnTypeWord(state, word);
      }
      if (wasStatementStart && (word === "type" || word === "import" || word === "interface" || word === "declare" || word === "export")) state.typeDeclaration = true;
      if (wasStatementStart && (word === "break" || word === "continue" || word === "debugger")) state.restrictedLineStatement = true;
      state.statementStart = wasStatementStart && statementPrefixWords.has(word);
    }
    return !(hostExpressionBoundaryWords.has(word) || regexControlStatementWords.has(word));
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

function regexLiteralEnd(code: string, slash: number): number {
  let inClass = false;
  for (let index = slash + 1; index < code.length; index++) {
    const ch = code[index];
    if (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") return -1;
    if (ch === "\\") {
      index++;
    } else if (ch === "[") {
      inClass = true;
    } else if (ch === "]") {
      inClass = false;
    } else if (ch === "/" && !inClass) {
      index++;
      while (/[a-z]/i.test(code[index] ?? "")) index++;
      return index;
    }
  }
  return -1;
}

function jsxTagEnd(code: string, start: number): number {
  let blockComment = false;
  let expressionDepth = 0;
  let lineComment = false;
  let quote: HostQuote | "`" | undefined;
  for (let index = start + 1; index < code.length; index++) {
    const ch = code[index];
    if (lineComment) {
      if (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") lineComment = false;
    } else if (blockComment) {
      if (ch === "*" && code[index + 1] === "/") {
        blockComment = false;
        index++;
      }
    } else if (quote) {
      if (ch === "\\") index++;
      else if (ch === quote) quote = undefined;
    } else if (ch === "/" && code[index + 1] === "*") {
      blockComment = true;
      index++;
    } else if (expressionDepth > 0 && ch === "/" && code[index + 1] === "/") {
      lineComment = true;
      index++;
    } else if (ch === "'" || ch === '"' || ch === "`") {
      quote = ch;
    } else if (ch === "{") {
      expressionDepth++;
    } else if (ch === "}" && expressionDepth > 0) {
      expressionDepth--;
    } else if (ch === ">" && expressionDepth === 0) {
      return index;
    }
  }
  return -1;
}

const indexedHostQuoteWords = new Set(["case", "from", "return", "throw", "yield"]);

function isIndexedHostQuoteStart(code: string, index: number): boolean {
  if (code[index] === "`") return true;
  let before = index - 1;
  while (before >= 0 && /\s/.test(code[before] ?? "")) before--;
  if (before < 0 || "=([{,:;!?&|+-*%^~<>".includes(code[before] ?? "")) return true;
  const end = before + 1;
  while (before >= 0 && /[\w$]/.test(code[before] ?? "")) before--;
  return indexedHostQuoteWords.has(code.slice(before + 1, end));
}

function indexMatchedJsxOpenings(code: string): ReadonlySet<number> {
  const matched = new Set<number>();
  const openings = new Map<string, number[]>();
  let blockComment = false;
  let lineComment = false;
  let quote: HostQuote | "`" | undefined;
  for (let index = 0; index < code.length; index++) {
    const ch = code[index];
    if (lineComment) {
      if (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") lineComment = false;
      continue;
    }
    if (blockComment) {
      if (ch === "*" && code[index + 1] === "/") {
        blockComment = false;
        index++;
      }
      continue;
    }
    if (quote) {
      if (ch === "\\") index = escapedSequenceEnd(code, index, quote === "`") - 1;
      else if (ch === quote) quote = undefined;
      continue;
    }
    if (ch === "/" && code[index + 1] === "/") {
      lineComment = true;
      index++;
      continue;
    }
    if (ch === "/" && code[index + 1] === "*") {
      blockComment = true;
      index++;
      continue;
    }
    if ((ch === "'" || ch === '"' || ch === "`") && isIndexedHostQuoteStart(code, index)) {
      quote = ch;
      continue;
    }
    if (ch !== "<") continue;

    const closing = code[index + 1] === "/";
    const nameStart = index + (closing ? 2 : 1);
    let nameEnd = nameStart;
    if (code[nameStart] !== ">") {
      if (!/[A-Z_$a-z]/.test(code[nameStart] ?? "")) continue;
      while (/[\w$:.-]/.test(code[nameEnd] ?? "")) nameEnd++;
    }
    const name = code.slice(nameStart, nameEnd);
    const end = jsxTagEnd(code, index);
    if (end === -1) continue;
    if (closing) {
      const stack = openings.get(name);
      const opening = stack?.pop();
      if (opening !== undefined) matched.add(opening);
    } else {
      let beforeEnd = end - 1;
      while (/\s/.test(code[beforeEnd] ?? "")) beforeEnd--;
      if (code[beforeEnd] === "/") {
        matched.add(index);
      } else {
        let stack = openings.get(name);
        if (!stack) {
          stack = [];
          openings.set(name, stack);
        }
        appendOwn(stack, index);
      }
    }
    index = end;
  }
  return matched;
}

function isLikelyJsxRootOpening(start: number, canEndExpression: boolean, matchedOpenings: ReadonlySet<number>): boolean {
  return !canEndExpression && matchedOpenings.has(start);
}

function hostLiteralGroupLimit(code: string, from: number, quote: HostQuote | undefined, comment: "block" | "line" | undefined, templateText: boolean): number {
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
      else if (ch === quote || ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") return index;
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
 * Non-group text is preserved. Unbalanced `{` (no matching `}`) is left as-is.
 */
function expandHostGroups(code: string): string {
  if (!code.includes("{")) return code;

  const matchedJsxOpenings = code.includes("<") ? indexMatchedJsxOpenings(code) : new Set<number>();
  let out = "";
  let i = 0;
  let hostQuote: HostQuote | undefined;
  let hostComment: "block" | "line" | undefined;
  let hostLiteralLimit = -1;
  let hostLiteralCssBoundary = 0;
  const hostBraceKinds: string[] = [];
  let hostDeclarationBoundary = 0;
  const hostExpression = createHostExpressionState();
  let rootCss: CssBlockState | undefined;
  let rootCssBoundary = 0;
  let jsxClosingTag = false;
  let jsxDepth = 0;
  let jsxMode: "tag" | "text" | undefined;
  let jsxResumeModes = "";
  const jsxRoots: JsxRootFrame[] = [];
  const templates: TemplateFrame[] = [];
  let previousExpansionEnd = -1;
  while (i < code.length) {
    const ch = code[i];
    if (rootCss) {
      const after = consumeCssBlock(code, i, rootCss);
      out += code.slice(i, after);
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
        out += ch;
        i++;
        continue;
      }
      if (hostComment === "block" && ch === "*" && code[i + 1] === "/") {
        hostComment = undefined;
        hostLiteralLimit = -1;
        hostLiteralCssBoundary = 0;
        out += "*/";
        i += 2;
        continue;
      }
      if (ch !== "{") {
        out += ch;
        i++;
        continue;
      }
    } else if (hostQuote) {
      if (ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029") {
        hostQuote = undefined;
        hostLiteralLimit = -1;
        hostLiteralCssBoundary = 0;
        markExpressionEnd(hostExpression, "string");
        out += ch;
        i++;
        continue;
      }
      if (ch === "\\") {
        const after = escapedSequenceEnd(code, i);
        out += code.slice(i, after);
        i = after;
        continue;
      }
      if (ch === hostQuote) {
        hostQuote = undefined;
        hostLiteralLimit = -1;
        hostLiteralCssBoundary = 0;
        markExpressionEnd(hostExpression, "string");
        out += ch;
        i++;
        continue;
      }
      if (ch !== "{") {
        out += ch;
        i++;
        continue;
      }
    } else if (templates.at(-1)?.inText) {
      const template = templates.at(-1)!;
      if (ch === "\\") {
        const after = escapedSequenceEnd(code, i, true);
        out += code.slice(i, after);
        i = after;
        continue;
      }
      if (ch === "`") {
        templates.pop();
        markExpressionEnd(hostExpression, "template");
        out += ch;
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
        out += ch;
        i++;
        continue;
      }
      if (template.css) {
        const after = consumeCssBlock(code, i, template.css);
        out += code.slice(i, after);
        i = after;
        if (template.css.depth === 0) {
          template.css = undefined;
          template.cssBoundary = after;
        }
        continue;
      }
      if (ch !== "{") {
        out += ch;
        i++;
        continue;
      }
    } else if (jsxMode === "text") {
      if (ch === "{") {
        jsxResumeModes += "T";
        jsxMode = undefined;
        appendOwn(hostBraceKinds, "J");
        hostExpression.canEnd = false;
        hostExpression.forceRegex = false;
        hostExpression.lastSignificant = "{";
        hostExpression.lastWord = "";
      } else if (ch === "<" && (code[i + 1] === "/" || code[i + 1] === ">" || /[A-Z_$a-z]/.test(code[i + 1] ?? ""))) {
        jsxClosingTag = code[i + 1] === "/";
        jsxMode = "tag";
      }
      out += ch;
      i++;
      continue;
    } else if (jsxMode === "tag" && ch === "{") {
      jsxResumeModes += "G";
      jsxMode = undefined;
      appendOwn(hostBraceKinds, "J");
      hostExpression.canEnd = false;
      hostExpression.forceRegex = false;
      hostExpression.lastSignificant = "{";
      hostExpression.lastWord = "";
      out += ch;
      i++;
      continue;
    } else if (jsxMode === "tag" && ch === ">") {
      let before = i - 1;
      while (/\s/.test(code[before] ?? "")) before--;
      const selfClosing = code[before] === "/";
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
      out += ch;
      i++;
      continue;
    } else if (jsxMode === "tag" && ch !== "'" && ch !== '"') {
      out += ch;
      i++;
      continue;
    } else if (ch === "<" && isLikelyJsxRootOpening(i, hostExpression.canEnd, matchedJsxOpenings)) {
      appendOwn(jsxRoots, { baseDepth: jsxDepth, resumeExpression: hostBraceKinds.includes("J") });
      jsxClosingTag = false;
      jsxMode = "tag";
      out += ch;
      i++;
      continue;
    } else if (ch === "'" || ch === '"') {
      hostQuote = ch;
      hostLiteralLimit = -1;
      hostLiteralCssBoundary = i + 1;
      out += ch;
      i++;
      continue;
    } else if (ch === "`") {
      appendOwn(templates, { cssBoundary: i + 1, groupLimit: -1, inText: true, interpolationDepth: 0 });
      out += ch;
      i++;
      continue;
    } else if (ch === "/" && code[i + 1] === "/") {
      hostComment = "line";
      hostLiteralLimit = -1;
      hostLiteralCssBoundary = i + 2;
      out += "//";
      i += 2;
      continue;
    } else if (ch === "/" && code[i + 1] === "*") {
      hostComment = "block";
      hostLiteralLimit = -1;
      hostLiteralCssBoundary = i + 2;
      out += "/*";
      i += 2;
      continue;
    } else if (ch === "/" && startsRegexLiteral(code, i, hostExpression.forceRegex, hostExpression.canEnd)) {
      const after = regexLiteralEnd(code, i);
      if (after !== -1) {
        out += code.slice(i, after);
        i = after;
        markExpressionEnd(hostExpression, "regex");
        continue;
      }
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
        jsxMode = jsxResumeModes.at(-1) === "G" ? "tag" : "text";
        jsxResumeModes = jsxResumeModes.slice(0, -1);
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
      out += ch;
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
        applySemicolonBoundary(hostExpression);
        if (hostBraceKinds.length === 0) hostDeclarationBoundary = i + 1;
      }
      out += ch;
      i++;
      continue;
    }
    const hostLexicalBrace = hostComment === undefined && hostQuote === undefined && !templates.at(-1)?.inText;
    const pendingBraceKind = hostLexicalBrace ? pendingFunctionBraceKind(hostExpression) : undefined;
    const labeledBlock = hostLexicalBrace && hostExpression.labelColon >= 0;
    if (
      hostLexicalBrace &&
      (hostBraceKinds.length > 0 ||
        pendingBraceKind !== undefined ||
        labeledBlock ||
        hostExpression.forceRegex ||
        (!!hostExpression.lastSignificant && hostExpressionBoundaryChars.includes(hostExpression.lastSignificant)) ||
        hostExpressionBoundaryWords.has(hostExpression.lastWord) ||
        hasHostExpressionBoundary(code, i, hostDeclarationBoundary) ||
        startsWithQuotedHostKey(code, i) ||
        startsWithHostSpread(code, i))
    ) {
      const braceKind = hostExpression.forceRegex || labeledBlock ? "B" : (pendingBraceKind ?? (isHostBlockOpening(code, i, hostDeclarationBoundary, hostExpression.parenKinds.length, hostExpression.lastSignificant) ? "B" : "O"));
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
      out += ch;
      i++;
      continue;
    }

    const template = templates.at(-1);
    let literalLimit = code.length;
    if (hostQuote || hostComment) {
      if (hostLiteralLimit < i) hostLiteralLimit = hostLiteralGroupLimit(code, i + 1, hostQuote, hostComment, false);
      literalLimit = hostLiteralLimit;
    } else if (template?.inText) {
      if (template.groupLimit < i) template.groupLimit = hostLiteralGroupLimit(code, i + 1, undefined, undefined, true);
      literalLimit = template.groupLimit;
    }
    if ((code[i - 1] === "#" || code[i - 1] === "@") && !isEscapedAt(code, i - 1)) {
      const interpolationEnd = findCssBlockEnd(code, i, literalLimit);
      if (interpolationEnd !== -1) {
        out += code.slice(i, interpolationEnd + 1);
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
    const cssPrefix = cssContext && hasHostCssBlockPrefix(code, i, inTemplateText, cssLowerBound);
    const cssEnd = cssPrefix ? findCssBlockEnd(code, i, literalLimit) : -1;
    const crossesBoundedHostLiteral = (hostQuote !== undefined || hostComment !== undefined) && cssEnd === -1;
    if (cssPrefix && !crossesBoundedHostLiteral && (cssEnd === -1 || code[cssEnd + 1] !== "@")) {
      const css: CssBlockState = { blockComment: false, depth: 1, lineComment: false, parenDepth: 0 };
      if (inTemplateText) template.css = css;
      else rootCss = css;
      out += ch;
      i++;
      continue;
    }
    if (boundary.kind !== "close") {
      out += code.slice(i, boundary.index);
      i = boundary.index;
      if (inTemplateText) template.cssBoundary = boundary.index;
      else if (hostQuote || hostComment) hostLiteralCssBoundary = boundary.index;
      else rootCssBoundary = boundary.index;
      continue;
    }

    const body = code.slice(i + 1, end);
    const { conds, end: after } = readTrailingConditions(code, end + 1, literalLimit);
    const decls = splitDeclarations(body);
    if (decls.length === 0) {
      out += ch;
      i++;
      continue;
    }
    if (previousExpansionEnd === i && out.length > 0 && !/\s/.test(out.at(-1)!)) out += " ";
    out += decls.map((d) => `${d}${conds}`).join(" ");
    previousExpansionEnd = after;
    if (inTemplateText) template.cssBoundary = after;
    else if (hostQuote || hostComment) hostLiteralCssBoundary = after;
    else rootCssBoundary = after;
    i = after;
  }

  return out;
}

/** Expand groups in host source, including groups nested in strings/arrays. */
export function expandGroups(code: string): string {
  return expandHostGroups(code);
}

/** Expand groups in a class list while preserving braces inside attached literals. */
export function expandClassGroups(code: string): string {
  if (!code.includes("{")) return code;

  let out = "";
  let index = 0;
  let previousExpansionEnd = -1;
  const literal: LiteralState = { closers: [] };
  while (index < code.length) {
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
      out += code.slice(index, boundary.index);
      index = boundary.index;
      continue;
    }
    const end = boundary.index;
    const body = code.slice(index + 1, end);
    const { conds, end: after } = readTrailingConditions(code, end + 1);
    const declarations = splitDeclarations(body);
    if (declarations.length === 0) {
      out += ch;
      index++;
      continue;
    }
    if (previousExpansionEnd === index && out.length > 0 && !/\s/.test(out.at(-1)!)) out += " ";
    out += declarations.map((declaration) => `${declaration}${conds}`).join(" ");
    previousExpansionEnd = after;
    index = after;
  }
  return out;
}
