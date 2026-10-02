import { searchAttrKey } from "@teacss/autocomplete";

function quotedEnd(code: string, start: number): number {
  const quote = code[start];
  for (let index = start + 1; index < code.length; index++) {
    if (code[index] === "\\") index++;
    else if (code[index] === quote) return index + 1;
  }
  return code.length;
}

function valueEnd(code: string, start: number): number {
  if (code[start] === '"' || code[start] === "'" || code[start] === "`") return quotedEnd(code, start);
  if (code[start] !== "{") {
    let end = start;
    while (end < code.length && !/[\s>]/.test(code[end])) end++;
    return end;
  }

  let depth = 1;
  for (let index = start + 1; index < code.length; index++) {
    const character = code[index];
    if (character === '"' || character === "'" || character === "`") index = quotedEnd(code, index) - 1;
    else if (code.startsWith("/*", index)) {
      const end = code.indexOf("*/", index + 2);
      if (end < 0) return code.length;
      index = end + 1;
    } else if (code.startsWith("//", index)) {
      const end = code.indexOf("\n", index + 2);
      if (end < 0) return code.length;
      index = end;
    } else if (character === "{") depth++;
    else if (character === "}" && --depth === 0) return index + 1;
  }
  return code.length;
}

/** DOM context values are not class usages, including strings in JSX bindings. */
export function getContextAttributeRanges(code: string): [number, number][] {
  const ranges: [number, number][] = [];
  const attributes = /(?:^|\s)((?::|v-bind:)?(?:data-css-(?:primary|neutral|success|warning|failure|general|focused|appearance|group|peer)|lang))\s*=\s*/gi;
  for (let match = attributes.exec(code); match; match = attributes.exec(code)) {
    const start = match.index + match[0].length;
    // Confirm markup context: a spelling inside a class selector or an ordinary
    // string must not hide its containing utility or subsequent real classes.
    if (searchAttrKey(code, start)?.toLowerCase() !== match[1].toLowerCase()) continue;
    const end = valueEnd(code, start);
    ranges.push([start, end]);
    attributes.lastIndex = Math.max(start, end);
  }
  return ranges;
}

export function isContextAttributeValue(code: string, offset: number): boolean {
  return getContextAttributeRanges(code).some(([start, end]) => offset >= start && offset <= end);
}
