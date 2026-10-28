export interface BracketRange {
  end: number;
  start: number;
}

export function appendOwnArrayValue<Value>(target: Value[], value: Value): void {
  const index = target.length;
  // Own index properties always sit below `length`, so `in` here can only see the
  // prototype chain. A clean chain lets plain assignment create the identical own
  // data property; only a polluted one needs the define path, which never consults
  // prototype accessors.
  if (index in target) {
    Object.defineProperty(target, index, {
      configurable: true,
      enumerable: true,
      value,
      writable: true,
    });
  } else {
    target[index] = value;
  }
}

export function balancedLiteralEnd(input: string, start: number, allowBacktick = false, whitespaceFrom = start + 1): number | undefined {
  const first = input[start];
  if (first !== "[" && first !== "(") return;
  let closers = first === "[" ? "]" : ")";
  let blockComment = false;
  let quote: string | undefined;

  for (let index = start + 1; index < input.length; index++) {
    const char = input[index];
    if (char === "\n" || char === "\r" || char === "\u2028" || char === "\u2029") return;
    if (blockComment) {
      if (char === "*" && input[index + 1] === "/") {
        blockComment = false;
        index++;
      }
      continue;
    }
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (index >= whitespaceFrom && /\s/.test(char)) return;
    if (char === "\\") {
      index++;
    } else if (char === "/" && input[index + 1] === "*") {
      blockComment = true;
      index++;
    } else if (char === '"' || char === "'" || (allowBacktick && char === "`")) {
      quote = char;
    } else if (char === "[" || char === "(") {
      closers += char === "[" ? "]" : ")";
    } else if (char === closers.at(-1)) {
      closers = closers.slice(0, -1);
      if (!closers) return index + 1;
    }
  }
}

function isEscaped(input: string, index: number): boolean {
  let backslashes = 0;
  while (input[index - backslashes - 1] === "\\") backslashes++;
  return backslashes % 2 === 1;
}

const bareObjectKeyRE = /^(?:[\p{ID_Continue}$-]|\u200C|\u200D)+$/u;
const decimalObjectKeyRE = /^(?:\d(?:_?\d)*(?:\.\d(?:_?\d)*)?|\d(?:_?\d)*\.|\.\d(?:_?\d)*)(?:e[+-]?\d(?:_?\d)*)?$/i;

function isObjectKeyBoundary(input: string, start: number): boolean {
  let before = start - 1;
  while (before >= 0 && /\s/.test(input[before])) before--;
  return before >= 0 && "{,".includes(input[before]);
}

function isRegexComputedObjectKey(input: string, start: number, end: number): boolean {
  let index = start + 1;
  while (/\s/.test(input[index] ?? "")) index++;
  if (input[index] !== "/" || input[index + 1] === "/" || input[index + 1] === "*") return false;

  let regexClass = false;
  for (index++; index < end; index++) {
    const char = input[index];
    if (char === "\n" || char === "\r" || char === "\u2028" || char === "\u2029") return false;
    if (char === "\\") {
      index++;
    } else if (char === "[") {
      regexClass = true;
    } else if (char === "]" && regexClass) {
      regexClass = false;
    } else if (char === "/" && !regexClass) {
      index++;
      while (/[a-z]/i.test(input[index] ?? "")) index++;
      while (/\s/.test(input[index] ?? "")) index++;
      return index === end;
    }
  }
  return false;
}

function computedObjectKeyStart(input: string, end: number): number | undefined {
  let depth = 0;
  let quote: string | undefined;
  for (let index = end; index >= 0; index--) {
    const char = input[index];
    if (quote) {
      if (char === quote && !isEscaped(input, index)) quote = undefined;
    } else if (char === '"' || char === "'" || char === "`") {
      quote = char;
    } else if (char === "]") {
      depth++;
    } else if (char === "[") {
      depth--;
      if (isObjectKeyBoundary(input, index) && (depth === 0 || isRegexComputedObjectKey(input, index, end))) return index;
    }
  }
}

function objectKeyStart(input: string, end: number): number | undefined {
  const last = input[end];
  if (last === '"' || last === "'" || last === "`") {
    for (let index = end - 1; index >= 0; index--) {
      if (input[index] === last && !isEscaped(input, index)) return index;
    }
    return;
  }

  if (last === "]") return computedObjectKeyStart(input, end);

  let start = end;
  while (start > 0 && !/\s/.test(input[start - 1]) && !"({,[".includes(input[start - 1])) start--;
  const key = input.slice(start, end + 1);
  return bareObjectKeyRE.test(key) || decimalObjectKeyRE.test(key) ? start : undefined;
}

function hasHostArrayBoundary(input: string, start: number): boolean {
  let before = start - 1;
  while (before >= 0 && /\s/.test(input[before])) before--;
  if (before < 0) return false;
  if ("=({,[".includes(input[before])) return true;
  if (input[before] !== ":") return false;

  before--;
  while (before >= 0 && /\s/.test(input[before])) before--;
  const keyStart = objectKeyStart(input, before);
  if (keyStart === undefined) return false;
  before = keyStart - 1;
  while (before >= 0 && /\s/.test(input[before])) before--;
  return before >= 0 && "{,[?".includes(input[before]);
}

export function isHostArrayStart(input: string, start: number): boolean {
  return hasHostArrayBoundary(input, start);
}

// A compact host object value such as `active:["p:4"]` has the same local
// `:[…]` shape as an arbitrary value. An enclosing host-expression boundary
// disambiguates it from a direct class token.
export function isHostStringArrayStart(input: string, start: number): boolean {
  let index = start + 1;
  while (/\s/.test(input[index] ?? "")) index++;
  if (input[index] !== '"' && input[index] !== "'" && input[index] !== "`") return false;
  return isHostArrayStart(input, start);
}

export function isHostStringArrayValue(input: string, start: number, end: number): boolean {
  return isHostStringArrayStart(input, start) && isStringList(input, start, end);
}

/** `input.slice(start, end)` is a bracket holding only comma-separated JS string literals. */
export function isStringList(input: string, start: number, end: number): boolean {
  let index = start + 1;
  let values = 0;

  while (index < end - 1) {
    while (/\s/.test(input[index] ?? "")) index++;
    const quote = input[index];
    if (quote !== '"' && quote !== "'" && quote !== "`") return false;
    index++;

    let closed = false;
    while (index < end - 1) {
      const char = input[index];
      if (char === "\\") index += 2;
      else if (char === quote) {
        index++;
        closed = true;
        break;
      } else index++;
    }
    if (!closed) return false;
    values++;

    while (/\s/.test(input[index] ?? "")) index++;
    if (index === end - 1) break;
    if (input[index] !== ",") return false;
    index++;
    while (/\s/.test(input[index] ?? "")) index++;
    if (index === end - 1) break;
  }
  if (values === 0) return false;
  return true;
}

export function attachedBracketRanges(input: string): BracketRange[] {
  const ranges: BracketRange[] = [];
  const stack: number[] = [];
  const resumes = new Map<number, string | boolean>();
  let blockComment = false;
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
        appendOwnArrayValue(stack, index);
      }
      continue;
    }
    if ((quote || blockComment) && char === "[" && /[:@\s]/.test(input[index - 1])) {
      appendOwnArrayValue(stack, index);
      resumes.set(index, quote ?? blockComment);
      blockComment = false;
      quote = undefined;
      continue;
    }
    if (blockComment) {
      if (char === "*" && input[index + 1] === "/") {
        blockComment = false;
        index++;
      }
      continue;
    }
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === "/" && input[index + 1] === "*") {
      blockComment = true;
      index++;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "\\") {
      index++;
    } else if (char === "[") {
      appendOwnArrayValue(stack, index);
    } else if (char === "]") {
      const start = stack.pop()!;
      const resume = resumes.get(start);
      if ((start > 0 && !/\s/.test(input[start - 1])) || input[index + 1] === ":") {
        appendOwnArrayValue(ranges, { end: index + 1, start });
      }
      if (resume === true) blockComment = true;
      else if (resume) quote = resume;
    }
  }

  const outermost: BracketRange[] = [];
  for (const range of ranges.sort((left, right) => left.start - right.start || right.end - left.end)) {
    if (!outermost.length || range.start >= outermost.at(-1)!.end) appendOwnArrayValue(outermost, range);
  }
  return outermost;
}
