/**
 * Token parsing primitives.
 *
 * Splits a single TeaCSS class token into its stable structural parts so every
 * later stage (the `@` condition axis, escaping, rules) can build on one source
 * of truth. This module is pure structure: it does not resolve rules, variants,
 * or CSS. The current token shape is documented in
 * `docs/proposals/v00-teacss.md`.
 *
 * Token shape:
 *
 * ```txt
 * (property:value | keyword)[!](@cond)*
 * ```
 *
 * - A declaration is either `property:value` (split on the first depth-0 `:`) or
 *   a bare keyword (no depth-0 `:`, e.g. `relative`, `sticky`, `truncate`).
 * - `()` and `[]` are literal regions; operators inside them (`:` `!` `@` …) do
 *   not participate in parsing.
 * - `!` immediately after the value (before any `@`) is `!important`.
 * - The value extends up to the first depth-0 `!` or `@`.
 * - Zero or more `@cond` segments follow; each is captured verbatim (without its
 *   leading `@`). Interpreting a condition (pseudo / target / media / NOT `!…` …)
 *   belongs to the condition pipeline.
 */

export interface ParsedClassToken {
  /** The full original token, unchanged. */
  raw: string;
  /** Declaration body without the trailing `!` or any `@cond` (e.g. `bg:red`, `d:flex`, `content:[""]`). */
  body: string;
  /** Property side, present only when the declaration has a depth-0 `:`. */
  property?: string;
  /** Value side, present only when the declaration has a depth-0 `:`. */
  value?: string;
  /** True when the declaration is a bare keyword (no depth-0 `:`). */
  keyword: boolean;
  /** True when a depth-0 `!` immediately follows the value (`!important`). */
  important: boolean;
  /** Ordered `@cond` segments, each without its leading `@` (e.g. `["hover"]`, `[">li::after"]`). */
  conditions: string[];
}

function setOwnArrayIndex<Value>(target: Value[], index: number, value: Value): void {
  Object.defineProperty(target, index, {
    configurable: true,
    enumerable: true,
    value,
    writable: true,
  });
}

function appendOwnArrayValue<Value>(target: Value[], value: Value): void {
  const index = target.length;
  if (index in target) {
    setOwnArrayIndex(target, index, value);
  } else {
    target[index] = value;
  }
}

/**
 * Parse a single class token into its structural parts.
 *
 * Pure and total: any non-empty string yields a result. Malformed tokens (e.g.
 * unbalanced brackets) are parsed leniently rather than throwing — validation is
 * left to the rule layer.
 */
export function parseClassToken(raw: string): ParsedClassToken {
  // Single left-to-right scan tracking literal-region depth, recording the first
  // depth-0 `:` (declaration split) and every depth-0 `@` (condition boundaries).
  let closers = "";
  let quote: string | undefined;
  let firstColon = -1;
  let firstAt = -1;
  let lastDepthZeroBang = -1;
  const atPositions: number[] = [];

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = undefined;
      continue;
    }
    // Conditions carry CSS selectors, whose escapes/comments also apply outside brackets.
    if ((closers.length > 0 || firstAt !== -1) && ch === "\\") {
      i++;
      continue;
    }
    if (closers.length > 0 && (ch === '"' || ch === "'")) {
      quote = ch;
      continue;
    }
    if ((closers.length > 0 || firstAt !== -1) && ch === "/" && raw[i + 1] === "*") {
      const close = raw.indexOf("*/", i + 2);
      if (close < 0) break;
      i = close + 1;
      continue;
    }
    if (ch === "(" || ch === "[") {
      closers += ch === "(" ? ")" : "]";
    } else if (ch === closers.at(-1)) {
      closers = closers.slice(0, -1);
    } else if (closers.length === 0) {
      if (ch === "@") {
        if (firstAt === -1) firstAt = i;
        appendOwnArrayValue(atPositions, i);
      } else if (firstAt === -1) {
        if (ch === ":" && firstColon === -1) {
          // Only the first depth-0 `:` that appears before any `@` splits the declaration.
          firstColon = i;
        } else if (ch === "!") {
          lastDepthZeroBang = i;
        }
      }
    }
  }

  // The declaration segment ends at the first depth-0 `@` (or the token's end).
  const declEnd = firstAt === -1 ? raw.length : firstAt;
  let declaration = raw.slice(0, declEnd);

  // Trailing depth-0 `!` on the declaration segment = `!important`.
  // (A literal `!` in the value must be inside `[]`, so it stays at depth > 0.)
  // `declEnd > 0` keeps an `@`-leading token (empty declaration) from
  // matching the `-1` "no bang" sentinel.
  let important = false;
  if (declEnd > 0 && lastDepthZeroBang === declEnd - 1) {
    important = true;
    declaration = declaration.slice(0, -1);
  }

  // Split conditions on each depth-0 `@`, stripping the leading `@` from each.
  const conditions: string[] = [];
  for (let k = 0; k < atPositions.length; k++) {
    const start = atPositions[k] + 1;
    const end = k + 1 < atPositions.length ? atPositions[k + 1] : raw.length;
    appendOwnArrayValue(conditions, raw.slice(start, end));
  }

  // Declaration form: `property:value` (depth-0 `:` exists) or bare keyword.
  const hasColon = firstColon !== -1 && firstColon < declEnd;
  if (hasColon) {
    return {
      raw,
      body: declaration,
      property: raw.slice(0, firstColon),
      value: declaration.slice(firstColon + 1),
      keyword: false,
      important,
      conditions,
    };
  }

  return {
    raw,
    body: declaration,
    keyword: true,
    important,
    conditions,
  };
}
