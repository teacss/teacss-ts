// The core entry pulls node:crypto, which the Storybook bundle cannot load.
import { parseClassToken } from "../../../packages-engine/core/src/token";

/**
 * Preset-aware token-level syntax highlighting.
 *
 * Decomposes a single TeaCSS class token into its grammatical parts so an editor
 * can color each part distinctly. The structural split follows the documented
 * token shape `(property:value | keyword)[!](@cond)*` (reusing the core parser
 * `parseClassToken`), and an optional preset-driven {@link SegmentClassifier}
 * refines the categories from the resolved config: which values are colors,
 * which conditions are breakpoints, etc.
 *
 * See teacss-rs `docs/proposals/v12-teacss.md` (Language Contract).
 */

/**
 * Highlight categories. Names use standard LSP semantic-token types so themes
 * can color them, while the extension also ships a scoped palette. Order is the
 * legend's type-index source of truth — append only.
 */
export const tokenSegmentTypes = [
  /** Property side of `property:value` (e.g. `bg`, `text`, `p`). */
  "property",
  /** A bare keyword utility (e.g. `flex`, `text-truncate`). */
  "class",
  /** A named/keyword value (e.g. `center`, `bold`) or a pseudo-class condition. */
  "keyword",
  /** A numeric value (e.g. `4`, `-2`, `1.5`). */
  "number",
  /** A value that resolves to a color (theme palette or literal). */
  "enumMember",
  /** An arbitrary/string value (e.g. `[10px]`, `["…"]`). */
  "string",
  /**
   * Punctuation: the `:` separator, the `@` condition marker, the `!` flag
   * (important or negation), the `$` variable sigil, the `|` CSS-var fallback
   * marker, selector/combinator
   * symbols (`. # > _ + ~`), arbitrary-value brackets and inner `_` (`[ ] _`),
   * and variant-group delimiters (`{ } ;`). The modifier picks the color within
   * this category.
   */
  "operator",
  /** A selector/combinator or pseudo-element condition body (e.g. `@>li` → `li`, `@::before`). */
  "type",
] as const;

export type TokenSegmentType = (typeof tokenSegmentTypes)[number];

/** Role modifiers applied on top of a type. Index order is the legend order — append only. */
export const tokenSegmentModifiers = ["important", "pseudoClass", "pseudoElement", "query", "selector", "variable", "combinator", "bracket", "group", "condition"] as const;

export type TokenSegmentModifier = (typeof tokenSegmentModifiers)[number];

export interface TokenSegment {
  /** Absolute start offset in the document. */
  start: number;
  /** Segment length in characters. */
  length: number;
  /** Highlight category. */
  type: TokenSegmentType;
  /** Modifier flags applied to this segment. */
  modifiers: TokenSegmentModifier[];
}

/**
 * Preset-driven refinements. Built from the resolved generator config so
 * classification reflects the user's preset (theme colors, breakpoints) rather
 * than hard-coded names. All hooks are optional; without them the decomposition
 * falls back to purely structural categories.
 */
export interface SegmentClassifier {
  /** True when a declaration value resolves to a color (theme palette or literal). */
  isColorValue?: (value: string) => boolean;
  /** True when a condition is a responsive breakpoint (theme `breakpoint`). */
  isBreakpoint?: (condition: string) => boolean;
}

const numericValueRE = /^-?(?:\d+\.?\d*|\.\d+)[a-z%]*$/i;
const selectorLeadRE = /^[>+~_[&.#*: ]/;
/** Relational lead symbols that get their own marker color: `. # > _ + ~`. */
const combinatorLeadRE = /^[>+~_.#]/;

/** Classify the value side of a declaration into a highlight category. */
function classifyValue(value: string, classify?: SegmentClassifier): TokenSegmentType {
  if (classify?.isColorValue?.(value)) return "enumMember";
  if (value.startsWith("[")) return "string";
  if (numericValueRE.test(value)) return "number";
  return "keyword";
}

/**
 * Classify a condition body (no leading `@`, no leading negation `!`). Reports
 * `symbolLen`: how many leading chars are a relational/combinator symbol that
 * should be split into its own marker segment (0 = no split).
 */
function classifyConditionBody(body: string, classify?: SegmentClassifier): { type: TokenSegmentType; modifier: TokenSegmentModifier; symbolLen: number } {
  if (body.startsWith("::")) return { type: "type", modifier: "pseudoElement", symbolLen: 0 };
  if (combinatorLeadRE.test(body)) return { type: "type", modifier: "selector", symbolLen: 1 };
  if (selectorLeadRE.test(body)) return { type: "type", modifier: "selector", symbolLen: 0 };
  if (classify?.isBreakpoint?.(body)) return { type: "keyword", modifier: "query", symbolLen: 0 };
  return { type: "keyword", modifier: "pseudoClass", symbolLen: 0 };
}

/**
 * Emit one `@cond` as segments and return the cursor after it. Splits the fixed
 * `@` marker (`operator.condition`) and any relational symbol (`. # > _ + ~`,
 * `operator.combinator`) from the condition body. A leading negation `!` is an
 * `operator.important` marker (amber, like the `!` flag). `condition` excludes
 * the `@`.
 */
function pushCondition(segments: TokenSegment[], condition: string, cursor: number, classify?: SegmentClassifier): number {
  segments.push({ start: cursor, length: 1, type: "operator", modifiers: ["condition"] });
  let p = cursor + 1;
  let body = condition;
  if (body.startsWith("!")) {
    segments.push({ start: p, length: 1, type: "operator", modifiers: ["important"] });
    p += 1;
    body = body.slice(1);
  }
  if (body.length) {
    const { type, modifier, symbolLen } = classifyConditionBody(body, classify);
    if (symbolLen) {
      segments.push({ start: p, length: symbolLen, type: "operator", modifiers: ["combinator"] });
      p += symbolLen;
      body = body.slice(symbolLen);
    }
    if (body.length) segments.push({ start: p, length: body.length, type, modifiers: [modifier] });
  }
  return cursor + condition.length + 1;
}

/**
 * Push an arbitrary value `[…]` as its own group: the `[ ]` brackets and every
 * inner `_` (the space escape) are `operator.bracket` markers, while the runs
 * between them stay `string`. Lets a theme color the bracket group distinctly.
 */
function pushArbitrary(segments: TokenSegment[], text: string, start: number): void {
  let runStart = -1;
  const flush = (end: number) => {
    if (runStart >= 0) {
      segments.push({ start: start + runStart, length: end - runStart, type: "string", modifiers: [] });
      runStart = -1;
    }
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "[" || ch === "]" || ch === "_") {
      flush(i);
      segments.push({ start: start + i, length: 1, type: "operator", modifiers: ["bracket"] });
    } else if (runStart < 0) {
      runStart = i;
    }
  }
  flush(text.length);
}

/**
 * Push a property- or value-side segment, splitting a leading `$` theme-variable
 * sigil into its own marker. Value-side `$name|fallback` also splits the `|`
 * fallback separator into the amber `operator.important` marker. The `$` marker
 * reuses the `operator` type with the `variable` modifier; names and fallback
 * values keep their own category (`property`, or the classified value type).
 * Arbitrary `[…]` values are decomposed into their bracket group via
 * {@link pushArbitrary}.
 */
function pushSigilSplit(segments: TokenSegment[], text: string, start: number, side: "property" | "value", classify?: SegmentClassifier): void {
  const sigil = text.startsWith("$") ? 1 : 0;
  if (sigil) segments.push({ start, length: 1, type: "operator", modifiers: ["variable"] });
  const name = text.slice(sigil);
  if (!name.length) return;
  if (side === "value" && name.startsWith("[")) {
    pushArbitrary(segments, name, start + sigil);
    return;
  }

  if (side === "value" && sigil && name.includes("|")) {
    const fallbackSeparator = name.indexOf("|");
    const variableName = name.slice(0, fallbackSeparator);
    const fallback = name.slice(fallbackSeparator + 1);
    if (variableName.length) segments.push({ start: start + sigil, length: variableName.length, type: classifyValue(variableName, classify), modifiers: [] });
    segments.push({ start: start + sigil + fallbackSeparator, length: 1, type: "operator", modifiers: ["important"] });
    if (fallback.length) {
      const fallbackStart = start + sigil + fallbackSeparator + 1;
      if (fallback.startsWith("[")) pushArbitrary(segments, fallback, fallbackStart);
      else segments.push({ start: fallbackStart, length: fallback.length, type: classifyValue(fallback, classify), modifiers: [] });
    }
    return;
  }

  const type = side === "property" ? "property" : classifyValue(name, classify);
  segments.push({ start: start + sigil, length: name.length, type, modifiers: [] });
}

/**
 * Decompose a single class token into typed, absolute-offset segments.
 *
 * `tokenStart` is the token's start offset in the document; every returned
 * segment offset is absolute. The parts always concatenate back to the original
 * token, so segments are contiguous and non-overlapping.
 */
export function getTokenSegments(token: string, tokenStart: number, classify?: SegmentClassifier): TokenSegment[] {
  if (!token) return [];
  if (token.startsWith("{") && token.includes("}")) return getGroupSegments(token, tokenStart, classify);

  const parsed = parseClassToken(token);
  const segments: TokenSegment[] = [];

  if (parsed.keyword) {
    // Bare keyword utility (no depth-0 `:`), or an arbitrary `[…]` property.
    if (parsed.body.length) {
      if (parsed.body.startsWith("[")) pushArbitrary(segments, parsed.body, tokenStart);
      else segments.push({ start: tokenStart, length: parsed.body.length, type: "class", modifiers: [] });
    }
  } else {
    const property = parsed.property ?? "";
    const value = parsed.value ?? "";
    if (property.length) {
      pushSigilSplit(segments, property, tokenStart, "property", classify);
    }
    segments.push({ start: tokenStart + property.length, length: 1, type: "operator", modifiers: [] });
    if (value.length) {
      pushSigilSplit(segments, value, tokenStart + property.length + 1, "value", classify);
    }
  }

  // `!` important flag, immediately after the declaration body.
  let cursor = tokenStart + parsed.body.length;
  if (parsed.important) {
    segments.push({ start: cursor, length: 1, type: "operator", modifiers: ["important"] });
    cursor += 1;
  }

  for (const condition of parsed.conditions) {
    cursor = pushCondition(segments, condition, cursor, classify);
  }

  return segments;
}

/**
 * Decompose a `{decl;decl;…}[!](@cond)*` variant group. The core parser does not
 * model groups, so we split here: `{` `;` `}` are punctuation, each inner
 * declaration is decomposed recursively, and the trailing `!` / `@cond`s reuse
 * the shared condition logic. Offsets stay absolute and contiguous.
 */
function bracketAwareIndex(text: string, target: string, from: number): number {
  let depth = 0;
  for (let index = from; index < text.length; index++) {
    const character = text[index];
    if (character === "\\") index++;
    else if (character === "[" || character === "(") depth++;
    else if (character === "]" || character === ")") depth--;
    else if (character === target && depth <= 0) return index;
  }
  return -1;
}

function getGroupSegments(token: string, tokenStart: number, classify?: SegmentClassifier): TokenSegment[] {
  const segments: TokenSegment[] = [];
  // The matched span comes from a bracket-aware scanner, so the closing brace
  // and declaration separators must be found bracket-aware too — a `}` or `;`
  // inside an arbitrary value (`{content:['}'];p:4}`) is literal text.
  const close = bracketAwareIndex(token, "}", 0);

  segments.push({ start: tokenStart, length: 1, type: "operator", modifiers: ["group"] }); // `{`
  let p = tokenStart + 1;
  const inner = token.slice(1, close);
  const parts: string[] = [];
  let partStart = 0;
  for (;;) {
    const separator = bracketAwareIndex(inner, ";", partStart);
    if (separator === -1) {
      parts.push(inner.slice(partStart));
      break;
    }
    parts.push(inner.slice(partStart, separator));
    partStart = separator + 1;
  }
  parts.forEach((part, i) => {
    if (i > 0) {
      segments.push({ start: p, length: 1, type: "operator", modifiers: ["group"] }); // `;`
      p += 1;
    }
    if (part.length) {
      for (const seg of getTokenSegments(part, p, classify)) segments.push(seg);
      p += part.length;
    }
  });
  segments.push({ start: tokenStart + close, length: 1, type: "operator", modifiers: ["group"] }); // `}`

  let cursor = tokenStart + close + 1;
  let rest = token.slice(close + 1);
  if (rest.startsWith("!")) {
    segments.push({ start: cursor, length: 1, type: "operator", modifiers: ["important"] });
    cursor += 1;
    rest = rest.slice(1);
  }
  if (rest.startsWith("@")) {
    for (const cond of rest.slice(1).split("@")) cursor = pushCondition(segments, cond, cursor, classify);
  }
  return segments;
}
