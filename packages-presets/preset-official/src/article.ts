import type { ControlSymbolsValue, CSSObject, CSSValueInput, Rule, VariantHandler, VariantHandlerContext } from "@teacss/core";
import { symbols } from "@teacss/core";
import type { Theme } from "@teacss/preset-standard";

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
      "line-height": "1.4",
      "text-wrap": "balance",
    },
  },
  { order: 11, target: "h1", declarations: { "font-size": "1.75em", "line-height": "1.25", "letter-spacing": "-0.01em" } },
  { order: 12, target: "h2", declarations: { "font-size": "1.5em", "line-height": "1.25", "letter-spacing": "-0.01em" } },
  { order: 13, target: "h3", declarations: { "font-size": "1.25em" } },
  { order: 14, target: "h4", declarations: { "font-size": "1.125em" } },
  { order: 15, target: "h5", declarations: { "font-size": "1em" } },
  { order: 16, target: "h6", declarations: { "font-size": "1em" } },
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
      "text-decoration-line": "underline",
      "text-underline-offset": "0.15em",
      "text-decoration-thickness": "from-font",
    },
  },
  {
    order: 22,
    target: "blockquote",
    declarations: {
      "margin-block": "1.5em",
      "margin-inline": "0",
      "padding-inline-start": "1em",
      "border-inline-start-width": "0.25em",
      "border-inline-start-style": "solid",
      "line-height": "1.75",
    },
  },
  {
    order: 23,
    target: "hr",
    declarations: {
      "margin-block": "2em",
      "border-width": "0",
      "border-block-start-width": "0.0625em",
      "border-block-start-style": "solid",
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
    declarations: {
      "font-family": "var(--font-family-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)",
    },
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
    },
  },
  {
    order: 45,
    target: ":is(img, video, svg, canvas)",
    declarations: {
      "max-inline-size": "100%",
      "block-size": "auto",
    },
  },
  {
    order: 46,
    target: "iframe",
    declarations: {
      "max-inline-size": "100%",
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
      "text-align": "start",
    },
  },
  {
    order: 52,
    target: ":is(th, td)",
    declarations: {
      "padding-block": "0.5em",
      "padding-inline": "0.75em",
      "border-block-end-width": "0.0625em",
      "border-block-end-style": "solid",
      "text-align": "start",
      "vertical-align": "top",
    },
  },
  { order: 53, target: "th", declarations: { "font-weight": "700" } },
  { order: 100, target: "> :first-child", declarations: { "margin-block-start": "0" } },
  { order: 101, target: "> :last-child", declarations: { "margin-block-end": "0" } },
];

/**
 * Typography Chinese wants, whichever direction it runs.
 *
 * Direction is not a variant here: `writing-mode` is an ordinary property, so
 * `article-hans writing-mode:vertical-rl` composes the two axes rather than
 * multiplying the vocabulary. That works because every entry below reads the same
 * in both flows: `text-justify` lands along whichever axis text runs on, and
 * pinning `pre` to `horizontal-tb` restates the initial value until the article
 * turns — the one entry that does something different once turned, and the
 * reason that rule carries a physical margin.
 *
 * Upright two-digit runs (縦中横) are deliberately absent. The property for it,
 * `text-combine-upright: digits <n>`, has shipped in no engine — only the `all`
 * value has — and `all` needs an inline wrapper per number, which no scope-level
 * rule can supply. Wrap those spans in `text-combine-upright:all` where a turned
 * article needs them.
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
      // Keep normal Han boundaries, but let long Latin tokens shrink narrow
      // min-content columns when necessary.
      "word-break": "normal",
      "overflow-wrap": "anywhere",
    },
  },
  {
    order: 62,
    target: ":is(h1, h2, h3, h4, h5, h6)",
    declarations: {
      "text-autospace": "normal",
      "text-spacing-trim": "space-first",
      "line-break": "strict",
      "letter-spacing": "normal",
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
  {
    order: 70,
    target: ":is(p, li, dd, blockquote)",
    declarations: {
      // Han glyphs are uniform width, so justification lands evenly along the
      // inline axis — horizontal or vertical — without the rivers it opens in
      // Latin text.
      "text-align": "justify",
      "text-justify": "inter-character",
    },
  },
  {
    order: 71,
    target: "pre",
    // Code stays horizontal however the article runs: rotating it would break
    // every alignment it has.
    declarations: {
      "writing-mode": "horizontal-tb",
      "text-autospace": "no-autospace",
      // Pinning the flow makes this an orthogonal box, and margins resolve in
      // the box's own writing mode — so the shared table's `margin-block` lands
      // on the column's cross axis once the article turns and stops separating
      // the code from the text around it. A physical margin is the one form
      // that clears both flows.
      margin: "1.5em",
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

      if (!target) return resolved;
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
   * inherited property needs these — a face and a glyph set cannot be set per
   * descendant, since every descendant has to inherit one of each.
   */
  readonly scope?: CSSObject;
}

/**
 * Han glyphs are uniform width, so the comfortable measure is countable:
 * roughly 36 characters a line. `max-inline-size` measures along the axis text
 * runs on, so the same cap bounds line length horizontally and column height
 * once the article turns. A cap rather than a size, and an ordinary utility
 * overrides it.
 */
const readingMeasure: CSSObject = {
  "max-inline-size": "36em",
};

/**
 * What separates a simplified from a traditional setting, on the scope because
 * both properties inherit.
 *
 * `font-variant-east-asian` is the mechanism CSS provides for the choice, but
 * it only bites where one font carries both glyph sets; in practice the two
 * scripts ship as separate faces, so the stack is what actually decides. This
 * is the one place the preset names a font, and it is the reason the two
 * variants exist rather than one — an ordinary `font-family:` utility overrides
 * it, since utilities sort after this preset's shortcut layer.
 */
const simplifiedScope: CSSObject = {
  "font-family": '"PingFang SC", "Hiragino Sans GB", "Source Han Sans SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif',
  "font-variant-east-asian": "simplified",
};

const traditionalScope: CSSObject = {
  "font-family": '"PingFang TC", "Hiragino Sans CNS", "Source Han Sans TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif',
  "font-variant-east-asian": "traditional",
};

const chineseArticleStyles: readonly ArticleStyle[] = [...articleStyles, ...chineseStyles];

/**
 * Script is the only axis the variants name. Direction is an ordinary property,
 * so `article-hans writing-mode:vertical-rl` turns the flow by composition
 * instead of doubling the vocabulary — and the shared table is logical
 * throughout, so its axes turn with it.
 */
const articleVariants: Readonly<Record<string, ArticleVariant>> = {
  base: { styles: articleStyles },
  hans: { styles: chineseArticleStyles, scope: { ...simplifiedScope, ...readingMeasure } },
  hant: { styles: chineseArticleStyles, scope: { ...traditionalScope, ...readingMeasure } },
};

const articleVariantNames = Object.keys(articleVariants);

export const articleRule: Rule<Theme> = [
  new RegExp(`^article-content:(${articleVariantNames.join("|")})$`),
  ([, name]) => {
    const variant = articleVariants[name];
    if (!variant) return;
    const blocks: CSSValueInput[] = variant.styles.map(articleStyleBlock);
    blocks.unshift(
      articleStyleBlock({
        order: Number.NEGATIVE_INFINITY,
        target: "",
        declarations: {
          "overflow-wrap": "anywhere",
          "inline-size": "100%",
          "max-inline-size": "34em",
          "margin-inline": "auto",
          "font-size": "var(--font-size-3x)",
          "line-height": "var(--line-height-4x)",
        },
      }),
    );
    if (variant.scope) blocks.push(articleStyleBlock({ order: 1, target: "", declarations: variant.scope }));
    return blocks;
  },
  // teacss-rs ranks rules within their preset, and this is Official's only rule.
  { internal: true, noMerge: true, __order: 0 },
];
