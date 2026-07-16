import { escapeRegExp, isString } from "@teacss/core";

interface SeparatorSourceCacheEntry {
  separators: string[];
  sources: [withDash?: string, withoutDash?: string];
}

const separatorSourceCache = new WeakMap<string[], SeparatorSourceCacheEntry>();

function hasSameSeparators(cached: string[], separators: string[]) {
  if (cached.length !== separators.length) return false;
  for (let index = 0; index < separators.length; index++) {
    if (cached[index] !== separators[index]) return false;
  }
  return true;
}

/**
 * Build the regex alternation fragment for a config's token separators, e.g.
 * `["-", ":"] -> "-|:"`. Pass `excludeDash` for matchers that must not treat `-`
 * as a separator. Pure (no generator context) so it can be unit-tested directly.
 */
export function joinSeparators(separators: string[], excludeDash = false): string {
  let cached = separatorSourceCache.get(separators);
  if (!cached || !hasSameSeparators(cached.separators, separators)) {
    cached = { separators: Array.from(separators), sources: [] };
    separatorSourceCache.set(separators, cached);
  }

  const sourceIndex = excludeDash ? 1 : 0;
  const cachedSource = cached.sources[sourceIndex];
  if (cachedSource != null) return cachedSource;

  const source = (excludeDash ? separators.filter((separator) => separator !== "-") : separators.slice())
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");
  cached.sources[sourceIndex] = source;
  return source;
}

export function getBracket(str: string, open: string, close: string) {
  if (str === "") return;

  const l = str.length;
  let parenthesis = 0;
  let opened = false;
  let openAt = 0;
  for (let i = 0; i < l; i++) {
    switch (str[i]) {
      case open:
        if (!opened) {
          opened = true;
          openAt = i;
        }
        parenthesis++;
        break;

      case close:
        --parenthesis;
        if (parenthesis < 0) return;
        if (parenthesis === 0) {
          return [str.slice(openAt, i + 1), str.slice(i + 1), str.slice(0, openAt)];
        }
        break;
    }
  }
}

export function getStringComponent(str: string, open: string, close: string, separators: string | string[]) {
  if (str === "") return;

  if (isString(separators)) separators = [separators];

  if (separators.length === 0) return;

  const l = str.length;
  let parenthesis = 0;
  for (let i = 0; i < l; i++) {
    switch (str[i]) {
      case open:
        parenthesis++;
        break;

      case close:
        if (--parenthesis < 0) return;
        break;

      default:
        for (const separator of separators) {
          const separatorLength = separator.length;
          if (separatorLength && separator === str.slice(i, i + separatorLength) && parenthesis === 0) {
            if (i === 0 || i === l - separatorLength) return;
            return [str.slice(0, i), str.slice(i + separatorLength)];
          }
        }
    }
  }

  return [str, ""];
}

export function getStringComponents(str: string, separators: string | string[], limit?: number, open = "(", close = ")") {
  limit = limit ?? 10;
  const components = [];
  let i = 0;
  while (str !== "") {
    if (++i > limit) return;
    const componentPair = getStringComponent(str, open, close, separators);
    if (!componentPair) return;
    const [component, rest] = componentPair;
    components.push(component);
    str = rest;
  }
  if (components.length > 0) return components;
}
export function notLastChildSelector(s: string) {
  const not = ">:not(:last-child)";
  return s.includes(not) ? `:where(${s})` : `:where(${s}${not})`;
}
