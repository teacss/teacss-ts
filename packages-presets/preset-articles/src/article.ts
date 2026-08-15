import type { ControlSymbolsValue, CSSObject, CSSValueInput, Rule, VariantHandler, VariantHandlerContext } from "@teacss/core";
import { symbols } from "@teacss/core";

interface ArticleStyle {
  readonly order: number;
  readonly target: string;
  readonly declarations: CSSObject;
}

const articleStyles: readonly ArticleStyle[] = [
  {
    order: 10,
    target: ":is(h1, h2, h3, h4, h5, h6)",
    declarations: {
      "margin-block": "1.5em 0.5em",
      "font-weight": "700",
      "line-height": "1.25",
    },
  },
  { order: 11, target: "h1", declarations: { "font-size": "2em" } },
  { order: 12, target: "h2", declarations: { "font-size": "1.5em" } },
  { order: 13, target: "h3", declarations: { "font-size": "1.25em" } },
  { order: 14, target: "h4", declarations: { "font-size": "1.125em" } },
  { order: 15, target: "h5", declarations: { "font-size": "1em" } },
  { order: 16, target: "h6", declarations: { "font-size": "0.875em" } },
  {
    order: 20,
    target: "p",
    declarations: {
      "margin-block": "1em",
      "line-height": "1.75",
    },
  },
  {
    order: 21,
    target: "a",
    declarations: {
      color: "currentColor",
      "text-decoration-line": "underline",
    },
  },
  {
    order: 22,
    target: "blockquote",
    declarations: {
      "margin-block": "1.5em",
      "margin-inline": "0",
      "padding-inline-start": "1em",
      "border-inline-start": "0.25em solid color-mix(in oklab, currentColor 25%, transparent)",
      "line-height": "1.75",
    },
  },
  {
    order: 23,
    target: "hr",
    declarations: {
      "margin-block": "2em",
      "border-width": "0",
      "border-block-start": "0.0625em solid color-mix(in oklab, currentColor 25%, transparent)",
    },
  },
  {
    order: 30,
    target: ":is(ol, ul)",
    declarations: {
      "margin-block": "1em",
      "padding-inline-start": "2em",
      "list-style-position": "outside",
      "line-height": "1.75",
    },
  },
  { order: 31, target: "ol", declarations: { "list-style-type": "decimal" } },
  { order: 32, target: "ul", declarations: { "list-style-type": "disc" } },
  { order: 33, target: "li", declarations: { "margin-block": "0.25em" } },
  {
    order: 34,
    target: "dl",
    declarations: {
      "margin-block": "1em",
      "line-height": "1.75",
    },
  },
  {
    order: 35,
    target: "dt",
    declarations: {
      "margin-block-start": "1em",
      "font-weight": "700",
    },
  },
  { order: 36, target: "dd", declarations: { "margin-inline-start": "2em" } },
  {
    order: 40,
    target: ":is(code, pre)",
    declarations: { "font-family": "ui-monospace, monospace" },
  },
  {
    order: 41,
    target: "code:not(:where(pre code))",
    declarations: { "font-size": "0.875em" },
  },
  {
    order: 42,
    target: "pre",
    declarations: {
      "margin-block": "1.5em",
      "padding-block": "1em",
      "padding-inline": "1em",
      "overflow-x": "auto",
      "font-size": "0.875em",
      "line-height": "1.6",
      "background-color": "color-mix(in oklab, currentColor 8%, transparent)",
    },
  },
  {
    order: 43,
    target: "figure",
    declarations: {
      "margin-block": "1.5em",
      "margin-inline": "0",
    },
  },
  {
    order: 44,
    target: "figcaption",
    declarations: {
      "margin-block-start": "0.5em",
      "font-size": "0.875em",
      "line-height": "1.5",
      color: "color-mix(in oklab, currentColor 70%, transparent)",
    },
  },
  {
    order: 45,
    target: ":is(img, video)",
    declarations: {
      "max-inline-size": "100%",
      "block-size": "auto",
    },
  },
  {
    order: 50,
    target: "table",
    declarations: {
      "margin-block": "1.5em",
      "border-collapse": "collapse",
      "line-height": "1.5",
    },
  },
  {
    order: 51,
    target: "caption",
    declarations: {
      "margin-block-end": "0.5em",
      "font-size": "0.875em",
      "line-height": "1.5",
      color: "color-mix(in oklab, currentColor 70%, transparent)",
      "text-align": "start",
    },
  },
  {
    order: 52,
    target: ":is(th, td)",
    declarations: {
      "padding-block": "0.5em",
      "padding-inline": "0.75em",
      "border-block-end": "0.0625em solid color-mix(in oklab, currentColor 25%, transparent)",
      "text-align": "start",
      "vertical-align": "top",
    },
  },
  { order: 53, target: "th", declarations: { "font-weight": "700" } },
];

/**
 * Typography every Chinese variant wants, whichever direction it runs.
 *
 * The `:where(…)` scope carries no specificity, so an ordinary utility on the
 * same element still wins; these only move the baseline. Orders sit above the
 * shared table so a variant's declaration lands after the block it refines.
 */
const chineseStyles: readonly ArticleStyle[] = [
  {
    order: 60,
    target: ":is(p, li, dd, dt, blockquote, figcaption, caption, th, td)",
    declarations: {
      // CSS Text 4. `text-autospace` inserts the quarter-em gap between Han and
      // Latin or digits that Chinese typesetting expects, and
      // `text-spacing-trim` squeezes the fullwidth padding out of adjacent
      // punctuation (标点挤压). Both degrade to today's spacing where unsupported.
      "text-autospace": "normal",
      "text-spacing-trim": "space-first",
      // Han lines carry more ink per line, so they need more leading than Latin.
      "line-height": "1.8",
      // Forbid a line starting with closing punctuation or ending with an
      // opening one (避头尾).
      "line-break": "strict",
      // Han text has no spaces to break at, so leave Latin words whole and let
      // the CJK breaker do the work.
      "word-break": "normal",
      "overflow-wrap": "break-word",
    },
  },
  {
    order: 61,
    target: "p",
    // Chinese prose indents the first line rather than spacing paragraphs apart.
    declarations: { "text-indent": "2em" },
  },
  {
    order: 62,
    target: ":is(h1, h2, h3, h4, h5, h6)",
    declarations: {
      "text-autospace": "normal",
      "text-spacing-trim": "space-first",
      "line-break": "strict",
      // Han headings are dense; 1.25 crowds them.
      "line-height": "1.4",
      // A heading is never indented, even where the paragraph rule would.
      "text-indent": "0",
    },
  },
  {
    order: 63,
    target: "a",
    // An underline at the Latin baseline cuts through Han glyphs.
    declarations: { "text-underline-offset": "0.15em" },
  },
  {
    order: 64,
    target: "ruby",
    // Pinyin and bopomofo annotations sit over the base text.
    declarations: { "ruby-position": "over" },
  },
];

const horizontalChineseStyles: readonly ArticleStyle[] = [
  ...chineseStyles,
  {
    order: 70,
    target: ":is(p, li, dd, blockquote)",
    declarations: {
      // Han glyphs are uniform width, so justification lands evenly without the
      // rivers it opens in Latin text.
      "text-align": "justify",
      "text-justify": "inter-character",
    },
  },
];

const verticalChineseStyles: readonly ArticleStyle[] = [
  ...chineseStyles,
  {
    order: 70,
    target: ":is(p, li, dd, dt, blockquote, h1, h2, h3, h4, h5, h6)",
    declarations: {
      // Runs of two digits sit upright inside the vertical line (縦中横)
      // instead of rotating with the surrounding Latin.
      "text-combine-upright": "digits 2",
    },
  },
  {
    order: 71,
    target: "pre",
    // Code stays horizontal: rotating it would break every alignment it has.
    declarations: {
      "writing-mode": "horizontal-tb",
      "text-combine-upright": "none",
      "text-autospace": "no-autospace",
      "text-indent": "0",
    },
  },
];

const exclusionGuard = ":not(:where([data-teacss-article-exclude],[data-teacss-article-exclude] *))";

function isAsciiHexDigit(character: string | undefined): boolean {
  return character != null && /[\da-f]/i.test(character);
}

function isCssNameCharacter(character: string | undefined): boolean {
  return character != null && (character === "-" || character === "_" || /[a-z\d]/i.test(character) || character.charCodeAt(0) >= 0x80);
}

function consumeCssEscape(value: string, start: number): { decoded: string; end: number } | undefined {
  let cursor = start + 1;
  if (cursor >= value.length || value[cursor] === "\n" || value[cursor] === "\r" || value[cursor] === "\f") return;
  if (!isAsciiHexDigit(value[cursor])) return { decoded: value[cursor], end: cursor + 1 };

  const hexStart = cursor;
  while (cursor < value.length && cursor - hexStart < 6 && isAsciiHexDigit(value[cursor])) cursor++;
  const codePoint = Number.parseInt(value.slice(hexStart, cursor), 16);
  const decoded = codePoint === 0 || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff) ? "�" : String.fromCodePoint(codePoint);
  if (value[cursor] === "\r" && value[cursor + 1] === "\n") cursor += 2;
  else if (value[cursor] === " " || value[cursor] === "\t" || value[cursor] === "\n" || value[cursor] === "\r" || value[cursor] === "\f") cursor++;
  return { decoded, end: cursor };
}

function consumeCssName(value: string, start: number): { decoded: string; end: number } {
  let cursor = start;
  let decoded = "";

  while (cursor < value.length) {
    if (isCssNameCharacter(value[cursor])) {
      decoded += value[cursor];
      cursor++;
      continue;
    }
    if (value[cursor] !== "\\") break;
    const escape = consumeCssEscape(value, cursor);
    if (escape == null) break;
    decoded += escape.decoded;
    cursor = escape.end;
  }

  return { decoded, end: cursor };
}

function hasPseudoElement(selector: string): boolean {
  let quote: '"' | "'" | undefined;

  for (let index = 0; index < selector.length; index++) {
    const character = selector[index];
    if (quote != null) {
      if (character === "\\") index = (consumeCssEscape(selector, index)?.end ?? index + 2) - 1;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }
    if (character === "\\") {
      index = (consumeCssEscape(selector, index)?.end ?? index + 2) - 1;
      continue;
    }
    if (character === "/" && selector[index + 1] === "*") {
      const end = selector.indexOf("*/", index + 2);
      if (end === -1) return false;
      index = end + 1;
      continue;
    }
    if (character !== ":") continue;
    if (selector[index + 1] === ":") return true;
    let nameStart = index + 1;
    while (selector[nameStart] === "/" && selector[nameStart + 1] === "*") {
      const end = selector.indexOf("*/", nameStart + 2);
      if (end === -1) return false;
      nameStart = end + 2;
    }
    const name = consumeCssName(selector, nameStart);
    if (["before", "after", "first-line", "first-letter"].includes(name.decoded.toLowerCase())) return true;
    index = name.end - 1;
  }

  return false;
}

function scopeArticleTarget(anchor: string, target: string): string {
  return `:where(${anchor} ${target})${exclusionGuard}`;
}

function articleTargetVariant(target: string): VariantHandler {
  return {
    order: Number.NEGATIVE_INFINITY,
    handle(input, next): VariantHandlerContext {
      const resolved = next(input);
      if (resolved.pseudo || hasPseudoElement(`${resolved.prefix}${resolved.selector}`)) return { ...resolved, entries: [] };

      return {
        ...resolved,
        prefix: "",
        selector: scopeArticleTarget(`${resolved.prefix}${resolved.selector}`, target),
        pseudo: "",
      };
    },
  };
}

function articleStyleBlock(style: ArticleStyle): CSSValueInput {
  const block: CSSObject & Partial<ControlSymbolsValue> = {
    ...style.declarations,
    [symbols.variants]: (handlers) => [articleTargetVariant(style.target), ...handlers],
    [symbols.sort]: style.order,
  };
  return block;
}

interface ArticleVariant {
  /** Descendant styles, in emission order. */
  readonly styles: readonly ArticleStyle[];
  /**
   * Declarations for the article scope itself. Only a variant that changes an
   * inherited property needs these — `writing-mode` cannot be set per
   * descendant, since every descendant has to inherit one flow direction.
   */
  readonly scope?: CSSObject;
}

const articleVariants: Readonly<Record<string, ArticleVariant>> = {
  base: { styles: articleStyles },
  // Named for the direction, not the script: `writing-mode` starts horizontal,
  // so only the variant that departs from it carries a suffix. Simplified and
  // traditional glyph selection is orthogonal to direction and stays
  // composable through `lang` and the standard preset's
  // `font-variant-east-asian:` utility.
  zh: { styles: [...articleStyles, ...horizontalChineseStyles] },
  "zh-vertical": {
    styles: [...articleStyles, ...verticalChineseStyles],
    // Classical Chinese runs in columns, right to left. The shared table is
    // written in logical properties throughout, so its block and inline axes
    // turn with the flow rather than needing a second table.
    //
    // The inline axis is the one text runs along, which is vertical here, so
    // bounding `inline-size` is what lets lines wrap into a new column — a
    // `block-size` would cap the width the columns accumulate into and let the
    // text run off the page instead. Columns then extend along the block axis,
    // which is horizontal, so that is where the overflow goes. Both are
    // defaults an ordinary utility overrides, since utilities sort after this
    // preset's shortcut layer.
    scope: { "writing-mode": "vertical-rl", "inline-size": "32em", "overflow-x": "auto" },
  },
};

const articleVariantNames = Object.keys(articleVariants);

export const articleRule: Rule<object> = [
  new RegExp(`^article:(${articleVariantNames.join("|")})$`),
  ([, name]) => {
    const variant = articleVariants[name];
    if (!variant) return;
    const blocks: CSSValueInput[] = variant.styles.map(articleStyleBlock);
    if (variant.scope) blocks.unshift({ ...variant.scope, [symbols.sort]: Number.NEGATIVE_INFINITY } as CSSObject & Partial<ControlSymbolsValue>);
    return blocks;
  },
  { autocomplete: `article:(${articleVariantNames.join("|")})`, noMerge: true },
];
