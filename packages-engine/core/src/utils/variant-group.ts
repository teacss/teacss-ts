import { ownArrayValues } from "../array-internal";
import { BoundedMap } from "../bounded-cache";
import { splitClassTokens } from "../literal";
import { appendOwnArrayValue as appendOwn, type BracketRange, isHostStringArrayStart } from "../literal-internal";
import type { HighlightAnnotation, MagicStringLike } from "../types";
import { escapeRegExp } from "./escape";
import { notNull } from "./helpers";

const regexCache = new BoundedMap<string, RegExp>(256, undefined, true);

function snapshotStrings(values: string[]): string[] {
  return [...ownArrayValues(values)];
}

function endsWithSeparator(input: string, end: number, separators: string[]): boolean {
  return separators.some((separator) => end >= separator.length && input.slice(end - separator.length, end) === separator);
}

/** Whether the prefix run ending at `start` follows a group's `sep(`, as in `a:(b`. */
function followsVariantGroupOpening(input: string, start: number, separators: string[]): boolean {
  let index = start;
  while (index > 0 && /[\w$-]/.test(input[index - 1])) index--;
  while (index > 0 && /\s/.test(input[index - 1])) index--;
  if (index === 0 || input[index - 1] !== "(") return false;
  return endsWithSeparator(input, index - 1, separators);
}

/** `input.slice(start + 1, end)` holds only JS strings and commas, at least one string. */
function holdsOnlyStrings(input: string, start: number, end: number): boolean {
  let hasString = false;
  let requiresComma = false;
  for (let index = start + 1; index < end; ) {
    const char = input[index];
    if (/\s/.test(char)) {
      index++;
    } else if (char === ",") {
      requiresComma = false;
      index++;
    } else if (char === '"' || char === "'" || char === "`") {
      if (requiresComma) return false;
      hasString = true;
      requiresComma = true;
      for (index++; index < end; ) {
        if (input[index] === char) {
          index++;
          break;
        }
        index += input[index] === "\\" ? 2 : 1;
      }
    } else {
      return false;
    }
  }
  return hasString;
}

/**
 * Brackets that hold no group: ranges masked whole, and barrier `[`s masked alone so a group
 * prefix cannot run through them. Quotes are tracked inside and outside brackets. A bracket after
 * `@`, `:` or a separator is an attached value and is masked whole, as is any bracket holding an
 * attached value or a group opened inside another group's body. A quoted value of an object key
 * is a host string array, and so is a bracket holding only strings.
 */
function scanSourceBrackets(input: string, separators: string[]): { barrierStarts: Set<number>; ranges: BracketRange[] } {
  const barrierStarts = new Set<number>();
  const ranges: BracketRange[] = [];
  type Frame = { containsCandidate: boolean; hostStringArray: boolean; parentQuote: string | undefined; start: number };
  const frames: Frame[] = [];
  let quote: string | undefined;

  const lastFrameIndex = (parentQuote: string | undefined) => {
    for (let index = frames.length - 1; index >= 0; index--) {
      if (frames[index].parentQuote === parentQuote) return index;
    }
    return -1;
  };
  const markLastFrame = (parentQuote: string | undefined) => {
    const index = lastFrameIndex(parentQuote);
    if (index !== -1) frames[index].containsCandidate = true;
  };

  for (let index = 0; index < input.length; index++) {
    const char = input[index];
    if (char === "\\") {
      index++;
    } else if (quote) {
      if (char === quote) quote = undefined;
      else if (char === "[") appendOwn(frames, { containsCandidate: false, hostStringArray: false, parentQuote: quote, start: index });
      else if (char === "]") {
        const frame = lastFrameIndex(quote);
        if (frame !== -1) frames.splice(frame, 1);
      } else if (char === "(" && followsVariantGroupOpening(input, index, separators)) markLastFrame(quote);
    } else if (char === '"' || char === "'" || char === "`") {
      quote = char;
    } else if (char === "[") {
      let attached = false;
      let hostStringArray = false;
      if (input[index - 1] === "@") attached = true;
      else if (input[index - 1] === ":") {
        // A quoted value of an object key is a host string array, unless the key is a token in a
        // group body (`a:(key:["…"])`); any other `:[` is a bracket value.
        hostStringArray = isHostStringArrayStart(input, index) && !followsVariantGroupOpening(input, index - 1, separators);
        attached = !hostStringArray;
      } else attached = endsWithSeparator(input, index, separators);
      if (hostStringArray) barrierStarts.add(index);
      appendOwn(frames, { containsCandidate: attached, hostStringArray, parentQuote: undefined, start: index });
    } else if (char === "]") {
      const frameIndex = lastFrameIndex(undefined);
      if (frameIndex === -1) continue;
      const [frame] = frames.splice(frameIndex, 1);
      if (frame.containsCandidate && !frame.hostStringArray) {
        appendOwn(ranges, { start: frame.start, end: index + 1 });
        markLastFrame(undefined);
      } else if (holdsOnlyStrings(input, frame.start, index)) barrierStarts.add(frame.start);
    } else if (char === "(" && followsVariantGroupOpening(input, index, separators)) {
      markLastFrame(undefined);
    }
  }
  for (const frame of frames) {
    if (frame.containsCandidate || frame.parentQuote !== undefined) barrierStarts.add(frame.start);
  }
  const outermost: BracketRange[] = [];
  for (const range of ranges.sort((left, right) => left.start - right.start || right.end - left.end)) {
    if (!outermost.length || range.start >= outermost.at(-1)!.end) appendOwn(outermost, range);
  }
  return { barrierStarts, ranges: outermost };
}

function maskBracketLiterals(input: string, separators: string[]): string {
  const { barrierStarts, ranges } = scanSourceBrackets(input, separators);
  if (ranges.length === 0 && barrierStarts.size === 0) return input;
  const masked = input.split("");
  for (const start of barrierStarts) masked[start] = "$";
  for (const range of ranges) {
    for (let index = range.start + 1; index < range.end - 1; index++) masked[index] = "$";
  }
  return masked.join("");
}

function getRegexClassGroup(separators: string[]): RegExp {
  const key = JSON.stringify(separators);
  const matcher = regexCache.getOrInsertComputed(key, () => {
    const separatorSource = [...separators]
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join("|");
    const bracketSource = "\\[[^\\]]*?\\]";
    return separatorSource ? new RegExp(`((?:[!@*<~\\w+:_-]|${bracketSource})+?)(${separatorSource})\\(((?:[~!@<>\\w\\s:/\\\\,%#.$?-]|${bracketSource})+?)\\)(?!\\s*?=>)`, "gm") : new RegExp("(?!)", "gm");
  });
  matcher.lastIndex = 0;
  return matcher;
}

export function makeRegexClassGroup(separators = ["-", ":"]) {
  const cached = getRegexClassGroup(snapshotStrings(separators));
  return new RegExp(cached.source, cached.flags);
}

interface VariantGroup {
  length: number;
  items: HighlightAnnotation[];
}

const PREFIX_UNIT = 1;
const BODY_UNIT = 2;
/** The ASCII characters a group prefix or body may hold, as flags. */
const asciiUnits = new Uint8Array(128);
for (let code = 0; code < 128; code++) {
  const char = String.fromCharCode(code);
  if (/[\w!@*<~+:-]/.test(char)) asciiUnits[code] |= PREFIX_UNIT;
  if (/[\w~!@<>:/\\,%#.$?\t\n\v\f\r -]/.test(char)) asciiUnits[code] |= BODY_UNIT;
}
// Group bodies read whitespace as Rust's `char::is_whitespace` does, as teacss-rs reads them.
const bodyNonAsciiWhitespaceRE = /[\x85\xa0\u{1680}\u{2000}-\u{200a}\u{2028}\u{2029}\u{202f}\u{205f}\u{3000}]/u;

/** For each `[` of `text`, the index after the `]` that balances it, or -1. */
function bracketClosers(text: string): Int32Array {
  const closers = new Int32Array(text.length).fill(-1);
  const open: number[] = [];
  for (let index = 0; index < text.length; index++) {
    if (text[index] === "[") appendOwn(open, index);
    else if (text[index] === "]" && open.length) closers[open.pop()!] = index + 1;
  }
  return closers;
}

/** The end of the unit at `at`: a balanced `[…]`, or one character the unit allows. */
function unitEnd(masked: string, closers: Int32Array, at: number, body: boolean): number | undefined {
  const code = masked.charCodeAt(at);
  if (Number.isNaN(code)) return;
  if (code === 91) return closers[at] === -1 ? undefined : closers[at];
  if (code < 128) return asciiUnits[code] & (body ? BODY_UNIT : PREFIX_UNIT) ? at + 1 : undefined;
  if (body && bodyNonAsciiWhitespaceRE.test(masked[at])) return at + 1;
}

/** The `)` closing a non-empty body that starts at `open`, unless an arrow `=>` follows it. */
function groupBodyEnd(masked: string, closers: Int32Array, open: number): number | undefined {
  for (let index = open; index < masked.length; ) {
    if (masked[index] === ")") {
      let rest = index + 1;
      while (" \t\n\f\r".includes(masked[rest] ?? "x")) rest++;
      return index > open && !masked.startsWith("=>", rest) ? index : undefined;
    }
    const next = unitEnd(masked, closers, index, true);
    if (next === undefined) return;
    index = next;
  }
}

/** The first separator, longest first, that opens a group at `at`, and the group's `)`. */
function groupOpening(content: string, masked: string, closers: Int32Array, separators: string[], at: number): [separator: string, bodyEnd: number] | undefined {
  for (const separator of separators) {
    const open = at + separator.length;
    // The separator is read from the source too: masking writes `$`, which may itself be a separator.
    if (!masked.startsWith(separator, at) || !content.startsWith(separator, at) || masked[open] !== "(") continue;
    const bodyEnd = groupBodyEnd(masked, closers, open + 1);
    if (bodyEnd !== undefined) return [separator, bodyEnd];
  }
}

/**
 * Take the groups an earlier pass left inside `text`, which starts at `offset`. A group's
 * placeholder holds no whitespace and balanced brackets, so it lies within one token or prefix.
 */
function takeNestedGroups(groupsByOffset: Map<number, VariantGroup>, text: string, offset: number): Array<[number, VariantGroup]> {
  const nested: Array<[number, VariantGroup]> = [];
  for (let index = 0; index < text.length; index++) {
    if (text[index] !== "$") continue;
    const group = groupsByOffset.get(offset + index);
    if (!group) continue;
    groupsByOffset.delete(offset + index);
    appendOwn(nested, [offset + index, group]);
    index += group.length - 1;
  }
  return nested;
}

/** `text`, which starts at `offset`, with each nested group replaced by its class names. */
function expandInPlace(text: string, offset: number, nested: Array<[number, VariantGroup]>): string {
  let expanded = "";
  let previousEnd = 0;
  for (const [groupOffset, group] of nested) {
    expanded += text.slice(previousEnd, groupOffset - offset);
    expanded += group.items.map((item) => item.className).join(" ");
    previousEnd = groupOffset - offset + group.length;
  }
  return expanded + text.slice(previousEnd);
}

/**
 * A token that starts with a group stands for that group alone. A group later in the token is
 * replaced by its expansion, and the token is split again, as if the inner group expanded first.
 */
function tokenItems(token: string, offset: number, nested: Array<[number, VariantGroup]>): HighlightAnnotation[] {
  if (nested[0]?.[0] === offset) return nested[0][1].items;
  return splitClassTokens(expandInPlace(token, offset, nested)).map((className) => ({ offset, length: token.length, className }));
}

export function parseVariantGroup(str: string | MagicStringLike, separators = ["-", ":"], depth = 5) {
  const stableSeparators = snapshotStrings(separators);
  const separatorsLongestFirst = [...stableSeparators].sort((a, b) => b.length - a.length);
  let hasChanged = false;
  const source = typeof str === "string" ? str : str.original;
  let content = source;
  const prefixes = new Set<string>();
  const groupsByOffset = new Map<number, VariantGroup>();

  if (depth > 0 && stableSeparators.join("") && content.includes("(")) {
    let masked = maskBracketLiterals(content, stableSeparators);
    let changedThisPass: boolean;
    if (stableSeparators.some((separator) => masked.includes(`${separator}(`))) {
      do {
        changedThisPass = false;
        let nextContent = "";
        let previousEnd = 0;
        const closers = bracketClosers(masked);
        // `fails[p]`: no group opens along the prefix chain from `p`. Every start reaching `p`
        // continues the same chain, so it reads the answer instead of rescanning.
        const fails = new Uint8Array(masked.length + 1);
        const chain: number[] = [];

        for (let start = 0; start < masked.length; ) {
          let prefixEnd = unitEnd(masked, closers, start, false);
          let opening: [string, number] | undefined;
          chain.length = 0;
          while (prefixEnd !== undefined && !fails[prefixEnd]) {
            opening = groupOpening(content, masked, closers, separatorsLongestFirst, prefixEnd);
            if (opening) break;
            appendOwn(chain, prefixEnd);
            prefixEnd = unitEnd(masked, closers, prefixEnd, false);
          }
          if (!opening || prefixEnd === undefined) {
            for (const position of chain) fails[position] = 1;
            start++;
            continue;
          }

          const [sep, bodyEnd] = opening;
          hasChanged = true;
          changedThisPass = true;
          const pre = expandInPlace(content.slice(start, prefixEnd), start, takeNestedGroups(groupsByOffset, content.slice(start, prefixEnd), start));
          prefixes.add(pre + sep);
          const bodyOffset = prefixEnd + sep.length + 1;
          const body = content.slice(bodyOffset, bodyEnd);
          const end = bodyEnd + 1;
          const group: VariantGroup = { length: end - start, items: [] };

          let itemSearchOffset = 0;
          for (const className of splitClassTokens(body)) {
            const relativeItemOffset = body.indexOf(className, itemSearchOffset);
            const itemOffset = bodyOffset + relativeItemOffset;
            itemSearchOffset = relativeItemOffset + className.length;
            // Inner groups leave the lookup here, so no two recorded groups overlap.
            const nested = takeNestedGroups(groupsByOffset, className, itemOffset);
            const innerItems = nested.length ? tokenItems(className, itemOffset, nested) : [{ offset: itemOffset, length: className.length, className }];
            for (const item of innerItems) {
              item.className = item.className === "~" ? (sep === ":" ? `${pre}${sep}~` : pre) : item.className.replace(/^(!?)(.*)/, (_match, important, body) => `${important}${pre}${sep}${body}`);
              appendOwn(group.items, item);
            }
          }
          groupsByOffset.set(start, group);
          // The replacement string just needs to be the same length (so it doesn't mess up offsets)
          // and not contain any grouping/separator characters (so any outer groups will match on
          // the next pass). The final value of `content` won't be used; we construct the final result
          // below using groupsByOffset.
          nextContent += content.slice(previousEnd, start);
          nextContent += "$".repeat(end - start);
          previousEnd = end;
          start = end;
        }
        if (changedThisPass) content = nextContent + content.slice(previousEnd);
        depth -= 1;
        if (changedThisPass && depth) masked = maskBracketLiterals(content, stableSeparators);
      } while (changedThisPass && depth);
    }
  }

  const orderedGroups = [...groupsByOffset].sort(([left], [right]) => left - right);
  let expanded: MagicStringLike | string;

  if (typeof str === "string") {
    expanded = "";
    let prevOffset = 0;
    for (const [offset, group] of orderedGroups) {
      expanded += str.slice(prevOffset, offset);
      expanded += group.items.map((item) => item.className).join(" ");
      prevOffset = offset + group.length;
    }
    expanded += str.slice(prevOffset);
  } else {
    expanded = str;
    // Validate every range before writing: a conflict in a later group must
    // not leave earlier groups partially expanded in the caller's buffer.
    for (const [offset, group] of orderedGroups) {
      const end = offset + group.length;
      if (expanded.slice(offset, end) !== source.slice(offset, end)) {
        throw new Error("Cannot expand a variant group that overlaps an existing MagicString edit");
      }
    }
    for (const [offset, group] of orderedGroups) {
      expanded.overwrite(offset, offset + group.length, group.items.map((item) => item.className).join(" "));
    }
  }

  return {
    prefixes: Array.from(prefixes),
    hasChanged,
    groupsByOffset: new Map(orderedGroups),
    // Computed lazily because MagicStringLike's toString does a lot of work
    get expanded() {
      return expanded.toString();
    },
  };
}

export function collapseVariantGroup(str: string, prefixes: string[]): string {
  const collection = new Map<string, string[]>();

  const sortedPrefix = snapshotStrings(prefixes).sort((a, b) => b.length - a.length);

  const collapsed = splitClassTokens(str)
    .map((part) => {
      const prefix = sortedPrefix.find((prefix) => part.startsWith(prefix));
      if (!prefix) return part;

      const body = part.slice(prefix.length);
      if (collection.has(prefix)) {
        appendOwn(collection.get(prefix)!, body);
        return null;
      } else {
        const items = [body];
        collection.set(prefix, items);
        return {
          prefix,
          items,
        };
      }
    })
    .filter(notNull)
    .map((i) => {
      if (typeof i === "string") return i;
      return `${i.prefix}(${i.items.join(" ")})`;
    })
    .join(" ");

  if (!collapsed) return str ? " " : "";
  return `${/^\s/.test(str) ? " " : ""}${collapsed}${/\s$/.test(str) ? " " : ""}`;
}

export function expandVariantGroup(str: string, separators?: string[], depth?: number): string;
export function expandVariantGroup(str: MagicStringLike, separators?: string[], depth?: number): MagicStringLike;
export function expandVariantGroup(str: string | MagicStringLike, separators = ["-", ":"], depth = 5) {
  const res = parseVariantGroup(str, separators, depth);
  return typeof str === "string" ? res.expanded : str;
}
