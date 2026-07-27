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

interface AttrAssignment {
  key: string;
  valueStart: number;
}

function searchAttrAssignment(content: string, cursor: number): AttrAssignment | undefined {
  const text = content.substring(0, cursor);
  let tagStart = text.indexOf("<", text.lastIndexOf(">") + 1);
  while (tagStart >= 0 && !/\w/.test(text.charAt(tagStart + 1))) {
    tagStart = text.indexOf("<", tagStart + 1);
  }
  if (tagStart < 0) return;
  const tagOffset = tagStart + 1;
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
