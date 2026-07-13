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
  /** Offsets of the block's opening and closing braces. */
  open: number;
  close: number;
}

export interface ScannedTopLevelAtRule {
  /** At-rule name without the leading `@`. */
  name: string;
  /** Trimmed text between the name and its terminator/opening brace. */
  prelude: string;
  /** Full at-rule offsets in the original source (`end` is exclusive). */
  start: number;
  end: number;
  terminator: ";" | "block" | "eof";
}

const CUSTOM = "@custom";
const NAME_CHAR_RE = /[A-Za-z0-9-]/;
const IDENT_CHAR_RE = /[\w-]/;
const AT_RULE_NAME_CHAR_RE = /[\w-]/;

function hasExactName(css: string, index: number, name: string): boolean {
  return css.startsWith(name, index) && !IDENT_CHAR_RE.test(css[index + name.length] ?? "");
}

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
    } else {
      out += css[i];
    }
  }
  return out.trim();
}

function* topLevelIndices(css: string): Generator<number> {
  let depth = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === "/" && css[i + 1] === "*") i = skipComment(css, i, css.length) - 1;
    else if (css[i] === '"' || css[i] === "'") i = skipString(css, i, css.length) - 1;
    else if (css[i] === "{") depth++;
    else if (css[i] === "}") depth = Math.max(0, depth - 1);
    else if (depth === 0) yield i;
  }
}

/** Return string values from exact, top-level at-rules such as `@preset "…"`. */
export function scanQuotedDirectives(css: string, directive: string): string[] {
  const values: string[] = [];
  for (const index of topLevelIndices(css)) {
    if (!hasExactName(css, index, directive) || !/\s/.test(css[index + directive.length] ?? "")) continue;

    let start = index + directive.length;
    while (/\s/.test(css[start] ?? "")) start++;
    const quote = css[start];
    if (quote !== '"' && quote !== "'") continue;
    const end = skipString(css, start, css.length);
    if (end <= start + 1 || css[end - 1] !== quote) continue;
    values.push(css.slice(start + 1, end - 1));
  }
  return values;
}

/** Whether an exact at-rule name occurs at the top level outside strings/comments. */
export function hasTopLevelDirective(css: string, directive: string): boolean {
  for (const index of topLevelIndices(css)) {
    if (hasExactName(css, index, directive)) return true;
  }
  return false;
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
    else if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return i;
  }
  return -1;
}

/** Scan complete top-level at-rules without matching text in comments, strings, or nested CSS. */
export function scanTopLevelAtRules(css: string): ScannedTopLevelAtRule[] {
  const rules: ScannedTopLevelAtRule[] = [];
  let depth = 0;

  for (let i = 0; i < css.length; i++) {
    if (css[i] === "/" && css[i + 1] === "*") {
      i = skipComment(css, i, css.length) - 1;
      continue;
    }
    if (css[i] === '"' || css[i] === "'") {
      i = skipString(css, i, css.length) - 1;
      continue;
    }
    if (css[i] === "{") {
      depth++;
      continue;
    }
    if (css[i] === "}") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth !== 0 || css[i] !== "@") continue;

    const start = i;
    let nameEnd = start + 1;
    while (AT_RULE_NAME_CHAR_RE.test(css[nameEnd] ?? "")) nameEnd++;
    if (nameEnd === start + 1) continue;

    const name = css.slice(start + 1, nameEnd);
    const closers: string[] = [];
    let found = false;

    for (let j = nameEnd; j < css.length; j++) {
      const char = css[j];
      if (char === "/" && css[j + 1] === "*") {
        j = skipComment(css, j, css.length) - 1;
      } else if (char === '"' || char === "'") {
        j = skipString(css, j, css.length) - 1;
      } else if (char === "(") {
        closers.push(")");
      } else if (char === "[") {
        closers.push("]");
      } else if (char === closers.at(-1)) {
        closers.pop();
      } else if (closers.length === 0 && char === ";") {
        rules.push({ name, prelude: cleanPrelude(css, nameEnd, j), start, end: j + 1, terminator: ";" });
        i = j;
        found = true;
        break;
      } else if (closers.length === 0 && char === "{") {
        const close = findClosingBrace(css, j);
        if (close >= 0) {
          rules.push({ name, prelude: cleanPrelude(css, nameEnd, j), start, end: close + 1, terminator: "block" });
          i = close;
          found = true;
        }
        break;
      }
    }

    if (!found && css.slice(nameEnd).trim() === "") {
      rules.push({ name, prelude: "", start, end: css.length, terminator: "eof" });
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
    while (propertyEnd < end && NAME_CHAR_RE.test(css[propertyEnd])) propertyEnd++;
    if (propertyEnd === i + 2) {
      i = valueEnd + 1;
      continue;
    }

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
export function scanCustomBlocks(css: string): ScannedCustomBlock[] {
  const blocks: ScannedCustomBlock[] = [];
  let depth = 0;

  for (let i = 0; i < css.length; i++) {
    if (css[i] === "/" && css[i + 1] === "*") {
      i = skipComment(css, i, css.length) - 1;
      continue;
    }
    if (css[i] === '"' || css[i] === "'") {
      i = skipString(css, i, css.length) - 1;
      continue;
    }
    if (css[i] === "{") {
      depth++;
      continue;
    }
    if (css[i] === "}") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth !== 0 || !hasExactName(css, i, CUSTOM)) continue;

    const open = findOpeningBrace(css, i + CUSTOM.length);
    if (open < 0) continue;
    const close = findClosingBrace(css, open);
    if (close < 0) continue;

    blocks.push({
      mode: css.slice(i + CUSTOM.length, open).trim() || undefined,
      declarations: scanDeclarations(css, open + 1, close),
      open,
      close,
    });
    i = close;
  }

  return blocks;
}
