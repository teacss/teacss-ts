import { consumeCssEscape, isCssNameCharacter, toAsciiLowerCase } from "./css-identifier";

/** Find an exact CSS function token, excluding suffixes such as `mytheme()`. */
export function findCssFunctionStart(value: string, name: string, searchFrom = 0): number {
  const token = `${name}(`;
  let quote: "'" | '"' | undefined;

  for (let index = searchFrom; index <= value.length - token.length; index++) {
    const character = value[index];
    if (quote != null) {
      if (character === "\\") index = (consumeCssEscape(value, index) ?? index + 1) - 1;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      continue;
    }
    if (character === "\\") {
      index = (consumeCssEscape(value, index) ?? index + 1) - 1;
      continue;
    }
    if (character === "/" && value[index + 1] === "*") {
      const commentEnd = value.indexOf("*/", index + 2);
      if (commentEnd === -1) return -1;
      index = commentEnd + 1;
      continue;
    }
    if (!value.startsWith(token, index)) continue;

    const previous = value[index - 1];
    if (index === 0 || !isCssNameCharacter(previous)) return index;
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
  if (ignoreCase ? toAsciiLowerCase(actualName) !== toAsciiLowerCase(name) : actualName !== name) return false;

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
