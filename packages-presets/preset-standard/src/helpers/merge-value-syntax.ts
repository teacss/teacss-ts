const bracketTypeRe = /^\[(color|image|length|size|position|quoted|string):/i;

export function isBareDashedIdentifier(value: string): boolean {
  if (!value.startsWith("--") || value.length === 2) return false;

  for (let index = 2; index < value.length; index++) {
    const character = value[index];
    if (character === "-" || character === "_" || /[a-z0-9]/i.test(character) || character.charCodeAt(0) >= 0x80) continue;
    if (character !== "\\" || index + 1 >= value.length || /[\n\r\f]/.test(value[index + 1])) return false;

    index++;
    if (!/[0-9a-f]/i.test(value[index])) continue;
    let digits = 1;
    while (digits < 6 && /[0-9a-f]/i.test(value[index + 1] ?? "")) {
      index++;
      digits++;
    }
    if (/\s/.test(value[index + 1] ?? "")) index++;
  }

  return true;
}

/** Browser-safe mirror of TeaCSS arbitrary-value decoding for the lightweight merger. */
export function decodeArbitraryValue(value: string): string | undefined {
  if (!value.startsWith("[") || !value.endsWith("]")) return;
  const type = value.match(bracketTypeRe);
  let fragment = value.slice(type?.[0].length ?? 1, -1);
  if (!fragment || fragment === '=""') return;

  let depth = 0;
  for (const character of fragment) {
    if (character === "[") depth++;
    else if (character === "]" && --depth < 0) return;
  }
  if (depth !== 0) return;

  if (isBareDashedIdentifier(fragment)) fragment = `var(${fragment})`;
  const hintedType = type?.[1]?.toLowerCase();
  if (hintedType === "string") return fragment.replace(/(^|[^\\])_/g, "$1 ").replace(/\\_/g, "_");
  if (hintedType === "quoted")
    return `"${fragment
      .replace(/(^|[^\\])_/g, "$1 ")
      .replace(/\\_/g, "_")
      .replace(/(["\\])/g, "\\$1")}"`;

  return fragment
    .replace(/(url\(.*?\))/g, (url) => url.replace(/_/g, "\\_"))
    .replace(/(^|[^\\])_/g, "$1 ")
    .replace(/\\_/g, "_")
    .replace(/(?:calc|clamp|max|min)\((.*)/g, (calculation) => {
      const variables: string[] = [];
      return calculation
        .replace(/var\((--.+?)[,)]/g, (variable, name) => {
          variables.push(name);
          return variable.replace(name, "--calc");
        })
        .replace(/(-?\d*\.?\d(?!-\d.+[,)](?![^+\-/*])\D)(?:%|[a-z]+)?|\))([+\-/*])/g, "$1 $2 ")
        .replace(/--calc/g, () => variables.shift()!);
    });
}

export function isCssVariableToken(value: string): boolean {
  if (!/^\$[^\s'"`;{}]/.test(value)) return false;
  const body = value.slice(1);
  const separator = body.indexOf("|");
  const name = separator === -1 ? body : body.slice(0, separator);
  const fallback = separator === -1 ? undefined : body.slice(separator + 1);
  return Boolean(name && !/[,\s'"`;{}]/.test(name) && (separator === -1 || fallback));
}

export function splitOpacityModifier(value: string): [color: string, opacity?: string] {
  let depth = 0;
  let quote: string | undefined;
  for (let index = value.length - 1; index >= 0; index--) {
    const character = value[index];
    if (quote) {
      if (character === quote && value[index - 1] !== "\\") quote = undefined;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }
    if (character === ")" || character === "]") depth++;
    else if (character === "(" || character === "[") depth--;
    else if (character === "/" && depth === 0) return [value.slice(0, index), value.slice(index + 1)];
  }
  return [value];
}
