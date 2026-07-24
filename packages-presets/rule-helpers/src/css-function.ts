function isCssNameCharacter(character: string | undefined): boolean {
  if (character == null) return false;
  const code = character.charCodeAt(0);
  return character === "-" || character === "_" || (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122) || code >= 0x80;
}

/** Find an exact CSS function token, excluding suffixes such as `mytheme()`. */
export function findCssFunctionStart(value: string, name: string, searchFrom = 0): number {
  const token = `${name}(`;
  let start = value.indexOf(token, searchFrom);
  while (start >= 0) {
    const previous = value[start - 1];
    if (start === 0 || (previous !== "\\" && !isCssNameCharacter(previous))) return start;
    start = value.indexOf(token, start + token.length);
  }
  return -1;
}

/** Check for an exact, closed CSS function token without fully parsing its arguments. */
export function hasCssFunction(value: string, name: string): boolean {
  const start = findCssFunctionStart(value, name);
  return start >= 0 && value.indexOf(")", start + name.length + 1) >= 0;
}

/** Check that the complete value is one balanced CSS function call. */
export function isCompleteCssFunction(value: string, name: string, ignoreCase = false): boolean {
  if (value.length <= name.length + 1 || value[name.length] !== "(" || value.at(-1) !== ")") return false;
  const actualName = value.slice(0, name.length);
  if (ignoreCase ? actualName.toLowerCase() !== name.toLowerCase() : actualName !== name) return false;

  let depth = 1;
  let quote: "'" | '"' | undefined;
  for (let index = name.length + 1; index < value.length; index++) {
    const character = value[index];
    if (character === "\\") {
      index++;
      continue;
    }
    if (quote != null) {
      if (character === quote) quote = undefined;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      continue;
    }
    if (character === "(") depth++;
    else if (character === ")" && --depth === 0) return index === value.length - 1;
  }
  return false;
}
