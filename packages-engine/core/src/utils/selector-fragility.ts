import { consumeAttribute, PORTABLE_PSEUDO_CLASSES, PORTABLE_PSEUDO_ELEMENTS } from "./selector-syntax";

// A selector list is discarded in full when any selector fails to parse, and
// browsers reject other vendors' pseudos — merging a vendor-prefixed selector
// with a plain one silently drops the plain rule. Such selectors never merge.
// Scan escapes, strings, and comments as whole tokens. Only the first two
// decoded characters after a real colon matter: a hyphen and an ASCII letter.
// Comments may precede the identifier, but cannot join its characters.
function hasFragileVendorPseudo(selector: string): boolean {
  let state = 0; // 1: colon, 2: leading hyphen
  for (const [token, hex] of selector.matchAll(/\\(?:([\da-f]{1,6})(?:\r\n|[ \t\n\r\f])?|.)|(["'])(?:\\.|(?!\2)[^\\])*\2|\/\*.*?(?:\*\/|$)|[^:\\/"'-]+|./gis)) {
    if (token.startsWith("/*") && state !== 2) continue;
    const code = hex ? Number.parseInt(hex, 16) : token.charCodeAt(token[0] === "\\" ? 1 : 0);
    if (state === 2 && (code | 32) >= 97 && (code | 32) <= 122) return true;
    state = token === ":" ? 1 : state === 1 && code === 45 ? 2 : 0;
  }
  return false;
}

// The character of the escape at `start` and the index after it, consuming the
// one whitespace that ends a hex escape; undefined for a trailing backslash.
function readSelectorEscape(selector: string, start: number): [string, number] | undefined {
  const hex = /^[\da-f]{1,6}/i.exec(selector.slice(start + 1, start + 7))?.[0];
  if (!hex) {
    const code = selector.codePointAt(start + 1);
    if (code === undefined) return;
    const character = String.fromCodePoint(code);
    return [character, start + 1 + character.length];
  }
  let end = start + 1 + hex.length;
  if (selector.startsWith("\r\n", end)) end += 2;
  else if (/^[ \t\n\r\f]/.test(selector.slice(end, end + 1))) end += 1;
  const code = Number.parseInt(hex, 16);
  return [code <= 0x10ffff && (code < 0xd800 || code > 0xdfff) ? String.fromCodePoint(code) : "�", end];
}

function skipSelectorComments(selector: string, index: number): number {
  while (selector.startsWith("/*", index)) {
    const end = selector.indexOf("*/", index + 2);
    index = end < 0 ? selector.length : end + 2;
  }
  return index;
}

// The pseudo-classes Chromium parses after `::part()`: those that read the
// element's own state rather than its place in the tree. Chromium also drops
// `:not()` holding a class or a type, and `:is()` / `:where()` would need their
// arguments read, so those three are left out.
const PART_PSEUDO_CLASSES = new Set([
  "active",
  "any-link",
  "autofill",
  "checked",
  "default",
  "defined",
  "dir",
  "disabled",
  "enabled",
  "focus",
  "focus-visible",
  "focus-within",
  "hover",
  "in-range",
  "indeterminate",
  "invalid",
  "lang",
  "link",
  "modal",
  "optional",
  "out-of-range",
  "placeholder-shown",
  "read-only",
  "read-write",
  "required",
  "target",
  "user-invalid",
  "user-valid",
  "valid",
  "visited",
]);

// The pseudo-elements a single colon also names.
const LEGACY_PSEUDO_ELEMENTS = new Set(["after", "before", "first-letter", "first-line"]);

// The pseudo-element a pseudo-class follows, from most to least lenient: after
// `::part()` only `PART_PSEUDO_CLASSES` may follow, and after `::slotted()` or
// any other pseudo-element Chromium drops every pseudo-class.
const AFTER_NONE = 0;
const AFTER_PART = 1;
const AFTER_OTHER = 2;

// Whether the `:lang()` argument from `index` is a list or holds a string:
// Selectors 4 has both, Chromium parses one identifier only.
function isLangListOrString(selector: string, start: number): boolean {
  let index = start;
  while (index < selector.length) {
    const character = selector[index];
    if (character === ")") return false;
    if (character === "," || character === '"' || character === "'") return true;
    if (character === "\\") {
      const escape = readSelectorEscape(selector, index);
      if (!escape) return false;
      index = escape[1];
    } else if (selector.startsWith("/*", index)) {
      index = skipSelectorComments(selector, index);
    } else {
      index++;
    }
  }
  return false;
}

const QUOTED_SELECTOR_STRING = /(["'])(?:\\[\s\S]|(?!\1)[^\\])*\1/y;

function closedStringEnd(selector: string, index: number): number {
  QUOTED_SELECTOR_STRING.lastIndex = index;
  return QUOTED_SELECTOR_STRING.test(selector) ? QUOTED_SELECTOR_STRING.lastIndex : index + 1;
}

// Whether `selector` holds an attribute selector with the `s` flag.
function hasCaseSensitiveAttribute(selector: string): boolean {
  let index = 0;
  while (index < selector.length) {
    const character = selector[index];
    if (character === "\\") {
      const escape = readSelectorEscape(selector, index);
      if (!escape) return false;
      index = escape[1];
    } else if (character === '"' || character === "'") {
      index = closedStringEnd(selector, index);
    } else if (selector.startsWith("/*", index)) {
      index = skipSelectorComments(selector, index);
    } else if (character === "[") {
      const attribute = consumeAttribute(selector, index);
      if (attribute?.caseSensitive) return true;
      index = attribute?.end ?? index + 1;
    } else {
      index++;
    }
  }
  return false;
}

// Whether `selector` names a pseudo outside the portable lists, or a pseudo-class
// Chromium drops after a pseudo-element (`::before:hover`, `::slotted(p):hover`
// and `::part(x):first-child` are valid Selectors 4; `::part(x):hover` is what it
// keeps). Reads escapes, strings and comments as `hasFragileVendorPseudo` does.
function hasUnportablePseudo(selector: string): boolean {
  let after = AFTER_NONE;
  // A `::part()` / `::slotted()` whose argument is still open, and the depth it
  // closes back to: `::slotted(p:hover)` is valid.
  let openArgument: [entered: number, depth: number] | undefined;
  let depth = 0;
  let index = 0;
  while (index < selector.length) {
    const character = selector[index];
    if (character === "(") {
      depth++;
      index++;
    } else if (character === ")") {
      depth = Math.max(depth - 1, 0);
      if (openArgument?.[1] === depth) {
        after = Math.max(after, openArgument[0]);
        openArgument = undefined;
      }
      index++;
    } else if (character === "\\") {
      const escape = readSelectorEscape(selector, index);
      if (!escape) return false;
      index = escape[1];
    } else if (character === '"' || character === "'") {
      index = closedStringEnd(selector, index);
    } else if (selector.startsWith("/*", index)) {
      index = skipSelectorComments(selector, index);
    } else if (character === ":") {
      index = skipSelectorComments(selector, index + 1);
      const element = selector[index] === ":";
      if (element) index = skipSelectorComments(selector, index + 1);
      let name = "";
      while (index < selector.length) {
        const unit = selector[index];
        if (unit === "\\") {
          const escape = readSelectorEscape(selector, index);
          if (!escape) break;
          name += escape[0].toLowerCase();
          index = escape[1];
        } else if (/^[\w-]$/.test(unit)) {
          name += unit.toLowerCase();
          index++;
        } else if (unit.charCodeAt(0) >= 0x80) {
          name += unit;
          index++;
        } else {
          break;
        }
      }
      if (name && !(element ? PORTABLE_PSEUDO_ELEMENTS : PORTABLE_PSEUDO_CLASSES).has(name)) return true;
      if (!element && name === "lang" && selector[index] === "(" && isLangListOrString(selector, index + 1)) return true;
      if (element || LEGACY_PSEUDO_ELEMENTS.has(name)) {
        const entered = name === "part" ? AFTER_PART : AFTER_OTHER;
        if ((name === "part" || name === "slotted") && selector[index] === "(") openArgument = [entered, depth];
        else after = Math.max(after, entered);
      } else if (name && (after === AFTER_OTHER || (after === AFTER_PART && !PART_PSEUDO_CLASSES.has(name)))) {
        return true;
      }
    } else {
      index++;
    }
  }
  return false;
}

// A selector that must not share a rule: a vendor pseudo, a name outside the
// portable lists, or a form of a portable name that Chromium does not parse.
export function hasFragileSelector(selector: string): boolean {
  return (selector.includes(":") && (hasFragileVendorPseudo(selector) || hasUnportablePseudo(selector))) || (selector.includes("[") && hasCaseSensitiveAttribute(selector));
}
