/**
 * Grouping `{decl;decl;…}@cond` (feature #24, v00 §Structure Rules 5).
 *
 * A pure, textual expansion run before the whitespace split: a `{ }` group is
 * local DRY sugar that expands to individual atomic tokens and itself emits no
 * CSS. Declarations inside are `;`-separated; any `@cond` immediately following
 * the closing `}` is distributed to every declaration.
 *
 *   {bg:red;c:white;p:4}@hover   →   bg:red@hover c:white@hover p:4@hover
 *   {bg:red;c:white}            →   bg:red c:white
 *
 * `()` and `[]` inside the group are literal regions (#03): `;`, `}`, `@` inside
 * them do not terminate the group or a declaration. Text outside groups is kept
 * verbatim, so this is safe to run over whole source strings.
 */

interface LiteralState {
  closers: string[];
  quote?: string;
}

/** Consume a delimiter/string character that is protected inside `()` / `[]`. */
function consumeLiteral(code: string, index: number, state: LiteralState): number | undefined {
  const ch = code[index];
  if (state.quote) {
    if (ch === "\\") return index + 1;
    if (ch === state.quote) state.quote = undefined;
    return index;
  }
  if (state.closers.length > 0 && (ch === '"' || ch === "'")) {
    state.quote = ch;
    return index;
  }
  if (state.closers.length > 0 && ch === "\\") return index + 1;
  if (ch === "(" || ch === "[") {
    state.closers.push(ch === "(" ? ")" : "]");
    return index;
  }
  if (ch === state.closers.at(-1)) {
    state.closers.pop();
    return index;
  }
}

/** Find the matching `}` for a `{` at `open`, respecting `()`/`[]` literal regions. */
function findGroupEnd(code: string, open: number): number {
  const state: LiteralState = { closers: [] };
  for (let i = open + 1; i < code.length; i++) {
    const ch = code[i];
    const consumed = consumeLiteral(code, i, state);
    if (consumed !== undefined) {
      i = consumed;
      continue;
    }
    if (ch === "}" && state.closers.length === 0) return i;
  }
  return -1;
}

const trailingConditionBoundaryRE = /[\s'"`;{},\]]/;

/** Read the `@cond` run immediately after `}`, stopping at a host boundary. */
function readTrailingConditions(code: string, from: number): { conds: string; end: number } {
  if (code[from] !== "@") return { conds: "", end: from };
  const state: LiteralState = { closers: [] };
  let i = from;
  for (; i < code.length; i++) {
    const ch = code[i];
    const consumed = consumeLiteral(code, i, state);
    if (consumed !== undefined) {
      i = consumed;
      continue;
    }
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
      out.push(body.slice(start, i));
      start = i + 1;
    }
  }
  out.push(body.slice(start));
  return out.map((s) => s.trim()).filter(Boolean);
}

function hasHostExpressionBoundary(code: string, open: number): boolean {
  let before = open - 1;
  while (before >= 0 && /\s/.test(code[before])) before--;
  return before >= 0 && "=([{,:>)$".includes(code[before]);
}

function shouldExpandGroup(code: string, open: number, declarations: readonly string[], conditions: string): boolean {
  if (declarations.length === 0) return false;
  // Multiple declarations or trailing conditions make the TeaCSS intent
  // explicit. A redundant one-declaration group is still supported unless its
  // opening brace follows a common host-expression boundary (`= {…}`, `${…}`).
  return declarations.length > 1 || conditions.length > 0 || !hasHostExpressionBoundary(code, open);
}

/**
 * Expand every `{…}@cond` group in `code` into space-separated atomic tokens.
 * Non-group text is preserved. Unbalanced `{` (no matching `}`) is left as-is.
 */
export function expandGroups(code: string): string {
  if (!code.includes("{")) return code;

  let out = "";
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    if (ch !== "{") {
      out += ch;
      i++;
      continue;
    }

    const end = findGroupEnd(code, i);
    if (end === -1) {
      // Unbalanced — emit the rest verbatim.
      out += code.slice(i);
      break;
    }

    const body = code.slice(i + 1, end);
    const { conds, end: after } = readTrailingConditions(code, end + 1);
    const decls = splitDeclarations(body);
    if (!shouldExpandGroup(code, i, decls, conds)) {
      out += ch;
      i++;
      continue;
    }
    out += decls.map((d) => `${d}${conds}`).join(" ");
    i = after;
  }

  return out;
}
