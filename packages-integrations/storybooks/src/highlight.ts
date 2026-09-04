/**
 * Minimal JSX/TS tokenizer for specimen code panels.
 *
 * The snippets shown under a specimen are short and always well formed, so a
 * hand-rolled scanner beats pulling a highlighter into the Storybook bundle.
 * Colors come from the TeaCSS Standard palette, which already swaps between
 * light and dark, so the panel needs no theme-specific rules.
 */

export type TokenKind = "attr" | "comment" | "keyword" | "punctuation" | "tag" | "text" | "value";

export interface Token {
  kind: TokenKind;
  text: string;
}

export interface TokenStyle {
  color: string;
  fontStyle?: "italic";
}

/**
 * One step per meaning, chosen so the set reads as a system rather than as
 * seven arbitrary hues:
 *
 * - Every chromatic kind sits on the palette's `-900` text step, which shares
 *   a lightness band and carries real chroma. The `-950` steps look coloured
 *   in a swatch but resolve to near-achromatic ink (C 0.04), so `attr` and
 *   `value` used to land in the same visual cluster as plain text.
 * - The four chromatic kinds are spread around the hue circle — 55°, 176°,
 *   275°, 320° — so no pair depends on a difference too small to see at this
 *   size.
 * - Every value clears WCAG AA (4.5:1) against the panel surface in both
 *   themes; the quiet neutral this file used for comments did not (2.89:1).
 * - Comments share that neutral with punctuation and carry italics on top,
 *   because the distinction between a comment and a bracket should not rest
 *   on colour alone.
 */
export const TOKEN_STYLE: Record<TokenKind, TokenStyle> = {
  attr: { color: "var(--color-mint-900)" },
  comment: { color: "var(--color-gray-900)", fontStyle: "italic" },
  keyword: { color: "var(--color-plum-900)" },
  punctuation: { color: "var(--color-gray-900)" },
  tag: { color: "var(--color-iris-900)" },
  text: { color: "var(--color-gray-950)" },
  value: { color: "var(--color-brown-900)" },
};

const OPEN = /^(?:<\/|<)/u;
const CLOSE = /^(?:\/>|>)/u;
const IDENTIFIER = /^[\w.:-]+/u;
const VALUE = /^(?:"[^"]*"|\{(?:[^{}]|\{[^{}]*\})*\})/u;
const COMMENT = /^\/\/[^\n]*/u;
const STRING = /^(?:"[^"]*"|'[^']*'|`[^`]*`)/u;
const WORD = /^[A-Za-z_$][\w$]*/u;
const OTHER = /^[^<"'`\w$/]+/u;

/**
 * Keywords that never read as prose. `for`, `in`, `of`, `class`, `new`, and
 * friends are deliberately absent: JSX text children are tokenized in the same
 * pass, and coloring an English word mid-sentence looks like a bug.
 */
const KEYWORDS = new Set(["async", "await", "const", "export", "function", "import", "interface", "let", "return", "type", "typeof"]);

export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let rest = source;
  let inTag = false;
  let expectName = false;

  const take = (kind: TokenKind, text: string): void => {
    tokens.push({ kind, text });
    rest = rest.slice(text.length);
  };

  while (rest.length > 0) {
    const open = OPEN.exec(rest)?.[0];
    if (open) {
      inTag = true;
      expectName = true;
      take("punctuation", open);
      continue;
    }

    if (!inTag) {
      const comment = COMMENT.exec(rest)?.[0];
      if (comment) {
        take("comment", comment);
        continue;
      }

      const string = STRING.exec(rest)?.[0];
      if (string) {
        take("value", string);
        continue;
      }

      const word = WORD.exec(rest)?.[0];
      if (word) {
        take(KEYWORDS.has(word) ? "keyword" : "text", word);
        continue;
      }

      take("text", OTHER.exec(rest)?.[0] ?? rest.slice(0, 1));
      continue;
    }

    const close = CLOSE.exec(rest)?.[0];
    if (close) {
      inTag = false;
      take("punctuation", close);
      continue;
    }

    const identifier = IDENTIFIER.exec(rest)?.[0];
    if (identifier) {
      // A tag name and a host element name were once two kinds. The palette
      // cannot separate them at this size, so a distinction carried only by
      // colour is not worth computing.
      take(expectName ? "tag" : "attr", identifier);
      expectName = false;
      continue;
    }

    const value = VALUE.exec(rest)?.[0];
    if (value) {
      take("value", value);
      continue;
    }

    take("text", rest.slice(0, 1));
  }

  return tokens;
}
