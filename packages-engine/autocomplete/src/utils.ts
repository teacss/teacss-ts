export function searchUsageBoundary(line: string, index: number, attributify = true) {
  let start = index;
  let end = index;

  const regex = /[^\s>"'`;]/;
  while (start && regex.test(line.charAt(start - 1))) --start;
  while (end < line.length && regex.test(line.charAt(end))) ++end;

  const result = {
    content: line.slice(start, end),
    start,
    end,
  };

  if (attributify) return result;

  const attrKey = searchAttrKey(line, index);
  if (attrKey?.endsWith("class") || attrKey?.endsWith("className")) return result;

  const codeBeforeToken = line.slice(0, start).trimEnd();
  if (/(?:^|[\s;{])@apply$/.test(codeBeforeToken)) return result;
}

export function searchAttrKey(content: string, cursor: number) {
  const text = content.substring(0, cursor);
  let tagStart = text.indexOf("<", text.lastIndexOf(">") + 1);
  while (tagStart >= 0 && !/\w/.test(text.charAt(tagStart + 1))) {
    tagStart = text.indexOf("<", tagStart + 1);
  }
  if (tagStart < 0) return;
  const tagText = text.slice(tagStart + 1);

  // Preserve the previous regex's greedy matching semantics with a single
  // forward scan so incomplete editor input cannot trigger quadratic backtracking.
  const lastQuote = Math.max(tagText.lastIndexOf('"'), tagText.lastIndexOf("'"));
  let quoteEquals = -1;
  if (lastQuote >= 0) {
    let equalsEnd = lastQuote;
    while (equalsEnd > 0 && /\s/.test(tagText.charAt(equalsEnd - 1))) equalsEnd--;
    if (tagText.charAt(equalsEnd - 1) === "=") quoteEquals = equalsEnd - 1;
  }

  let currentStart = -1;
  let previousStart = -1;
  let previousEnd = -1;
  let bestStart = -1;
  let bestEnd = -1;

  for (let index = 0; index < tagText.length; index++) {
    const character = tagText.charAt(index);
    if (/\s/.test(character)) {
      if (currentStart >= 0) {
        previousStart = currentStart;
        previousEnd = index;
        currentStart = -1;
      }
      continue;
    }

    if (character === "=" && (index === quoteEquals || index > lastQuote)) {
      const candidateStart = currentStart >= 0 ? currentStart : previousStart;
      const candidateEnd = currentStart >= 0 ? index : previousEnd;
      if (candidateStart >= 0 && candidateEnd > candidateStart && (bestStart < 0 || candidateStart <= bestStart)) {
        bestStart = candidateStart;
        bestEnd = candidateEnd;
      }
    }

    if (currentStart < 0) currentStart = index;
  }

  return bestStart >= 0 ? tagText.slice(bestStart, bestEnd) : undefined;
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
