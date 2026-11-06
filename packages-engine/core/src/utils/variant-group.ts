import { ownArrayValues } from "../array-internal";
import { BoundedMap } from "../bounded-cache";
import { splitClassTokens } from "../literal";
import { appendOwnArrayValue as appendOwn, type BracketRange, isHostStringArrayStart, isHostStringArrayValue } from "../literal-internal";
import type { HighlightAnnotation, MagicStringLike } from "../types";
import { escapeRegExp } from "./escape";
import { notNull } from "./helpers";

const regexCache = new BoundedMap<string, RegExp>(256, undefined, true);

function snapshotStrings(values: string[]): string[] {
  return [...ownArrayValues(values)];
}

function startsWithSeparator(input: string, offset: number, separators: string[]): boolean {
  return separators.some((separator) => input.startsWith(separator, offset));
}

function followsVariantGroupOpening(input: string, start: number, separators: string[]): boolean {
  let prefixStart = start - 1;
  while (prefixStart > 0 && /[\w$-]/.test(input[prefixStart - 1])) prefixStart--;
  let opening = prefixStart - 1;
  while (opening >= 0 && /\s/.test(input[opening])) opening--;
  if (input[opening] !== "(") return false;
  return separators.some((separator) => input.slice(opening - separator.length, opening) === separator);
}

function startsStringArray(input: string, start: number): boolean {
  let index = start + 1;
  while (/\s/.test(input[index] ?? "")) index++;
  return input[index] === '"' || input[index] === "'" || input[index] === "`";
}

function scanSourceBrackets(input: string, separators: string[]): { barrierStarts: Set<number>; ranges: BracketRange[] } {
  const barrierStarts = new Set<number>();
  const ranges: BracketRange[] = [];
  type BracketFrame = { containsCandidate: boolean; start: number };
  type Quote = { bracketStarts: BracketFrame[]; character: string };
  const stack: Array<BracketFrame & { parentQuote: Quote | undefined }> = [];
  const quoteStates: Quote[] = [];
  let quote: Quote | undefined;

  const markParentCandidate = () => {
    const quotedParent = quote?.bracketStarts.at(-1);
    if (quotedParent) quotedParent.containsCandidate = true;
    else {
      const parent = stack.at(-1);
      if (parent) parent.containsCandidate = true;
    }
  };

  for (let index = 0; index < input.length; index++) {
    const char = input[index];
    const attachedStart = char === "[" && (input[index - 1] === ":" || input[index - 1] === "@");
    if (attachedStart || (char === "[" && !quote)) {
      const hostStringArrayStart = startsStringArray(input, index) && (!attachedStart || (isHostStringArrayStart(input, index) && !followsVariantGroupOpening(input, index, separators)));
      if (hostStringArrayStart) barrierStarts.add(index);
      appendOwn(stack, { containsCandidate: false, parentQuote: quote, start: index });
      quote = undefined;
      continue;
    }
    if (stack.length === 0) continue;
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote.character) {
        if (quote.bracketStarts.some((frame) => frame.containsCandidate)) {
          for (const frame of quote.bracketStarts) {
            if (frame.containsCandidate) barrierStarts.add(frame.start);
          }
          const parent = stack.at(-1);
          if (parent) parent.containsCandidate = true;
        }
        quote = undefined;
      } else if (char === "[") appendOwn(quote.bracketStarts, { containsCandidate: false, start: index });
      else if (char === "]") {
        const frame = quote.bracketStarts.pop();
        if (frame && startsWithSeparator(input, index + 1, separators)) {
          appendOwn(ranges, { start: frame.start, end: index + 1 });
          barrierStarts.delete(frame.start);
          markParentCandidate();
        } else if (frame?.containsCandidate) {
          barrierStarts.add(frame.start);
          markParentCandidate();
        }
      }
    } else if (char === '"' || char === "'" || char === "`") {
      quote = { bracketStarts: [], character: char };
      appendOwn(quoteStates, quote);
    } else if (char === "\\") {
      index++;
    } else if (char === "]") {
      const frame = stack.pop()!;
      const start = frame.start;
      const end = index + 1;
      const hostStringArray = barrierStarts.has(start) || (isHostStringArrayValue(input, start, end) && !followsVariantGroupOpening(input, start, separators));
      const candidate = (input[start - 1] === ":" || input[start - 1] === "@" || startsWithSeparator(input, end, separators)) && !hostStringArray;
      if (candidate) {
        appendOwn(ranges, { start, end });
        barrierStarts.delete(start);
      } else if (frame.containsCandidate) barrierStarts.add(start);
      quote = frame.parentQuote;
      if (candidate || frame.containsCandidate) markParentCandidate();
    }
  }
  for (const frame of stack) {
    if (frame.containsCandidate) barrierStarts.add(frame.start);
  }
  for (const state of quoteStates) {
    for (const frame of state.bracketStarts) {
      if (frame.containsCandidate) barrierStarts.add(frame.start);
    }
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

/**
 * Take the groups an earlier pass left inside one token of an outer group's body. A group's
 * placeholder holds no whitespace, so it lies within a single token.
 */
function takeNestedGroups(groupsByOffset: Map<number, VariantGroup>, token: string, offset: number): Array<[number, VariantGroup]> {
  const nested: Array<[number, VariantGroup]> = [];
  for (let index = 0; index < token.length; index++) {
    if (token[index] !== "$") continue;
    const group = groupsByOffset.get(offset + index);
    if (!group) continue;
    groupsByOffset.delete(offset + index);
    appendOwn(nested, [offset + index, group]);
    index += group.length - 1;
  }
  return nested;
}

/**
 * A token that starts with a group stands for that group alone. A group later in the token is
 * replaced by its expansion, and the token is split again, as if the inner group expanded first.
 */
function tokenItems(token: string, offset: number, nested: Array<[number, VariantGroup]>): HighlightAnnotation[] {
  if (nested[0]?.[0] === offset) return nested[0][1].items;
  let expanded = "";
  let previousEnd = 0;
  for (const [groupOffset, group] of nested) {
    expanded += token.slice(previousEnd, groupOffset - offset);
    expanded += group.items.map((item) => item.className).join(" ");
    previousEnd = groupOffset - offset + group.length;
  }
  expanded += token.slice(previousEnd);
  return splitClassTokens(expanded).map((className) => ({ offset, length: token.length, className }));
}

export function parseVariantGroup(str: string | MagicStringLike, separators = ["-", ":"], depth = 5) {
  const stableSeparators = snapshotStrings(separators);
  const regexClassGroup = getRegexClassGroup(stableSeparators);
  let hasChanged = false;
  const source = typeof str === "string" ? str : str.original;
  let content = source;
  const prefixes = new Set<string>();
  const groupsByOffset = new Map<number, VariantGroup>();

  if (depth > 0) {
    let masked = maskBracketLiterals(content, stableSeparators);
    let changedThisPass: boolean;
    if (stableSeparators.some((separator) => masked.includes(`${separator}(`))) {
      do {
        changedThisPass = false;
        let nextContent = "";
        let previousEnd = 0;
        regexClassGroup.lastIndex = 0;
        let match: RegExpExecArray | null;

        while ((match = regexClassGroup.exec(masked))) {
          const groupOffset = match.index;
          const [maskedFrom, maskedPre, sep, maskedBody] = match;

          hasChanged = true;
          changedThisPass = true;
          const groupLength = maskedFrom.length;
          const pre = content.slice(groupOffset, groupOffset + maskedPre.length);
          prefixes.add(pre + sep);
          const bodyOffset = groupOffset + pre.length + sep.length + 1;
          const body = content.slice(bodyOffset, bodyOffset + maskedBody.length);
          const group: VariantGroup = { length: groupLength, items: [] };
          groupsByOffset.set(groupOffset, group);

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
          // The replacement string just needs to be the same length (so it doesn't mess up offsets)
          // and not contain any grouping/separator characters (so any outer groups will match on
          // the next pass). The final value of `content` won't be used; we construct the final result
          // below using groupsByOffset.
          nextContent += content.slice(previousEnd, groupOffset);
          nextContent += "$".repeat(groupLength);
          previousEnd = groupOffset + groupLength;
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
