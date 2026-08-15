import { SKIP_END_COMMENT, SKIP_START_COMMENT } from "@teacss/core";

const SKIP_COMMENT_MATCHER = new RegExp(`(//\\s*?${SKIP_START_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_START_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_START_COMMENT}\\s*?-->)[\\s\\S]*?(//\\s*?${SKIP_END_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_END_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_END_COMMENT}\\s*?-->)`, "g");

function isLineTerminator(ch: string | undefined): boolean {
  return ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029";
}

function readQuoted(code: string, start: number, quote: string) {
  for (let i = start + 1; i < code.length; i++) {
    const ch = code[i];
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === quote) return i + 1;
    // Only a template literal spans lines. An unterminated `'` or `"` is prose,
    // not a string — the apostrophe in "Don't" — and running it to end of file
    // dropped every comment after it from the mask, so the editor painted and
    // hovered utilities that are only shown as examples.
    if (quote !== "`" && isLineTerminator(ch)) return i;
  }
  return code.length;
}

// `//` is a line comment only in these hosts; in markdown prose, plain CSS,
// or HTML, a bare `https://…` or `url(//cdn…)` is ordinary text and masking
// to end-of-line would hide real utilities behind it.
const LINE_COMMENT_HOST_RE = /\.(?:[cm]?[jt]sx?|vue|svelte|astro|marko|php|phtml|scss|sass|less|styl(?:us)?)(?:$|\?)/i;
const HTML_COMMENT_HOST_RE = /\.(?:html?|vue|svelte|astro|marko|mdx?|php|phtml)(?:$|\?)/i;

/**
 * Comments are host-language syntax, not TeaCSS syntax. Mask them before
 * mapping confirmed utilities back to source ranges so editor coloring never
 * paints JSX comment braces or utilities shown only as prose examples. When a
 * document id is given, only that host's comment syntaxes apply.
 */
export function getIdeCommentRanges(code: string, id?: string): [number, number][] {
  const ranges: [number, number][] = [];
  const lineComments = id === undefined || LINE_COMMENT_HOST_RE.test(id);
  const htmlComments = id === undefined || HTML_COMMENT_HOST_RE.test(id);

  for (let i = 0; i < code.length; ) {
    const ch = code[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      i = readQuoted(code, i, ch);
      continue;
    }

    if (code.startsWith("{/*", i)) {
      const end = code.indexOf("*/}", i + 3);
      ranges.push([i, end < 0 ? code.length : end + 3]);
      i = ranges[ranges.length - 1][1];
      continue;
    }

    if (htmlComments && code.startsWith("<!--", i)) {
      const end = code.indexOf("-->", i + 4);
      ranges.push([i, end < 0 ? code.length : end + 3]);
      i = ranges[ranges.length - 1][1];
      continue;
    }

    if (code.startsWith("/*", i)) {
      const end = code.indexOf("*/", i + 2);
      ranges.push([i, end < 0 ? code.length : end + 2]);
      i = ranges[ranges.length - 1][1];
      continue;
    }

    if (lineComments && code.startsWith("//", i)) {
      const lineEnd = code.slice(i + 2).search(/[\n\r]/);
      const end = lineEnd < 0 ? code.length : i + 2 + lineEnd;
      ranges.push([i, end]);
      i = ranges[ranges.length - 1][1];
      continue;
    }

    i++;
  }

  return ranges;
}

/**
 * Default match includes in getMatchedPositions for IDE
 */
export const defaultIdeMatchInclude: RegExp[] = [
  // String literals
  /"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`/g,
  // HTML tags
  /<[^/?<>0-9$_!"'](?:"[^"]*"|'[^']*'|[^>])+>/g,
  // CSS directives
  /(@apply|--at-apply)[^;]*;/g,
];

/**
 * Default match includes in getMatchedPositions for IDE
 */
export const defaultIdeMatchExclude: RegExp[] = [SKIP_COMMENT_MATCHER];
