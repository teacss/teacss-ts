import { parseClassToken } from "@teacss/core";

/**
 * Token-level syntax highlighting (Master-CSS-style), preset-aware.
 *
 * Decomposes a single TeaCSS class token into its grammatical parts so an editor
 * can color each part distinctly. The structural split follows the documented
 * token shape `(property:value | keyword)[!](@cond)*` (reusing the core parser
 * `parseClassToken`), and an optional preset-driven {@link SegmentClassifier}
 * refines the categories the way UnoCSS resolves meaning from the generator:
 * which values are colors, which conditions are breakpoints, etc.
 *
 * See `docs/proposals/v07-language-server.md` and
 * `docs/knowledge/language-architecture.md` (Token Shape).
 */

/**
 * Highlight categories. Names align with Master CSS's standard semantic-token
 * types so themes can color them, while the extension also ships a scoped
 * palette. Order is the legend's type-index source of truth — append only.
 */
export const tokenSegmentTypes = [
  /** Property side of `property:value` (e.g. `bg`, `text`, `p`). */
  "property",
  /** A bare keyword utility (e.g. `flex`, `truncate`). */
  "class",
  /** A named/keyword value (e.g. `center`, `bold`) or a pseudo-class condition. */
  "keyword",
  /** A numeric value (e.g. `4`, `-2`, `1.5`). */
  "number",
  /** A value that resolves to a color (theme palette or literal). */
  "enumMember",
  /** An arbitrary/string value (e.g. `[10px]`, `["…"]`). */
  "string",
  /** The `:` separator and the trailing `!` important flag. */
  "operator",
  /** A selector/combinator or pseudo-element condition (e.g. `@>li`, `@::before`). */
  "type",
] as const;

export type TokenSegmentType = (typeof tokenSegmentTypes)[number];

/** Role modifiers applied on top of a type. Index order is the legend order. */
export const tokenSegmentModifiers = ["important", "pseudoClass", "pseudoElement", "query", "selector"] as const;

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
const selectorLeadRE = /^[!]?[>+~_[&.#*: ]/;

/** Classify the value side of a declaration into a highlight category. */
function classifyValue(value: string, classify?: SegmentClassifier): TokenSegmentType {
  if (classify?.isColorValue?.(value)) return "enumMember";
  if (value.startsWith("[")) return "string";
  if (numericValueRE.test(value)) return "number";
  return "keyword";
}

/** Classify a single `@cond` segment (without its leading `@`). */
function classifyCondition(condition: string, classify?: SegmentClassifier): { type: TokenSegmentType; modifier: TokenSegmentModifier } {
  const body = condition.startsWith("!") ? condition.slice(1) : condition;
  if (body.startsWith("::")) return { type: "type", modifier: "pseudoElement" };
  if (selectorLeadRE.test(condition)) return { type: "type", modifier: "selector" };
  if (classify?.isBreakpoint?.(body)) return { type: "keyword", modifier: "query" };
  return { type: "keyword", modifier: "pseudoClass" };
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

  const parsed = parseClassToken(token);
  const segments: TokenSegment[] = [];

  if (parsed.keyword) {
    // Bare keyword utility (no depth-0 `:`).
    if (parsed.body.length) {
      segments.push({ start: tokenStart, length: parsed.body.length, type: "class", modifiers: [] });
    }
  } else {
    const property = parsed.property ?? "";
    const value = parsed.value ?? "";
    if (property.length) {
      segments.push({ start: tokenStart, length: property.length, type: "property", modifiers: [] });
    }
    segments.push({ start: tokenStart + property.length, length: 1, type: "operator", modifiers: [] });
    if (value.length) {
      segments.push({ start: tokenStart + property.length + 1, length: value.length, type: classifyValue(value, classify), modifiers: [] });
    }
  }

  // `!` important flag, immediately after the declaration body.
  let cursor = tokenStart + parsed.body.length;
  if (parsed.important) {
    segments.push({ start: cursor, length: 1, type: "operator", modifiers: ["important"] });
    cursor += 1;
  }

  // Each `@cond` segment, highlighted whole (including the leading `@`).
  for (const condition of parsed.conditions) {
    const { type, modifier } = classifyCondition(condition, classify);
    segments.push({ start: cursor, length: condition.length + 1, type, modifiers: [modifier] });
    cursor += condition.length + 1;
  }

  return segments;
}
