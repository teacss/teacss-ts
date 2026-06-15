import { parseClassToken } from "@teacss/core";

/**
 * Token-level syntax highlighting (Master-CSS-style).
 *
 * Decomposes a single TeaCSS class token into its grammatical parts so an editor
 * can color each part distinctly, instead of treating the class as one opaque
 * identifier. The decomposition follows the documented token shape
 * `(property:value | keyword)[!](@cond)*` and reuses the core parser
 * (`parseClassToken`) so highlighting can never disagree with generation about
 * where a token's parts begin and end.
 *
 * See `docs/proposals/v07-language-server.md` and
 * `docs/knowledge/language-architecture.md` (Token Shape).
 */

/**
 * Highlight categories. The order is the source of truth for the semantic-token
 * legend's type indices — keep it stable and append-only.
 */
export const tokenSegmentTypes = [
  /** Property side of `property:value` (e.g. `bg`, `text`, `p`). */
  "property",
  /** The `:` separator and the trailing `!` important flag. */
  "operator",
  /** A bare keyword token (e.g. `flex`, `truncate`, `items-center`). */
  "keyword",
  /** A numeric value (e.g. `4`, `-2`, `1.5`). */
  "number",
  /** A non-numeric or arbitrary value (e.g. `red-06`, `center`, `[10px]`). */
  "string",
  /** An `@cond` segment, including its leading `@` (e.g. `@hover`, `@md`, `@[&>li]`). */
  "decorator",
] as const;

export type TokenSegmentType = (typeof tokenSegmentTypes)[number];

/** Modifiers applied on top of a segment type. Index order is the legend order. */
export const tokenSegmentModifiers = ["important"] as const;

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

const numericValueRE = /^-?(?:\d+\.?\d*|\.\d+)$/;

/** Classify the value side of a declaration into a highlight category. */
function classifyValue(value: string): TokenSegmentType {
  return numericValueRE.test(value) ? "number" : "string";
}

/**
 * Decompose a single class token into typed, absolute-offset segments.
 *
 * `tokenStart` is the token's start offset in the document; every returned
 * segment offset is absolute. The parts always concatenate back to the original
 * token, so segments are contiguous and non-overlapping.
 */
export function getTokenSegments(token: string, tokenStart: number): TokenSegment[] {
  if (!token) return [];

  const parsed = parseClassToken(token);
  const segments: TokenSegment[] = [];

  if (parsed.keyword) {
    // Bare keyword declaration (no depth-0 `:`).
    if (parsed.body.length) {
      segments.push({ start: tokenStart, length: parsed.body.length, type: "keyword", modifiers: [] });
    }
  } else {
    const property = parsed.property ?? "";
    const value = parsed.value ?? "";
    // property
    if (property.length) {
      segments.push({ start: tokenStart, length: property.length, type: "property", modifiers: [] });
    }
    // `:` separator
    segments.push({ start: tokenStart + property.length, length: 1, type: "operator", modifiers: [] });
    // value
    if (value.length) {
      segments.push({ start: tokenStart + property.length + 1, length: value.length, type: classifyValue(value), modifiers: [] });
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
    segments.push({ start: cursor, length: condition.length + 1, type: "decorator", modifiers: [] });
    cursor += condition.length + 1;
  }

  return segments;
}
