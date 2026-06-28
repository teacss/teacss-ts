/**
 * Token + group structure `cn` needs, kept zero-dependency.
 *
 * `parseToken` mirrors @teacss/core's `parseClassToken` scan (depth-aware over
 * `()`/`[]` literal regions), but returns only what merging needs: the prefix
 * (conflict-group seed), the `@cond` chain, and trailing `!important`. A
 * consistency test locks it against core (`parse.test.ts`).
 *
 * `expandGroups` is copied verbatim from @teacss/core `group.ts` (pure, no deps)
 * so `{a;b}@c` expands to atoms before merging — same source of truth, locked by
 * the same consistency test.
 */

export interface CnToken {
  raw: string;
  /** Property side for `p:v`, or the bare keyword. The conflict-group seed. */
  prefix: string;
  /** True when there is no depth-0 `:` before any `@` (a bare keyword). */
  keyword: boolean;
  /** `@cond` segments without their leading `@`, in order. */
  conditions: string[];
  /** Trailing depth-0 `!important`. */
  important: boolean;
}

/** Parse one class token into the parts merging cares about. Pure and total. */
export function parseToken(raw: string): CnToken {
  let depth = 0;
  let firstColon = -1;
  let firstAt = -1;
  const atPositions: number[] = [];

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") {
      if (depth > 0) depth--;
    } else if (depth === 0) {
      if (ch === "@") {
        if (firstAt === -1) firstAt = i;
        atPositions.push(i);
      } else if (ch === ":" && firstColon === -1 && firstAt === -1) {
        firstColon = i;
      }
    }
  }

  const declEnd = firstAt === -1 ? raw.length : firstAt;
  let declaration = raw.slice(0, declEnd);
  let important = false;
  if (declaration.endsWith("!")) {
    important = true;
    declaration = declaration.slice(0, -1);
  }

  const conditions: string[] = [];
  for (let k = 0; k < atPositions.length; k++) {
    const start = atPositions[k] + 1;
    const end = k + 1 < atPositions.length ? atPositions[k + 1] : raw.length;
    conditions.push(raw.slice(start, end));
  }

  const hasColon = firstColon !== -1 && firstColon < declEnd;
  const prefix = hasColon ? declaration.slice(0, firstColon) : declaration;
  return { raw, prefix, keyword: !hasColon, conditions, important };
}

// --- {} group expansion (verbatim from @teacss/core/group.ts) -----------------

function findGroupEnd(code: string, open: number): number {
  let paren = 0;
  let bracket = 0;
  for (let i = open + 1; i < code.length; i++) {
    const ch = code[i];
    if (ch === "(") paren++;
    else if (ch === ")") {
      if (paren > 0) paren--;
    } else if (ch === "[") bracket++;
    else if (ch === "]") {
      if (bracket > 0) bracket--;
    } else if (ch === "}" && paren === 0 && bracket === 0) {
      return i;
    }
  }
  return -1;
}

function readTrailingConditions(code: string, from: number): { conds: string; end: number } {
  if (code[from] !== "@") return { conds: "", end: from };
  let paren = 0;
  let bracket = 0;
  let i = from;
  for (; i < code.length; i++) {
    const ch = code[i];
    if (ch === "(") paren++;
    else if (ch === ")") {
      if (paren > 0) paren--;
    } else if (ch === "[") bracket++;
    else if (ch === "]") {
      if (bracket > 0) bracket--;
    } else if (/\s/.test(ch) && paren === 0 && bracket === 0) {
      break;
    }
  }
  return { conds: code.slice(from, i), end: i };
}

function splitDeclarations(body: string): string[] {
  const out: string[] = [];
  let paren = 0;
  let bracket = 0;
  let start = 0;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === "(") paren++;
    else if (ch === ")") {
      if (paren > 0) paren--;
    } else if (ch === "[") bracket++;
    else if (ch === "]") {
      if (bracket > 0) bracket--;
    } else if (ch === ";" && paren === 0 && bracket === 0) {
      out.push(body.slice(start, i));
      start = i + 1;
    }
  }
  out.push(body.slice(start));
  return out.map((s) => s.trim()).filter(Boolean);
}

/** Expand every `{…}@cond` group into space-separated atomic tokens. */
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
      out += code.slice(i);
      break;
    }

    const body = code.slice(i + 1, end);
    const { conds, end: after } = readTrailingConditions(code, end + 1);
    const decls = splitDeclarations(body);
    out += decls.map((d) => `${d}${conds}`).join(" ");
    i = after;
  }

  return out;
}
