import { defineArrayAppend as appendOwn } from "./array-internal";
import { intrinsicRegExpFlags, intrinsicRegExpSource, nativeRegExpExec } from "./regexp";
import type { DynamicRule } from "./types";

// Internal (not re-exported from the package barrel): the match-time dispatch
// index for dynamic rules. A `prop:value` token scans only the rules that could
// match it — its property-prefix bucket(s) plus the prefix-less fallback —
// instead of linearly scanning all ~300 dynamic rules. This is the engine's
// hottest path (see the generator), so the index is kept pure + independently
// testable here.

/** A dynamic rule's prefix bucket map plus the fallback (prefix-less) bucket. */
export interface DynamicRuleIndex<Theme extends object> {
  /** Property prefix → the rules that can match a `prefix:…` token, in scan order. */
  map: Map<string, DynamicRule<Theme>[]>;
  /** Rules without an enumerable literal prefix — scanned for every token. */
  fallback: DynamicRule<Theme>[];
}

const LITERAL_RE = /[a-zA-Z0-9_-]/;
// Beyond this point the index costs more memory than the bounded lookup is worth;
// returning `null` keeps matching exact by routing the rule through the fallback.
const MAX_DYNAMIC_RULE_KEYS = 256;
// Indexing is optional: deeply nested valid regexes must not exhaust our stack.
const MAX_DYNAMIC_RULE_DEPTH = 64;

function ruleMetaValue<T>(meta: object | undefined, key: PropertyKey): T | undefined {
  let owner: object | null | undefined = meta;
  while (owner != null && owner !== Object.prototype && owner !== Array.prototype && owner !== Function.prototype) {
    if (Object.hasOwn(owner, key)) return Reflect.get(meta!, key) as T;
    owner = Object.getPrototypeOf(owner);
  }
}

/** Cartesian append: every prefix in `a` concatenated with every suffix in `b`. */
function cross(a: readonly string[], b: readonly string[]): string[] | null {
  if (b.length > 0 && a.length > MAX_DYNAMIC_RULE_KEYS / b.length) return null;
  const out: string[] = [];
  for (const x of a) for (const y of b) appendOwn(out, x + y);
  return out;
}

/** Whether the regex has independent top-level alternatives. */
function hasTopLevelAlternation(source: string): boolean {
  let escaped = false;
  let groupDepth = 0;
  let inClass = false;

  for (let index = 1; index < source.length; index++) {
    const char = source[index];
    if (escaped) {
      escaped = false;
    } else if (char === "\\") {
      escaped = true;
    } else if (inClass) {
      if (char === "]") inClass = false;
    } else if (char === "[") {
      inClass = true;
    } else if (char === "(") {
      groupDepth++;
    } else if (char === ")") {
      if (groupDepth > 0) groupDepth--;
    } else if (char === "|" && groupDepth === 0) {
      return true;
    }
  }

  return false;
}

function isSingleMandatoryColon(source: string, index: number): boolean {
  return source[index] === ":" && !/[?*+{]/.test(source[index + 1] ?? "");
}

/**
 * Enumerate the literal prefixes a regex matches up to a **mandatory top-level
 * `:`**, as a cartesian product over a small grammar of atoms — literal runs,
 * `(a|b|…)` / `(?:a|b|…)` groups, `[abc]` char classes, and their optional `?`
 * forms. Returns `null` (→ fallback) for anything outside that grammar, or when
 * the `:` is optional / absent (a colon-less bare token must stay reachable via
 * the fallback bucket). Conservative by design: only bucket when the full prefix
 * set is provably exhaustive.
 */
function enumeratePrefix(source: string): string[] | null {
  if (!source.startsWith("^")) return null;
  // `^foo:…$|^bar:…$` has more than one independently anchored prefix. The
  // prefix parser below stops at the first mandatory colon, so such expressions
  // must remain on the exact full-scan path.
  if (hasTopLevelAlternation(source)) return null;

  // Most rules start with a plain `^property:` prefix. Avoid the general parser
  // and its intermediate cartesian arrays for this startup-critical path.
  let literalEnd = 1;
  while (literalEnd < source.length && LITERAL_RE.test(source[literalEnd])) literalEnd++;
  if (literalEnd > 1 && isSingleMandatoryColon(source, literalEnd)) return [source.slice(1, literalEnd)];

  const seq = parseSequence(source, 1, ":");
  // Must have stopped at a real, top-level, mandatory `:`.
  if (!seq || !isSingleMandatoryColon(source, seq.end)) return null;
  // Dispatch uses the text before the first colon. Empty alternatives and keys
  // containing a colon cannot be represented by that lookup, so the entire
  // rule must stay on the fallback path.
  if (seq.combos.some((key) => key.length === 0 || key.includes(":"))) return null;
  const keys = [...new Set(seq.combos)];
  return keys.length ? keys : null;
}

/** Parse a sequence of atoms from `i` until a top-level char in `stops` (or end). */
function parseSequence(src: string, i: number, stops: string, depth = 0): { combos: string[]; end: number } | null {
  let combos = [""];
  while (i < src.length) {
    const c = src[i];
    if (stops.includes(c)) break;

    if (LITERAL_RE.test(c)) {
      let lit = "";
      while (i < src.length && LITERAL_RE.test(src[i])) lit += src[i++];
      combos = combos.map((p) => p + lit);
      continue;
    }

    let atom: { combos: string[]; end: number } | null = null;
    if (c === "(") atom = depth < MAX_DYNAMIC_RULE_DEPTH ? parseGroup(src, i, depth + 1) : null;
    else if (c === "[") atom = parseClass(src, i);
    else return null; // `.` \ + * { | $ … → not enumerable

    if (!atom) return null;
    i = atom.end;
    let options = atom.combos;
    if (src[i] === "?") {
      options = ["", ...options]; // optional → may contribute nothing
      i++;
    } else if (src[i] === "*" || src[i] === "+" || src[i] === "{") {
      return null; // repetition → unbounded, not enumerable
    }
    const crossed = cross(combos, options);
    if (!crossed) return null;
    combos = crossed;
  }
  return { combos, end: i };
}

/** Parse `(…)` / `(?:…)` at `i` (a `(`) into its alternative strings. */
function parseGroup(src: string, i: number, depth: number): { combos: string[]; end: number } | null {
  i++; // past "("
  if (src.startsWith("?:", i)) i += 2;
  else if (src[i] === "?") return null; // lookarounds / named groups → bail
  const combos: string[] = [];
  for (;;) {
    const alt = parseSequence(src, i, "|)", depth);
    if (!alt) return null;
    for (const value of alt.combos) appendOwn(combos, value);
    if (combos.length > MAX_DYNAMIC_RULE_KEYS) return null;
    i = alt.end;
    if (src[i] === "|") {
      i++;
      continue;
    }
    if (src[i] === ")") return { combos, end: i + 1 };
    return null; // ran off the end without closing
  }
}

/** Parse a simple `[abc]` char class at `i` (a `[`) — single literal chars only. */
function parseClass(src: string, i: number): { combos: string[]; end: number } | null {
  i++; // past "["
  if (src[i] === "^") return null; // negated class
  const chars: string[] = [];
  while (i < src.length && src[i] !== "]") {
    const c = src[i];
    if (c === "\\" || c === "-") return null; // escapes / ranges → not a plain enumeration
    appendOwn(chars, c);
    if (chars.length > MAX_DYNAMIC_RULE_KEYS) return null;
    i++;
  }
  if (src[i] !== "]") return null;
  return { combos: chars, end: i + 1 };
}

/**
 * The literal property prefixes a dynamic rule can match (e.g. `^p((?:x|y)?):` →
 * `["p","px","py"]`, `^bg-color:…` → `["bg-color"]`). Returns `null` for rules
 * that carry a `meta.prefix` or whose matcher isn't a fully-enumerable
 * `^<prefix>:` shape — those go to the prefix-less fallback bucket.
 */
export function dynamicRuleKeys<Theme extends object>(rule: DynamicRule<Theme>): string[] | null {
  if (ruleMetaValue(rule[2], "prefix")) return null; // prefix-stripping rules: keep in the fallback
  const [matcher] = rule;
  if (!(matcher instanceof RegExp)) return null;
  // The index is derived from the built-in RegExp source. A custom `exec`
  // implementation (including a subclass override) may match a different
  // prefix, so only ordinary RegExp instances are safe to bucket.
  if (Object.hasOwn(matcher, "exec") || Object.getPrototypeOf(matcher) !== RegExp.prototype || matcher.exec !== nativeRegExpExec) return null;
  // Flags can change reachability (`i` changes case, `m` changes where `^`
  // matches). Keep flagged user rules on the conservative full-scan path.
  if (intrinsicRegExpFlags(matcher)) return null;
  return enumeratePrefix(intrinsicRegExpSource(matcher));
}

/**
 * Index dynamic rules by their property prefix. Each bucket is an order-preserving
 * subsequence of `rulesDynamic` (its own-prefix rules + the fallback), so
 * first-match-wins priority is identical to a full linear scan.
 */
export function buildDynamicIndex<Theme extends object>(rulesDynamic: readonly DynamicRule<Theme>[]): DynamicRuleIndex<Theme> {
  const keyed = rulesDynamic.map((rule) => [rule, dynamicRuleKeys(rule)] as const);

  // Allocate every bucket once, then stream rules into the relevant buckets.
  // This preserves scan order without filtering the full rule list per key.
  const map = new Map<string, DynamicRule<Theme>[]>();
  for (const [, keys] of keyed) {
    if (keys === null) continue;
    for (const key of keys) {
      if (!map.has(key)) map.set(key, []);
    }
  }

  const fallback: DynamicRule<Theme>[] = [];
  for (const [rule, keys] of keyed) {
    if (keys === null) {
      appendOwn(fallback, rule);
      for (const bucket of map.values()) appendOwn(bucket, rule);
      continue;
    }
    for (const key of keys) appendOwn(map.get(key)!, rule);
  }

  return { map, fallback };
}
