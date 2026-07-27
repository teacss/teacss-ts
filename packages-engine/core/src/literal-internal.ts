export interface BracketRange {
  end: number;
  start: number;
}

export function attachedBracketRanges(input: string): BracketRange[] {
  const ranges: BracketRange[] = [];
  const stack: number[] = [];
  let outerQuote: string | undefined;
  let quote: string | undefined;

  for (let index = 0; index < input.length; index++) {
    const char = input[index];
    if (stack.length === 0) {
      if (char === "\\") {
        if (/\s/.test(input[index + 1] ?? "")) outerQuote = undefined;
        index++;
      } else if (/\s/.test(char)) {
        outerQuote = undefined;
      } else if (char === '"' || char === "'") {
        // Quotes remain ordinary token characters. Track them only to avoid
        // treating bracket-shaped text inside one whitespace token as a
        // literal range.
        outerQuote = outerQuote === char ? undefined : (outerQuote ?? char);
      } else if (!outerQuote && char === "[") {
        stack.push(index);
      }
      continue;
    }
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "\\") {
      index++;
    } else if (char === "[") {
      stack.push(index);
    } else if (char === "]") {
      const start = stack.pop()!;
      if (input[start - 1] === ":" || input[start - 1] === "@" || input[index + 1] === ":") {
        ranges.push({ end: index + 1, start });
      }
    }
  }

  const outermost: BracketRange[] = [];
  for (const range of ranges.sort((left, right) => left.start - right.start || right.end - left.end)) {
    if (!outermost.length || range.start >= outermost.at(-1)!.end) outermost.push(range);
  }
  return outermost;
}
