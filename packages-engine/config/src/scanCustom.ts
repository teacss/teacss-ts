export interface ScannedCustomDeclaration {
  property: string;
  value: string;
  /** Property-name offsets in the original source (`end` is exclusive). */
  start: number;
  end: number;
  /** Offset of the declaration's `:` separator. */
  colon: number;
  /** Trimmed value offsets in the original source (`valueEnd` is exclusive). */
  valueStart: number;
  valueEnd: number;
}

export interface ScannedCustomBlock {
  mode?: string;
  declarations: ScannedCustomDeclaration[];
  /** Offset of the at-rule's `@` (for block-level diagnostics). */
  start: number;
  /** Offsets of the block's opening and closing braces. */
  open: number;
  close: number;
}

export interface ScannedTopLevelAtRule {
  /** Included only by the nested diagnostic scan. */
  depth?: number;
  /** At-rule name without the leading `@`. */
  name: string;
  /** Trimmed text between the name and its terminator/opening brace. */
  prelude: string;
  /** Full at-rule offsets in the original source (`end` is exclusive). */
  start: number;
  end: number;
  /** `}` is the block's closing brace, left outside the rule. */
  terminator: ";" | "block" | "eof" | "}";
}

const CUSTOM = "@custom";
const AT_RULE_NAME_CHAR_RE = /[\w-]/;
const URL_NAME_BEFORE_RE = /[\w.#-]/;
const CSS_SPACE_RE = /\s/;

function skipComment(css: string, start: number, end: number): number {
  const close = css.indexOf("*/", start + 2);
  return close < 0 || close >= end ? end : close + 2;
}

function skipString(css: string, start: number, end: number): number {
  const quote = css[start];
  for (let i = start + 1; i < end; i++) {
    if (css[i] === "\\") i++;
    else if (css[i] === quote) return i + 1;
  }
  return end;
}

/** @internal Past the `)` of an unquoted `url(` at `start`; `start` when none starts there or it never closes. */
export function skipUnquotedUrl(css: string, start: number): number {
  if (css.slice(start, start + 4).toLowerCase() !== "url(" || URL_NAME_BEFORE_RE.test(css[start - 1] ?? "")) return start;
  let i = start + 4;
  while (CSS_SPACE_RE.test(css[i] ?? "")) i++;
  if (css[i] === '"' || css[i] === "'") return start;
  for (; i < css.length; i++) {
    if (css[i] === "\\") i++;
    else if (css[i] === ")") return i + 1;
  }
  return start;
}

function cleanPrelude(css: string, start: number, end: number): string {
  let out = "";
  for (let i = start; i < end; i++) {
    if (css[i] === "/" && css[i + 1] === "*") {
      i = skipComment(css, i, end) - 1;
      out += " ";
    } else if (css[i] === '"' || css[i] === "'") {
      const stringEnd = skipString(css, i, end);
      out += css.slice(i, stringEnd);
      i = stringEnd - 1;
    } else if (skipUnquotedUrl(css, i) > i) {
      const urlEnd = Math.min(skipUnquotedUrl(css, i), end);
      out += css.slice(i, urlEnd);
      i = urlEnd - 1;
    } else {
      out += css[i];
    }
  }
  return out.trim();
}

/** Return string values from exact, top-level at-rules such as `@presets "…"`. */
export function scanQuotedDirectives(css: string, directive: string): string[] {
  const values: string[] = [];
  const expectedName = directive.startsWith("@") ? directive.slice(1) : directive;
  for (const rule of scanTopLevelAtRules(css)) {
    if (rule.name !== expectedName || rule.terminator !== ";") continue;

    const quote = rule.prelude[0];
    if (quote !== '"' && quote !== "'") continue;
    const end = skipString(rule.prelude, 0, rule.prelude.length);
    if (end !== rule.prelude.length || end <= 1 || rule.prelude[end - 1] !== quote) continue;
    values.push(rule.prelude.slice(1, end - 1));
  }
  return values;
}

/** Whether an exact at-rule name occurs at the top level outside strings/comments. */
export function hasTopLevelDirective(css: string, directive: string): boolean {
  const expectedName = directive.startsWith("@") ? directive.slice(1) : directive;
  return scanTopLevelAtRules(css).some((rule) => rule.name === expectedName);
}

/**
 * How a stylesheet separates statements. CSS has `;`, `{` and `}`; Sass, Less
 * and Stylus also have `//` comments, and indented Sass and Stylus also end a
 * statement at a line break. Less, unlike Sass, also reads a `//` in a custom
 * property's value as a comment.
 */
export type CssDialect = "css" | "braced" | "less" | "indented";

/** The dialect a file is written in, by its extension or a `lang.<extension>` query. */
export function cssDialectOf(file: string | undefined): CssDialect {
  const extension = file?.split("?").flatMap((part) => /\.(scss|less|sass|styl|stylus)$/i.exec(part)?.[1]?.toLowerCase() ?? [])[0];
  if (!extension) return "css";
  return extension === "scss" ? "braced" : extension === "less" ? "less" : "indented";
}

const isLineBreak = (char: string | undefined) => char === "\n" || char === "\r" || char === "\f";

function lineEnd(css: string, start: number): number {
  let i = start;
  while (i < css.length && !isLineBreak(css[i])) i++;
  return i;
}

/** teacss-rs's name byte: an ASCII letter or digit, `-`, `_`, or any non-ASCII character. */
const isNameCharacter = (char: string | undefined) => char !== undefined && (/[\w-]/.test(char) || char.charCodeAt(0) >= 0x80);

/** Whether an unquoted `url(` opens with the `(` after `before`: `url` ends it, not as the tail of a longer name. */
function opensUrlBefore(css: string, open: number): boolean {
  return open >= 3 && css.slice(open - 3, open).toLowerCase() === "url" && !isNameCharacter(css[open - 4]);
}

const isAsciiWhitespace = (char: string | undefined) => char === " " || char === "\t" || char === "\n" || char === "\f" || char === "\r";

/**
 * @internal Where the one-token brace pair opened at `open` closes, as teacss-rs reads it: its content
 * is not empty and holds no ASCII whitespace, `{`, `}`, `:`, `;`, backslash, quote, parenthesis,
 * `&`, `@` or `/`. `undefined` when `open` holds no such pair.
 */
export function stylusTokenEnd(text: string, open: number, limit: number): number | undefined {
  if (text[open] !== "{") return undefined;
  for (let index = open + 1; index < limit; index++) {
    const char = text[index]!;
    if (isAsciiWhitespace(char) || "{}:;\\\"'()&@/".includes(char)) return char === "}" && index > open + 1 ? index : undefined;
  }
  return undefined;
}

/**
 * @internal Where the Stylus interpolation opened at `open` closes: a one-token brace pair, unless it is
 * detached, with whitespace or nothing before its `{` and only spaces and tabs between its `}` and
 * a line break, `;`, `}` or the end of the text, which makes it a block such as `b {c}`.
 */
export function stylusInterpolationEnd(text: string, open: number, limit: number): number | undefined {
  const close = stylusTokenEnd(text, open, limit);
  if (close === undefined) return undefined;
  const detached = open === 0 || isAsciiWhitespace(text[open - 1]);
  let next = close + 1;
  while (next < limit && (text[next] === " " || text[next] === "\t")) next++;
  const ends = next >= limit || "\n\r\f;}".includes(text[next]!);
  return detached && ends ? undefined : close;
}

/** Where an interpolation in a custom property's name opened at `index` closes: Sass `#{…}`, or in an indented dialect a Stylus pair. */
function nameInterpolationEnd(css: string, index: number, dialect: CssDialect): number | undefined {
  if (!(css[index] === "#" && css[index + 1] === "{")) return dialect === "indented" ? stylusInterpolationEnd(css, index, css.length) : undefined;
  let depth = 0;
  for (let at = index + 1; at < css.length; at++) {
    const char = css[at]!;
    if (char === "\\") at++;
    else if (char === '"' || char === "'") {
      at++;
      while (at < css.length && css[at] !== char) {
        if (isLineBreak(css[at])) return undefined;
        at += css[at] === "\\" ? 2 : 1;
      }
    } else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return at;
    else if (char === ";" || isLineBreak(char)) return undefined;
  }
  return undefined;
}

/** The apply variable teacss-rs blanks the comments of. */
const isAtApply = (name: string) => name === "--at-apply";

/**
 * @internal Where the value of the custom property declared at `start` ends, as teacss-rs reads it:
 * at the `;` or `}` that closes it, or in an indented dialect at a line break, outside brackets,
 * strings and comments; a string ends at its quote or a line break. `start` when no custom
 * property is declared there, and always in Less. Its value is kept as written, so a `//` there is
 * text, unless `blanksValue` names the property: `--at-apply` holds a list TeaCSS reads.
 */
export function customPropertyValueEnd(css: string, start: number, dialect: CssDialect, blanksValue: (name: string) => boolean = isAtApply): number {
  if (dialect === "less" || css[start] !== "-" || css[start + 1] !== "-") return start;
  let nameEnd = start + 2;
  while (nameEnd < css.length) {
    if (isNameCharacter(css[nameEnd])) nameEnd++;
    else {
      const close = nameInterpolationEnd(css, nameEnd, dialect);
      if (close === undefined) break;
      nameEnd = close + 1;
    }
  }
  if (blanksValue(css.slice(start, nameEnd))) return start;
  let colon = nameEnd;
  while (colon < css.length && /\s/.test(css[colon]!)) colon++;
  if (css[colon] !== ":") return start;
  let depth = 0;
  for (let i = colon + 1; i < css.length; i++) {
    const char = css[i];
    if (char === "\\") i++;
    else if (char === '"' || char === "'") {
      i++;
      while (i < css.length && css[i] !== char && !isLineBreak(css[i])) i += css[i] === "\\" ? 2 : 1;
    } else if (char === "/" && css[i + 1] === "*") {
      const close = css.indexOf("*/", i + 2);
      i = close === -1 ? css.length : close + 1;
    } else if (char === "(" || char === "[" || char === "{") depth++;
    else if ((char === ")" || char === "]" || char === "}") && depth > 0) depth--;
    else if (depth === 0 && (char === ";" || char === "}" || (dialect === "indented" && isLineBreak(char)))) return i;
  }
  return css.length;
}

/**
 * @internal `css` with each `//` comment blanked, offset for offset, as teacss-rs blanks it. A
 * string, which ends at its quote or a line break, a block comment, an unquoted `url()` and a
 * custom property's value hold none; `blanksValue` names the custom properties whose value does.
 * The `}` that closes a Sass `#{…}` starts no declaration, so `#{$b}--primary:hover` is a selector.
 */
export function blankLineComments(css: string, dialect: CssDialect = "braced", blanksValue: (name: string) => boolean = isAtApply): string {
  let blanked = "";
  let last = 0;
  let quote: string | undefined;
  let urlDepth = 0;
  let declarationStart = true;
  const interpolations: boolean[] = [];
  let i = 0;
  while (i < css.length) {
    const char = css[i]!;
    let closesInterpolation = false;
    if (quote) {
      if (char === "\\") i++;
      else if (char === quote || isLineBreak(char)) quote = undefined;
    } else if (char === "/" && css[i + 1] === "*") {
      const close = css.indexOf("*/", i + 2);
      i = close === -1 ? css.length : close + 2;
      continue;
    } else if (char === "/" && css[i + 1] === "/" && urlDepth === 0) {
      const end = lineEnd(css, i);
      blanked += css.slice(last, i) + " ".repeat(end - i);
      last = end;
      i = end;
      continue;
    } else if (declarationStart && urlDepth === 0 && customPropertyValueEnd(css, i, dialect, blanksValue) > i) {
      i = customPropertyValueEnd(css, i, dialect, blanksValue);
      declarationStart = false;
      continue;
    } else if (char === "\\") i++;
    else if (char === '"' || char === "'") quote = char;
    else if (char === "(" && urlDepth > 0) urlDepth++;
    else if (char === "(" && opensUrlBefore(css, i)) urlDepth = 1;
    else if (char === ")") urlDepth = Math.max(0, urlDepth - 1);
    else if (char === "#" && css[i + 1] === "{") {
      interpolations.push(true);
      i++;
    } else if (char === "{") {
      const close = dialect === "indented" ? stylusInterpolationEnd(css, i, css.length) : undefined;
      if (close === undefined) interpolations.push(false);
      else {
        closesInterpolation = true;
        i = close;
      }
    } else if (char === "}") closesInterpolation = interpolations.pop() === true;
    const lineBreak = dialect === "indented" && isLineBreak(char);
    if (!(/\s/.test(char) && !lineBreak)) declarationStart = lineBreak || ((char === "{" || char === ";" || char === "}") && !closesInterpolation);
    i++;
  }
  return last ? blanked + css.slice(last) : css;
}

/** Past the whitespace and comments at `start`. */
function skipSpaceAndComments(css: string, start: number): number {
  let i = start;
  while (i < css.length) {
    if (CSS_SPACE_RE.test(css[i]!)) i++;
    else if (css[i] === "/" && css[i + 1] === "*") i = skipComment(css, i, css.length);
    else break;
  }
  return i;
}

function findOpeningBrace(css: string, start: number): number {
  for (let i = start; i < css.length; i++) {
    if (css[i] === "/" && css[i + 1] === "*") i = skipComment(css, i, css.length) - 1;
    else if (css[i] === '"' || css[i] === "'") i = skipString(css, i, css.length) - 1;
    else if (css[i] === "{") return i;
    else if (css[i] === ";" || css[i] === "}") return -1;
  }
  return -1;
}

function findClosingBrace(css: string, open: number): number {
  let depth = 1;
  for (let i = open + 1; i < css.length; i++) {
    if (css[i] === "/" && css[i + 1] === "*") i = skipComment(css, i, css.length) - 1;
    else if (css[i] === '"' || css[i] === "'") i = skipString(css, i, css.length) - 1;
    else if (css[i] === "\\") i++;
    else if (skipUnquotedUrl(css, i) > i) i = skipUnquotedUrl(css, i) - 1;
    else if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return i;
  }
  return -1;
}

/**
 * Scan complete top-level at-rules without matching text in comments, strings, or nested CSS. As in
 * teacss-rs, an at sign opens an at-rule only where a statement starts: at the start of the text or
 * after `{`, `}` or `;`, past whitespace and comments, and in an indented `dialect` also after a line
 * break. A value's `@var`, an interpolated `@{var}` and a selector's `.a@b` open none, and an at-rule
 * whose prelude starts with `:` is a Less variable. A preprocessor `dialect` skips its `//` comments;
 * CSS has none, but a `//` line where a statement starts is read as one there too.
 */
export function scanTopLevelAtRules(source: string, includeNested = false, dialect: CssDialect = "css"): ScannedTopLevelAtRule[] {
  const css = dialect === "css" ? source : blankLineComments(source, dialect);
  const rules: ScannedTopLevelAtRule[] = [];
  let depth = 0;
  let statementStart = true;

  for (let i = 0; i < css.length; i++) {
    if (css[i] === "/" && css[i + 1] === "*") {
      i = skipComment(css, i, css.length) - 1;
      continue;
    }
    if (dialect === "indented" && isLineBreak(css[i])) {
      statementStart = true;
      continue;
    }
    if (CSS_SPACE_RE.test(css[i]!)) continue;
    if (dialect === "css" && depth === 0 && statementStart && css[i] === "/" && css[i + 1] === "/") {
      i = lineEnd(css, i) - 1;
      continue;
    }
    const startsStatement = statementStart;
    statementStart = false;
    if (css[i] === '"' || css[i] === "'") {
      i = skipString(css, i, css.length) - 1;
      continue;
    }
    if (css[i] === "\\") {
      i++;
      continue;
    }
    const pastUrl = skipUnquotedUrl(css, i);
    if (pastUrl > i) {
      i = pastUrl - 1;
      continue;
    }
    if (css[i] === "{") {
      depth++;
      statementStart = true;
      continue;
    }
    if (css[i] === "}") {
      depth = Math.max(0, depth - 1);
      statementStart = true;
      continue;
    }
    if (css[i] === ";") {
      statementStart = true;
      continue;
    }
    if ((!includeNested && depth !== 0) || css[i] !== "@" || !startsStatement) continue;

    const start = i;
    let nameEnd = start + 1;
    while (AT_RULE_NAME_CHAR_RE.test(css[nameEnd] ?? "")) nameEnd++;
    if (nameEnd === start + 1 || css[skipSpaceAndComments(css, nameEnd)] === ":") continue;
    const name = css.slice(start + 1, nameEnd);
    const closers: string[] = [];
    let found = false;

    for (let j = nameEnd; j < css.length; j++) {
      const char = css[j];
      if (char === "/" && css[j + 1] === "*") {
        j = skipComment(css, j, css.length) - 1;
      } else if (char === '"' || char === "'") {
        j = skipString(css, j, css.length) - 1;
      } else if (char === "\\") {
        j++;
      } else if (skipUnquotedUrl(css, j) > j) {
        j = skipUnquotedUrl(css, j) - 1;
      } else if (char === "(") {
        closers.push(")");
      } else if (char === "[") {
        closers.push("]");
      } else if (char === closers.at(-1)) {
        closers.pop();
      } else if (closers.length === 0 && char === ";") {
        rules.push({ name, prelude: cleanPrelude(css, nameEnd, j), start, end: j + 1, terminator: ";", ...(includeNested ? { depth } : {}) });
        i = j;
        statementStart = true;
        found = true;
        break;
      } else if (closers.length === 0 && dialect === "indented" && isLineBreak(char)) {
        // An indented dialect ends a statement at its line break; the rule ends before it.
        rules.push({ name, prelude: cleanPrelude(css, nameEnd, j), start, end: j, terminator: ";", ...(includeNested ? { depth } : {}) });
        i = j - 1;
        found = true;
        break;
      } else if (closers.length === 0 && char === "}") {
        rules.push({ name, prelude: cleanPrelude(css, nameEnd, j), start, end: j, terminator: "}", ...(includeNested ? { depth } : {}) });
        i = j - 1;
        found = true;
        break;
      } else if (closers.length === 0 && char === "{") {
        const close = findClosingBrace(css, j);
        if (close >= 0 || includeNested) {
          rules.push({ name, prelude: cleanPrelude(css, nameEnd, j), start, end: close < 0 ? css.length : close + 1, terminator: "block", ...(includeNested ? { depth } : {}) });
          i = includeNested ? j : close;
          if (includeNested) depth++;
          statementStart = true;
          found = true;
        }
        break;
      }
    }

    if (!found) {
      rules.push({ name, prelude: cleanPrelude(css, nameEnd, css.length), start, end: css.length, terminator: "eof", ...(includeNested ? { depth } : {}) });
      break;
    }
  }

  return rules;
}

function findValueEnd(css: string, start: number, end: number): number {
  const closers: string[] = [];
  for (let i = start; i < end; i++) {
    const char = css[i];
    if (char === "/" && css[i + 1] === "*") i = skipComment(css, i, end) - 1;
    else if (char === '"' || char === "'") i = skipString(css, i, end) - 1;
    else if (char === "\\") i++;
    else if (skipUnquotedUrl(css, i) > i) i = skipUnquotedUrl(css, i) - 1;
    else if (char === "(") closers.push(")");
    else if (char === "[") closers.push("]");
    else if (char === "{") closers.push("}");
    else if (char === closers.at(-1)) closers.pop();
    else if (char === ";" && closers.length === 0) return i;
  }
  return end;
}

function scanDeclarations(css: string, start: number, end: number): ScannedCustomDeclaration[] {
  const declarations: ScannedCustomDeclaration[] = [];

  for (let i = start; i < end; ) {
    while (i < end) {
      if (/\s/.test(css[i])) i++;
      else if (css[i] === "/" && css[i + 1] === "*") i = skipComment(css, i, end);
      else break;
    }

    const valueEnd = findValueEnd(css, i, end);
    if (css[i] !== "-" || css[i + 1] !== "-") {
      i = valueEnd + 1;
      continue;
    }

    let propertyEnd = i + 2;
    while (propertyEnd < end && css[propertyEnd] !== ":" && !CSS_SPACE_RE.test(css[propertyEnd]) && !css.startsWith("/*", propertyEnd)) propertyEnd++;

    let colon = propertyEnd;
    while (colon < end) {
      if (/\s/.test(css[colon])) colon++;
      else if (css[colon] === "/" && css[colon + 1] === "*") colon = skipComment(css, colon, end);
      else break;
    }
    if (css[colon] !== ":") {
      i = valueEnd + 1;
      continue;
    }

    const valueStart = colon + 1;
    const rawValue = css.slice(valueStart, valueEnd);
    const value = rawValue.trim();
    const trimmedStart = valueStart + rawValue.length - rawValue.trimStart().length;
    const trimmedEnd = trimmedStart + value.length;
    declarations.push({
      property: css.slice(i, propertyEnd),
      value,
      start: i,
      end: propertyEnd,
      colon,
      valueStart: trimmedStart,
      valueEnd: trimmedEnd,
    });
    i = valueEnd + 1;
  }

  return declarations;
}

/** Scan top-level `@custom` blocks without treating strings, comments, or nested CSS as directives. */
export function scanCustomBlocks(css: string, dialect: CssDialect = "css"): ScannedCustomBlock[] {
  const blocks: ScannedCustomBlock[] = [];
  for (const rule of scanTopLevelAtRules(css, false, dialect)) {
    if (rule.name !== CUSTOM.slice(1) || rule.terminator !== "block") continue;

    const open = findOpeningBrace(css, rule.start + CUSTOM.length);
    if (open < 0) continue;
    const close = rule.end - 1;

    blocks.push({
      mode: rule.prelude || undefined,
      declarations: scanDeclarations(css, open + 1, close),
      start: rule.start,
      open,
      close,
    });
  }

  return blocks;
}
