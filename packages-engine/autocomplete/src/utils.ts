export function searchUsageBoundary(line: string, index: number, attributify = true) {
  let start = index;
  let end = index;

  const regex = /[^\s>"'`;]/;
  while (start && regex.test(line.charAt(start - 1))) --start;
  while (end < line.length && regex.test(line.charAt(end))) ++end;

  if (attributify) return { content: line.slice(start, end), start, end };

  const assignment = searchAttrAssignment(line, index);
  const attributeKey = assignment?.key.toLowerCase();
  if (assignment && (attributeKey?.endsWith("class") || attributeKey?.endsWith("classname"))) {
    start = Math.max(start, assignment.valueStart);
    return { content: line.slice(start, end), start, end };
  }

  const codeBeforeToken = line.slice(0, start).trimEnd();
  if (/(?:^|[\s;{])@apply$/.test(codeBeforeToken)) return { content: line.slice(start, end), start, end };
}

export interface AttrAssignment {
  key: string;
  valueStart: number;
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

function searchAttrAssignment(content: string, cursor: number): AttrAssignment | undefined {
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
  if (valueQuote === '"' || valueQuote === "'") {
    valueStart++;
    for (let index = valueStart; index < tagText.length; index++) {
      const character = tagText.charAt(index);
      if (character === "\\") index++;
      else if (character === valueQuote) return;
    }
  } else if (/[\s>]/.test(tagText.slice(valueStart))) {
    return;
  }

  return {
    key: tagText.slice(bestStart, bestEnd),
    valueStart: tagOffset + valueStart,
  };
}

export function searchAttrKey(content: string, cursor: number) {
  return searchAttrAssignment(content, cursor)?.key;
}

/** Attribute key and value start at an active editor position. */
export function searchAttrContext(content: string, cursor: number) {
  return searchAttrAssignment(content, cursor);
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
