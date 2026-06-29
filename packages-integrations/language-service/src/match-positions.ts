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

    // complex case: match for hover:scale-100
    // such as [div.hover:scale-100] will not be parsed correctly by pug
    // should use [div(class='hover:scale-100')]

    // combine both cases will be 2 syntax
    // div.p1(class='hover:scale-100')
    // div(class='hover:scale-100 p1') -> p1 should be parsing as well
    if (plainClassName.includes(":")) {
      if (plainClassName === codeSplit) result.push([start, start + plainClassName.length, plainClassName]);
    } else {
      const regex = new RegExp(`.(${plainClassName})[.#=s(]|.(${plainClassName})$`);
      const match = regex.exec(codeSplit);
      if (match) {
        // keep [.] not include -> .p1 will only show underline on [p1]
        result.push([start + match.index + 1, start + match.index + plainClassName.length + 1, plainClassName]);
      } else {
        // div(class='hover:scale-100 p1') -> parsing p1
        // this will only be triggered if normal case fails
        if (plainClassName === codeSplit) result.push([start, start + plainClassName.length, plainClassName]);
      }
    }
  });

  return result;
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

  const includeRanges: [number, number][] = [];

  if (options.excludeRanges) {
    for (const [start, end] of options.excludeRanges) {
      code = code.slice(0, start) + " ".repeat(Math.max(0, end - start)) + code.slice(end);
    }
  }

  if (options.excludeRegex) {
    for (const regex of options.excludeRegex) {
      for (const match of code.matchAll(regex)) {
        const content = match[0];
        code = code.slice(0, match.index) + " ".repeat(content.length) + code.slice(match.index + content.length);
      }
    }
  }

  if (options.includeRegex) {
    for (const regex of options.includeRegex) {
      for (const match of code.matchAll(regex)) includeRanges.push([match.index!, match.index! + match[0].length]);
    }
  } else {
    includeRanges.push([0, code.length]);
  }

  Array.from(matched).forEach((v) => {
    const match = isAttributifySelector(v);
    if (!match) {
      highlightLessGreaterThanSign(v);
      plain.add(v);
    } else if (!match[2]) {
      highlightLessGreaterThanSign(match[1]);
      plain.add(match[1]);
    } else {
      attributify.push(match);
    }
  });

  // Highlight tokens the variant-group splitter would break apart: those with
  // `> <` combinators or `()` at-rule conditions (e.g. `@media(min-width:600px)`).
  // The split discards their boundary punctuation, so the whole-token match never
  // lands — scan the source for the literal token instead.
  function highlightLessGreaterThanSign(str: string) {
    if (/[><()]/.test(str)) {
      for (const match of code.matchAll(new RegExp(escapeRegExp(str), "g"))) {
        const start = match.index!;
        const end = start + match[0].length;
        result.push([start, end, match[0]]);
      }
    }
  }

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
  for (const match of code.matchAll(arbitraryPropertyRE)) {
    const start = match.index!;
    const end = start + match[0].length;
    if (plain.has(match[0])) {
      // non-quoted arbitrary properties already highlighted by plain class highlighter
      const index = result.findIndex(([s, e]) => s === start && e === end);
      if (index < 0) result.push([start, end, match[0]]);
    }
  }

  // attributify values
  attributify.forEach(([, name, value]) => {
    const regex = new RegExp(`(${escapeRegExp(name)}=)(['"])[^\\2]*?${escapeRegExp(value)}[^\\2]*?\\2`, "g");
    Array.from(code.matchAll(regex)).forEach((match) => {
      const escaped = match[1];
      const body = match[0].slice(escaped.length);
      let bodyIndex = body.match(`[\\b\\s'"]${escapeRegExp(value)}[\\b\\s'"]`)?.index ?? -1;
      if (/[\s'"]/.test(body[bodyIndex] ?? "")) bodyIndex++;
      if (bodyIndex < 0) return;
      const start = match.index! + escaped.length + bodyIndex;
      const end = start + value.length;
      result.push([start, end, `[${name}="${value}"]`]);
    });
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

  return result
    .filter(([start, end]) => {
      if (includeRanges.some(([s, e]) => start >= s && end <= e)) return true;
      return false;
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
  const result = await generator.generate(pug ? pugCode : s.toString(), { preflights: false });
  return getMatchedPositions(code, [...result.matched], annotations, {
    isPug: pug,
    ...options,
  });
}
