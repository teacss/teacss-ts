import type { ExtractorContext, HighlightAnnotation, TeacssGenerator } from "@teacss/core";
import { escapeRegExp, isAttributifySelector, splitWithVariantGroupRE } from "@teacss/core";
import MagicString from "magic-string";

export const quotedArbitraryValuesRE = /(?:[\w&:[\]-]|\[\S{1,64}=\S{1,64}\]){1,64}\[\\?['"]?\S{0,64}?['"]\]\]?[\w:@-]{0,64}/g;

export const arbitraryPropertyRE = /\[(\\\W|[\w-]){1,64}:[^\s:]{0,64}?("\S{1,64}?"|'\S{1,64}?'|`\S{1,64}?`|[^\s:]{1,64}?)[^\s:]{0,64}?\)?\]/g;

export async function isPug(generator: TeacssGenerator, code: string, id = "") {
  const pugExtractor = generator.config.extractors?.find((e) => e.name === "pug");
  if (!pugExtractor) return { pug: false, code: "" };

  const ctx = { code, id } as ExtractorContext;
  await pugExtractor.extract?.(ctx);
  const extractResult = ctx.code.startsWith(code) ? ctx.code.substring(code.length + 2) : ctx.code;
  return ctx.code !== code ? { pug: true, code: extractResult } : { pug: false, code: "" };
}

export function getPlainClassMatchedPositionsForPug(codeSplit: string, matchedPlain: Set<string>, start: number) {
  const result: [number, number, string][] = [];
  matchedPlain.forEach((plainClassName) => {
    // normal case: match for 'p1'
    // end with EOL : div.p1
    // end with . : div.p1.ma
    // end with # : div.p1#id
    // end with = : div.p1= content
    // end with space : div.p1 content
    // end with ( :  div.p1(text="red")

    // complex case: match for scale:100@hover
    // such as [div.scale:100@hover] will not be parsed correctly by pug
    // should use [div(class='scale:100@hover')]

    // combine both cases will be 2 syntax
    // div.p1(class='scale:100@hover')
    // div(class='scale:100@hover p1') -> p1 should be parsing as well
    if (plainClassName.includes(":")) {
      if (plainClassName === codeSplit) result.push([start, start + plainClassName.length, plainClassName]);
    } else {
      const regex = new RegExp(`\\.(${escapeRegExp(plainClassName)})(?=[.#=\\s(]|$)`);
      const match = regex.exec(codeSplit);
      if (match) {
        // keep [.] not include -> .p1 will only show underline on [p1]
        result.push([start + match.index + 1, start + match.index + plainClassName.length + 1, plainClassName]);
      } else {
        // div(class='scale:100@hover p1') -> parsing p1
        // this will only be triggered if normal case fails
        if (plainClassName === codeSplit) result.push([start, start + plainClassName.length, plainClassName]);
      }
    }
  });

  return result;
}

function matchAll(regex: RegExp, code: string): IterableIterator<RegExpMatchArray> {
  const flags = regex.flags.includes("g") ? regex.flags : `${regex.flags}g`;
  return code.matchAll(new RegExp(regex.source, flags));
}

function maskRanges(code: string, ranges: readonly (readonly [number, number])[]): string {
  const normalized = ranges
    .map(([start, end]) => [Math.max(0, start), Math.min(code.length, end)] as const)
    .filter(([start, end]) => end > start)
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (!normalized.length) return code;

  const merged: [number, number][] = [];
  for (const [start, end] of normalized) {
    const previous = merged.at(-1);
    if (previous && start <= previous[1]) previous[1] = Math.max(previous[1], end);
    else merged.push([start, end]);
  }

  const chunks: string[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    chunks.push(code.slice(cursor, start), " ".repeat(end - start));
    cursor = end;
  }
  chunks.push(code.slice(cursor));
  return chunks.join("");
}

interface RangeIndex {
  starts: number[];
  maxEnds: number[];
}

function indexRanges(ranges: readonly (readonly [number, number])[]): RangeIndex {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const starts: number[] = [];
  const maxEnds: number[] = [];
  let maxEnd = -1;

  for (const [start, end] of sorted) {
    starts.push(start);
    maxEnd = Math.max(maxEnd, end);
    maxEnds.push(maxEnd);
  }
  return { starts, maxEnds };
}

function containsRange(index: RangeIndex, start: number, end: number): boolean {
  let low = 0;
  let high = index.starts.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (index.starts[middle] <= start) low = middle + 1;
    else high = middle;
  }
  return low > 0 && index.maxEnds[low - 1] >= end;
}

interface LiteralTrieNode {
  children: Map<string, LiteralTrieNode>;
  value?: string;
}

function isLiteralBoundary(character: string | undefined): boolean {
  return character === undefined || /[\s'"`;<>]/.test(character);
}

/** Find every boundary-delimited literal in one source pass. */
function findLiteralPositions(code: string, literals: ReadonlySet<string>): (readonly [number, number, string])[] {
  if (!literals.size) return [];

  const root: LiteralTrieNode = { children: new Map() };
  for (const literal of literals) {
    let node = root;
    for (let index = 0; index < literal.length; index++) {
      const character = literal[index];
      let child = node.children.get(character);
      if (!child) {
        child = { children: new Map() };
        node.children.set(character, child);
      }
      node = child;
    }
    node.value = literal;
  }

  const positions: (readonly [number, number, string])[] = [];
  for (let start = 0; start < code.length; start++) {
    if (!isLiteralBoundary(code[start - 1])) continue;

    let node = root;
    for (let end = start; end < code.length; end++) {
      const child = node.children.get(code[end]);
      if (!child) break;
      node = child;

      if (node.value && isLiteralBoundary(code[end + 1])) positions.push([start, end + 1, node.value]);
    }
  }
  return positions;
}

function findClosingQuote(code: string, open: number, quote: string): number {
  for (let i = open + 1; i < code.length; i++) {
    if (code[i] === "\\") i++;
    else if (code[i] === quote) return i;
  }
  return -1;
}

function findAttributifyValuePositions(code: string, name: string, value: string): number[] {
  if (!value) return [];

  const positions: number[] = [];
  const attribute = new RegExp(`(^|[^\\w:-])${escapeRegExp(name)}\\s*=\\s*(['"])`, "g");
  for (const match of code.matchAll(attribute)) {
    const open = match.index! + match[0].length - 1;
    const close = findClosingQuote(code, open, match[2]);
    if (close < 0) continue;

    for (let index = code.indexOf(value, open + 1); index >= 0 && index + value.length <= close; index = code.indexOf(value, index + value.length)) {
      const before = index === open + 1 || /\s/.test(code[index - 1]);
      const after = index + value.length === close || /\s/.test(code[index + value.length]);
      if (before && after) positions.push(index);
    }
  }
  return positions;
}

export interface GetMatchedPositionsOptions {
  isPug?: boolean;
  /**
   * Absolute source ranges to blank before matching. Used for host-language
   * comments, where a TeaCSS-looking token is documentation rather than syntax.
   */
  excludeRanges?: [number, number][];
  /**
   * Regex to only limit the matched positions for certain code
   */
  includeRegex?: RegExp[];
  /**
   * Regex to exclude the matched positions for certain code, excludeRegex has higher priority than includeRegex
   */
  excludeRegex?: RegExp[];
}

function findGroupEnd(code: string, open: number): number {
  let paren = 0;
  let bracket = 0;
  let sawGroupSyntax = false;
  for (let i = open + 1; i < code.length; i++) {
    const ch = code[i];
    if (ch === "(") {
      if (paren === 0 && bracket === 0 && !sawGroupSyntax) return -1;
      paren++;
    } else if (ch === ")") {
      if (paren > 0) paren--;
    } else if (ch === "[") bracket++;
    else if (ch === "]") {
      if (bracket > 0) bracket--;
    } else if ((ch === ":" || ch === ";") && paren === 0 && bracket === 0) {
      sawGroupSyntax = true;
    } else if (ch === "}" && paren === 0 && bracket === 0) {
      return i;
    }
  }
  return -1;
}

function readGroupSuffix(code: string, from: number): { suffix: string; end: number } {
  let i = from;
  if (code[i] === "!") i++;

  if (code[i] !== "@") return { suffix: code.slice(from, i), end: i };

  let paren = 0;
  let bracket = 0;
  for (; i < code.length; i++) {
    const ch = code[i];
    if (ch === "(") paren++;
    else if (ch === ")") {
      if (paren > 0) paren--;
    } else if (ch === "[") bracket++;
    else if (ch === "]") {
      if (bracket > 0) bracket--;
    } else if ((/\s/.test(ch) || ch === '"' || ch === "'" || ch === "`" || ch === "{" || ch === "}") && paren === 0 && bracket === 0) {
      break;
    }
  }
  return { suffix: code.slice(from, i), end: i };
}

function splitGroupDeclarations(body: string): string[] {
  const declarations: string[] = [];
  let paren = 0;
  let bracket = 0;
  let start = 0;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === "(") paren++;
    else if (ch === ")") {
      if (paren > 0) paren--;
    } else if (ch === "[") bracket++;
    else if (ch === "]") {
      if (bracket > 0) bracket--;
    } else if (ch === ";" && paren === 0 && bracket === 0) {
      declarations.push(body.slice(start, i).trim());
      start = i + 1;
    }
  }
  declarations.push(body.slice(start).trim());
  return declarations.filter(Boolean);
}

function getMatchedVariantGroup(code: string, open: number, plain: ReadonlySet<string>): readonly [number, number, string] | null {
  const close = findGroupEnd(code, open);
  if (close < 0) return null;

  const body = code.slice(open + 1, close);
  const declarations = splitGroupDeclarations(body);
  if (!declarations.length) return null;

  const { suffix, end } = readGroupSuffix(code, close + 1);
  if (!declarations.every((decl) => plain.has(decl) || plain.has(`${decl}${suffix}`))) return null;

  return [open, end, code.slice(open, end)] as const;
}

export function getMatchedPositions(code: string, matched: string[], extraAnnotations: HighlightAnnotation[] = [], options: GetMatchedPositionsOptions = {}) {
  const result: (readonly [start: number, end: number, text: string])[] = [];
  const attributify: RegExpMatchArray[] = [];
  const plain = new Set<string>();
  const literalFallbacks = new Set<string>();

  const includeRanges: [number, number][] = [];

  if (options.excludeRanges) code = maskRanges(code, options.excludeRanges);

  if (options.excludeRegex) {
    for (const regex of options.excludeRegex) {
      const ranges = Array.from(matchAll(regex, code), (match) => [match.index!, match.index! + match[0].length] as const);
      code = maskRanges(code, ranges);
    }
  }

  if (options.includeRegex) {
    for (const regex of options.includeRegex) {
      for (const match of matchAll(regex, code)) includeRanges.push([match.index!, match.index! + match[0].length]);
    }
  } else {
    includeRanges.push([0, code.length]);
  }
  const includeRangeIndex = indexRanges(includeRanges);

  Array.from(matched).forEach((v) => {
    const match = isAttributifySelector(v);
    if (!match) {
      if (/[><()]|\[\\?['"`]/.test(v)) literalFallbacks.add(v);
      plain.add(v);
    } else if (!match[2]) {
      if (/[><()]|\[\\?['"`]/.test(match[1])) literalFallbacks.add(match[1]);
      plain.add(match[1]);
    } else {
      attributify.push(match);
    }
  });

  // Highlight tokens the variant-group splitter would break apart: those with
  // `> <` combinators or `()` at-rule conditions (e.g. `@media(min-width:600px)`).
  // The split discards their boundary punctuation, so the whole-token match never
  // lands — scan the source for the literal token instead.
  result.push(...findLiteralPositions(code, literalFallbacks));

  // highlight for plain classes
  let start = 0;
  code.split(splitWithVariantGroupRE).forEach((i) => {
    const end = start + i.length;
    if (options.isPug) {
      result.push(...getPlainClassMatchedPositionsForPug(i, plain, start));
    } else {
      if (plain.has(i)) result.push([start, end, i]);
    }
    start = end;
  });

  // highlight for quoted arbitrary values
  for (const match of code.matchAll(quotedArbitraryValuesRE)) {
    const start = match.index!;
    const end = start + match[0].length;
    if (plain.has(match[0])) result.push([start, end, match[0]]);
  }

  // highlight for arbitrary css properties
  const matchedRanges = new Set(result.map(([start, end]) => `${start}:${end}`));
  for (const match of code.matchAll(arbitraryPropertyRE)) {
    const start = match.index!;
    const end = start + match[0].length;
    if (plain.has(match[0])) {
      // non-quoted arbitrary properties already highlighted by plain class highlighter
      const rangeKey = `${start}:${end}`;
      if (!matchedRanges.has(rangeKey)) {
        matchedRanges.add(rangeKey);
        result.push([start, end, match[0]]);
      }
    }
  }

  // attributify values
  attributify.forEach(([, name, value]) => {
    for (const start of findAttributifyValuePositions(code, name, value)) {
      const end = start + value.length;
      result.push([start, end, `[${name}="${value}"]`]);
    }
  });

  // Variant groups `{decl;decl}[!](@cond)*`: the generator expands these, so the
  // source span never appears in `matched`. Scan for the group span directly
  // (the editor decomposes it), but only when the expanded pieces are confirmed
  // TeaCSS tokens. TSX expression braces often contain quoted class strings and
  // should keep their host-language highlighting around the real utilities.
  for (let i = code.indexOf("{"); i >= 0; i = code.indexOf("{", i + 1)) {
    const group = getMatchedVariantGroup(code, i, plain);
    if (!group) continue;
    const [start, end] = group;
    for (let index = result.length - 1; index >= 0; index--) {
      const [s, e] = result[index];
      if (s >= start && e <= end) result.splice(index, 1);
    }
    if (!result.some(([s, e]) => s === start && e === end)) result.push(group);
  }

  result.push(...extraAnnotations.map((i) => [i.offset, i.offset + i.length, i.className] as const));

  const seen = new Set<string>();
  return result
    .filter(([start, end]) => containsRange(includeRangeIndex, start, end))
    .filter(([start, end, text]) => {
      const key = `${start}:${end}:${text}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a[0] - b[0]);
}

// remove @teacss/directives transformer to get matched result from source code
const ignoreTransformers = ["@teacss/directives", "@teacss/transformer-compile-class"];

export async function getMatchedPositionsFromCode(generator: TeacssGenerator, code: string, id = "", options: GetMatchedPositionsOptions = {}) {
  const s = new MagicString(code);
  const tokens = new Set();
  const ctx = { generator, tokens } as any;

  const transformers = generator.config.transformers?.filter((i) => !ignoreTransformers.includes(i.name));
  const annotations = [];
  for (const enforce of ["pre", "default", "post"]) {
    for (const i of transformers?.filter((i) => (i.enforce ?? "default") === enforce) || []) {
      const result = await i.transform(s, id, ctx);
      const _annotations = result?.highlightAnnotations;
      if (_annotations) annotations.push(..._annotations);
    }
  }

  const { pug, code: pugCode } = await isPug(generator, s.toString(), id);
  const result = await generator.generate(pug ? pugCode : s.toString(), { preflights: false, safelist: false });
  return getMatchedPositions(code, [...result.matched], annotations, {
    isPug: pug,
    ...options,
  });
}
