export function searchUsageBoundary(line: string, index: number, attributify = true) {
  if (attributify) {
    let start = index;
    let end = index;
    const regex = /[^\s>"'`;]/;
    while (start && regex.test(line.charAt(start - 1))) --start;
    while (end < line.length && regex.test(line.charAt(end))) ++end;
    return { content: line.slice(start, end), start, end };
  }

  const assignment = searchAttrAssignment(line, index);
  const classValue = assignment && isClassKey(assignment.key) ? assignment : undefined;
  const region = classValue?.valueStart ?? searchApplyOperands(line, index);
  if (region === undefined) return;
  const token = searchToken(line, region, index, classValue?.delimiter ?? "apply");
  const { start, end } = searchGroupMember(line, token.start, token.end, index);
  return { content: line.slice(start, end), start, end };
}

function isClassKey(key: string) {
  const lower = key.toLowerCase();
  return lower.endsWith("class") || lower.endsWith("classname") || lower === "class:list";
}

/** What ends the text a class is typed in, besides the scanner's split characters. */
type ValueDelimiter = '"' | "'" | "`" | "bare" | "apply";

function isValueEnd(text: string, index: number, delimiter: ValueDelimiter) {
  if (delimiter === "bare") return /[\s>]/.test(text.charAt(index));
  if (delimiter === "apply") return text.startsWith("</", index);
  return text.charAt(index) === delimiter || (delimiter === "`" && text.startsWith("${", index));
}

/**
 * The class token around `cursor`, split as the scanner splits class tokens: at
 * whitespace, quotes and `;`, except inside brackets, where only whitespace
 * outside a quote splits.
 */
function searchToken(text: string, region: number, cursor: number, delimiter: ValueDelimiter) {
  let start = region;
  const closers: string[] = [];
  let quote: string | undefined;
  for (let index = region; index < text.length; index++) {
    const character = text.charAt(index);
    let splits = isValueEnd(text, index, delimiter) || /[\n\r\p{Zl}\p{Zp}]/u.test(character);
    if (!splits) {
      if (quote) {
        if (character === quote) quote = undefined;
      } else {
        if (character === "[") closers.push("]");
        else if (character === "(") closers.push(")");
        else if (character === closers.at(-1)) closers.pop();
        else if (closers.length && /["'`]/.test(character)) quote = character;
        splits = /\s/.test(character) || (!closers.length && /["'`;]/.test(character));
      }
    }
    if (splits) {
      if (index >= cursor) return { start, end: index };
      start = index + 1;
      closers.length = 0;
      quote = undefined;
    }
  }
  return { start, end: text.length };
}

/** Narrows a token to the variant-group member around `cursor`, so a replacement keeps the group. */
function searchGroupMember(text: string, tokenStart: number, tokenEnd: number, cursor: number) {
  let start = tokenStart;
  let end = tokenEnd;
  const closers: string[] = [];
  for (let index = tokenStart; index < tokenEnd; index++) {
    const character = text.charAt(index);
    if (character === "[") closers.push("]");
    else if (character === "(") closers.push(")");
    else if (character === closers.at(-1)) closers.pop();
    else if (!closers.length && (character === "{" || character === "}")) {
      if (index >= cursor) {
        end = index;
        break;
      }
      start = index + 1;
    }
  }
  return { start, end };
}

function applyValueStart(css: string, index: number) {
  if (css.startsWith("@apply", index)) {
    const value = index + "@apply".length;
    return /\s/.test(css.charAt(value)) ? value : undefined;
  }
  if (!css.startsWith("--at-apply", index)) return;
  let colon = index + "--at-apply".length;
  while (/\s/.test(css.charAt(colon))) colon++;
  return css.charAt(colon) === ":" ? colon + 1 : undefined;
}

function skipCssString(css: string, open: number) {
  const quote = css.charAt(open);
  let index = open + 1;
  while (index < css.length) {
    const character = css.charAt(index);
    if (character === "\\") index += 2;
    else if (character === "\n") return index;
    else if (character === quote) return index + 1;
    else index++;
  }
  return index;
}

/**
 * Where the operands of the `@apply` or `--at-apply:` statement around `cursor`
 * start: one outside comments and strings, beginning a line, statement or block,
 * that no `;`, block-closing `}` or `</` outside a variant group or brackets ends
 * before the cursor. Without a file id, this cannot tell CSS from prose.
 */
function searchApplyOperands(text: string, cursor: number) {
  const css = text.slice(0, cursor);
  const startsStatement = (at: number) => at === 0 || /[\s;{}]/.test(css.charAt(at - 1));
  let operands: number | undefined;
  let groups = 0;
  const closers: string[] = [];
  let index = 0;
  while (index < css.length) {
    const character = css.charAt(index);
    if (operands !== undefined && closers.length) {
      if (character === "[") closers.push("]");
      else if (character === "(") closers.push(")");
      else if (character === closers.at(-1)) closers.pop();
      index++;
      continue;
    }
    if (css.startsWith("/*", index)) {
      const close = css.indexOf("*/", index + 2);
      if (close < 0) return;
      index = close + 2;
      continue;
    }
    if (css.startsWith("//", index) && startsStatement(index)) {
      const lineEnd = css.indexOf("\n", index);
      if (lineEnd < 0) return;
      index = lineEnd + 1;
      continue;
    }
    if (character === '"' || character === "'") {
      index = skipCssString(css, index);
      continue;
    }
    if ((character === "@" || character === "-") && startsStatement(index)) {
      const value = applyValueStart(css, index);
      if (value !== undefined) {
        operands = value;
        groups = 0;
        index = value;
        continue;
      }
    }
    if (operands !== undefined) {
      if (character === "[") closers.push("]");
      else if (character === "(") closers.push(")");
      else if (character === "{") groups++;
      else if (css.startsWith("</", index)) operands = undefined;
      else if (character === "}" || character === ";") {
        if (!groups) operands = undefined;
        else if (character === "}") groups--;
      }
    }
    index++;
  }
  return operands;
}

export interface AttrAssignment {
  key: string;
  valueStart: number;
}

interface AttrValue extends AttrAssignment {
  delimiter: ValueDelimiter;
}

interface TagStart {
  name: string;
  start: number;
}

const htmlTagNames = new Set(
  "a abbr address area article aside audio b base bdi bdo blockquote body br button canvas caption cite code col colgroup data datalist dd del details dfn dialog div dl dt em embed fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header hgroup hr html i iframe img input ins kbd label legend li link main map mark menu meta meter nav noscript object ol optgroup option output p picture pre progress q rp rt ruby s samp script search section select slot small source span strong style sub summary sup table tbody td template textarea tfoot th thead time title tr track u ul var video wbr svg".split(
    " ",
  ),
);
const markupPrefixCharacters = new Set("=([{,:;!?&|>~");

function isAsciiLetter(code: number) {
  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

function isTagNameStart(code: number) {
  return isAsciiLetter(code) || code === 95;
}

function isTagNameCharacter(code: number) {
  return isTagNameStart(code) || (code >= 48 && code <= 57) || code === 36 || code === 45 || code === 46 || code === 58;
}

function hasKeywordBefore(text: string, start: number, keyword: string) {
  const keywordStart = start - keyword.length;
  if (keywordStart < 0 || text.slice(keywordStart, start) !== keyword) return false;
  if (keywordStart === 0) return true;
  const before = text.charCodeAt(keywordStart - 1);
  return !isTagNameCharacter(before);
}

function isLikelyMarkupStart(text: string, start: number, name: string, markupContext: boolean) {
  if (htmlTagNames.has(name.toLowerCase()) || name.includes("-")) return true;
  if (markupContext && name.charCodeAt(0) >= 65 && name.charCodeAt(0) <= 90) return true;

  let before = start - 1;
  while (before >= 0 && /\s/.test(text.charAt(before))) before--;
  if (before < 0 || markupPrefixCharacters.has(text.charAt(before))) return true;
  return hasKeywordBefore(text, before + 1, "return");
}

function findTagStart(text: string): TagStart | undefined {
  let latest: TagStart | undefined;
  let markupContext = false;
  let quote: string | undefined;
  let braceDepth = 0;
  let index = 0;
  while (index < text.length) {
    if (latest) {
      const character = text.charAt(index);
      if (quote) {
        if (character === "\\") index++;
        else if (character === quote) quote = undefined;
      } else if (character === '"' || character === "'") {
        quote = character;
      } else if (character === "{") {
        // JSX expression container: a `>` inside (`onClick={() => go()}`,
        // `hidden={a > b}`) does not close the tag.
        braceDepth++;
      } else if (character === "}") {
        if (braceDepth > 0) braceDepth--;
      } else if (character === ">" && braceDepth === 0) {
        latest = undefined;
        markupContext = true;
      }
      index++;
      continue;
    }

    if (text.charAt(index) === ";") markupContext = false;
    if (text.charCodeAt(index) !== 60) {
      index++;
      continue;
    }

    const start = index++;
    if (!isTagNameStart(text.charCodeAt(index))) continue;
    const nameStart = index;
    while (index < text.length && isTagNameCharacter(text.charCodeAt(index))) index++;
    if (index < text.length && !/[\s/>]/.test(text.charAt(index))) continue;

    const name = text.slice(nameStart, index);
    if (isLikelyMarkupStart(text, start, name, markupContext)) {
      latest = { name, start };
      braceDepth = 0;
    }
  }
  return latest;
}

interface ExpressionScan {
  /** Where the expression's closing `}` is. */
  closedAt?: number;
  /** Where the string or template text the text ends inside starts. */
  stringStart?: number;
  quote?: '"' | "'" | "`";
}

/** Reads a `{…}` expression whose body starts at `start`; deliberately not a full JS lexer. */
function scanExpression(text: string, start: number): ExpressionScan {
  const braceFrame = -1;
  // Each frame is a brace, or template text with where that text last started.
  const frames: number[] = [braceFrame];
  let quote: '"' | "'" | undefined;
  let quoteStart = 0;
  let index = start;
  while (index < text.length) {
    const character = text.charAt(index);
    const frame = frames[frames.length - 1];
    if (quote) {
      if (character === "\\") index++;
      else if (character === quote || character === "\n") quote = undefined;
    } else if (frame !== braceFrame) {
      if (character === "\\") index++;
      else if (character === "`") frames.pop();
      else if (text.startsWith("${", index)) {
        frames.push(braceFrame);
        index++;
      }
    } else if (character === '"' || character === "'") {
      quote = character;
      quoteStart = index + 1;
    } else if (character === "`") {
      frames.push(index + 1);
    } else if (character === "{") {
      frames.push(braceFrame);
    } else if (character === "}") {
      frames.pop();
      if (!frames.length) return { closedAt: index };
      if (frames[frames.length - 1] !== braceFrame) frames[frames.length - 1] = index + 1;
    }
    index++;
  }
  if (quote) return { quote, stringStart: quoteStart };
  const frame = frames[frames.length - 1];
  return frame === braceFrame ? {} : { quote: "`", stringStart: frame };
}

function searchAttrAssignment(content: string, cursor: number): AttrValue | undefined {
  const text = content.substring(0, cursor);
  const tag = findTagStart(text);
  if (!tag) return;
  const tagOffset = tag.start + 1;
  const tagText = text.slice(tagOffset);

  // Scan forward so incomplete editor input stays linear while quotes protect
  // whitespace and equals signs inside the current attribute value.
  let currentStart = -1;
  let previousStart = -1;
  let previousEnd = -1;
  let bestStart = -1;
  let bestEnd = -1;
  let bestEquals = -1;
  let quote: string | undefined;

  for (let index = 0; index < tagText.length; index++) {
    const character = tagText.charAt(index);
    if (quote) {
      if (character === "\\") index++;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      if (currentStart < 0) currentStart = index;
      continue;
    }
    if (/\s/.test(character)) {
      if (currentStart >= 0) {
        previousStart = currentStart;
        previousEnd = index;
        currentStart = -1;
      }
      continue;
    }

    if (character === "{" && (currentStart < 0 || tagText.charAt(index - 1) === "=")) {
      const { closedAt } = scanExpression(tagText, index + 1);
      if (closedAt === undefined) break;
      if (currentStart < 0) currentStart = index;
      index = closedAt;
      continue;
    }

    if (character === "=") {
      const candidateStart = currentStart >= 0 ? currentStart : previousStart;
      const candidateEnd = currentStart >= 0 ? index : previousEnd;
      if (candidateStart >= 0 && candidateEnd > candidateStart && candidateStart >= bestStart) {
        bestStart = candidateStart;
        bestEnd = candidateEnd;
        bestEquals = index;
      }
    }

    if (currentStart < 0) currentStart = index;
  }

  if (bestStart < 0) return;

  let valueStart = bestEquals + 1;
  while (/\s/.test(tagText.charAt(valueStart))) valueStart++;
  const valueQuote = tagText.charAt(valueStart);
  let delimiter: ValueDelimiter = "bare";
  if (valueQuote === '"' || valueQuote === "'") {
    delimiter = valueQuote;
    valueStart++;
    for (let index = valueStart; index < tagText.length; index++) {
      const character = tagText.charAt(index);
      if (character === "\\") index++;
      else if (character === valueQuote) return;
    }
  } else if (valueQuote === "{") {
    const { quote, stringStart } = scanExpression(tagText, valueStart + 1);
    if (!quote || stringStart === undefined) return;
    delimiter = quote;
    valueStart = stringStart;
  } else if (/[\s>]/.test(tagText.slice(valueStart))) {
    return;
  }

  return {
    key: tagText.slice(bestStart, bestEnd),
    valueStart: tagOffset + valueStart,
    delimiter,
  };
}

export function searchAttrKey(content: string, cursor: number) {
  return searchAttrAssignment(content, cursor)?.key;
}

/** Attribute key and value start at an active editor position. */
export function searchAttrContext(content: string, cursor: number): AttrAssignment | undefined {
  const assignment = searchAttrAssignment(content, cursor);
  return assignment && { key: assignment.key, valueStart: assignment.valueStart };
}

export function cartesian<T>(arr: T[][]): T[][] {
  return arr.reduce(
    (a, b) => {
      const ret: T[][] = [];
      a.forEach((a) => {
        b.forEach((b) => {
          ret.push(a.concat([b]));
        });
      });
      return ret;
    },
    [[]] as T[][],
  );
}
