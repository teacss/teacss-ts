import { SKIP_END_COMMENT, SKIP_START_COMMENT } from "@teacss/core";

const SKIP_COMMENT_MATCHER = new RegExp(`(//\\s*?${SKIP_START_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_START_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_START_COMMENT}\\s*?-->)[\\s\\S]*?(//\\s*?${SKIP_END_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_END_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_END_COMMENT}\\s*?-->)`, "g");

function readQuoted(code: string, start: number, quote: string) {
  for (let i = start + 1; i < code.length; i++) {
    const ch = code[i];
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === quote) return i + 1;
  }
  return code.length;
}

/**
 * Comments are host-language syntax, not TeaCSS syntax. Mask them before
 * mapping confirmed utilities back to source ranges so editor coloring never
 * paints JSX comment braces or utilities shown only as prose examples.
 */
export function getIdeCommentRanges(code: string): [number, number][] {
  const ranges: [number, number][] = [];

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

    if (code.startsWith("<!--", i)) {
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

    if (code.startsWith("//", i)) {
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
