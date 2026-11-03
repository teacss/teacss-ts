import { Fzf } from "fzf";
import { name } from "../package.json";
import type { AutoCompleteMatchType, AutocompleteTemplatePart, ParsedAutocompleteTemplate } from "./types";

const maxFuzzyCandidates = 50_000;
const maxFuzzyCandidateCharacters = 2_000_000;
const maxFuzzyCandidateAttempts = 50_000;
const maxFuzzyCandidateLength = 4_096;
const maxSuggestions = 1_000;
const maxPrefixFuzzySuggestions = 750;
const maxFuzzyMatchWork = 50_000_000;
const maxFuzzyScannedCharacters = 50_000_000;
const maxSingleThemeKeyScans = 100_000;
// Mirrors fzf 0.5.2's normalizeRune table so the bounded matcher keeps the same character semantics.
const fzfSpecialCharacters =
  "ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝßàáâãäåçèéêëìíîïñòóôõöøùúûüýÿĀāĂăĄąĆćĈĉĊċČčĎďđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥħĨĩĪīĬĭĮįİıĴĵĶķĹĺĻļĽľŀłŃńŅņŇňŌōŎŏŐőŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžſƀƁƃƆƈƉƊƌƎƐƒƓƗƙƚƜƝƞƟƠơƥƫƭƮƯưƲƴƶǍǎǏǐǑǒǓǔǗǘǝǥǦǧǨǩǪǫǰǴǵǸǹȀȁȂȃȄȅȆȇȈȉȊȋȌȍȎȏȐȑȒȓȔȕȖȗȘșȚțȞȟȠȡȥȦȧȨȩȮȯȲȳȴȵȶȷȺȻȼȽȾȿɀɃɄɅɆɇɈɉɊɋɌɍɎɏɐɑɓɔɕɖɗɘɛɜɝɞɟɠɡɢɥɦɨɪɫɬɭɯɰɱɲɳɴɵɹɺɻɼɽɾɿʀʁʂʇʈʉʋʌʍʎʏʐʑʗʙʚʛʜʝʞʟʠʮͣͤͥͦͧͨͩͪͫͬͭͮͯᴀᴃᴄᴅᴇᴈᴉᴊᴋᴌᴍᴎᴏᴐᴑᴒᴓᴖᴗᴘᴙᴚᴛᴜᴝᴞᴟᴠᴡᴢᵢᵣᵤᵥḀḁḂḃḄḅḆḇḊḋḌḍḎḏḐḑḒḓḘḙḚḛḞḟḠḡḢḣḤḥḦḧḨḩḪḫḬḭḮḯḰḱḲḳḴḵḶḷḺḻḼḽḾḿṀṁṂṃṄṅṆṇṈṉṊṋṔṕṖṗṘṙṚṛṞṟṠṡṢṣṪṫṬṭṮṯṰṱṲṳṴṵṶṷṼṽṾṿẀẁẂẃẄẅẆẇẈẉẊẋẌẍẎẏẐẑẒẓẔẕẖẗẘẙẚẛẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹⁱₕₖₗₘₙₚₛₜↄ";
const fzfSpecialReplacements =
  "AAAAAACEEEEIIIINOOOOOOUUUUYsaaaaaaceeeeiiiinoooooouuuuyyAaAaAaCcCcCcCcDddEeEeEeEeEeGgGgGgGgHhhIiIiIiIiIiJjKkLlLlLlllNnNnNnOoOoOoRrRrRrSsSsSsSsTtTttUuUuUuUuUuUuWwYyYZzZzZzsbBbOcDDdEEfGIklMNnOOopttTUuVyzAaIiOoUuUuegGgKkOojGgNnAaAaEeEeIiIiOoOoRrRrUuUuSsTtHhNdzAaEeOoYylntjACcLTszBUVEeJjQqRrYyaabocddeeeeejggGhhiIlllmmmnnNorrrrrrrRRsttuvvwyYzzcBeGHjkLqhaeioucdhmrtvxABCDEeiJKLMNOOoooooPRRTUuumVWZiruvAaBbBbBbDdDdDdDdDdEeEeFfGgHhHhHhHhHhIiIiKkKkKkLlLlLlMmMmMmNnNnNnNnPpPpRrRrRrSsSsTtTtTtTtUuUuUuVvVvWwWwWwWwWwXxXxYyZzZzZzhtwyasAaAaAaAaAaAaAaAaAaAaAaAaEeEeEeEeEeEeEeEeIiIiOoOoOoOoOoOoOoOoOoOoOoOoUuUuUuUuUuUuUuYyYyYyYyihklmnpstc";
const fzfSpecialNormalization = new Map(Array.from(fzfSpecialCharacters, (character, index) => [character, fzfSpecialReplacements[index]]));

export interface FuzzyCandidateBudget {
  maxAttempts: number;
  maxCandidateLength: number;
  maxCandidates: number;
  maxCharacters: number;
  maxScans: number;
  maxScannedCharacters: number;
}

export const defaultFuzzyCandidateBudget: FuzzyCandidateBudget = {
  maxAttempts: maxFuzzyCandidateAttempts,
  maxCandidateLength: maxFuzzyCandidateLength,
  maxCandidates: maxFuzzyCandidates,
  maxCharacters: maxFuzzyCandidateCharacters,
  maxScans: maxSingleThemeKeyScans,
  maxScannedCharacters: maxFuzzyScannedCharacters,
};

const defaultPrefixCandidateBudget: FuzzyCandidateBudget = {
  ...defaultFuzzyCandidateBudget,
  maxCandidateLength: maxFuzzyCandidateCharacters,
  maxCandidates: maxSuggestions,
};

interface PrefixSuggestionResult {
  suggestions: string[];
  attempts: number;
  candidates: number;
  characters: number;
  scans: number;
  truncated: boolean;
}

function emptyPrefixSuggestionResult(): PrefixSuggestionResult {
  return { suggestions: [], attempts: 0, candidates: 0, characters: 0, scans: 0, truncated: false };
}

type PrefixSuggester = (input: string, budget?: Partial<FuzzyCandidateBudget>) => PrefixSuggestionResult;

const prefixSuggesters = new WeakMap<ParsedAutocompleteTemplate, PrefixSuggester>();
const strictPrefixSuggesters = new WeakMap<ParsedAutocompleteTemplate, PrefixSuggester>();

export function suggestAutocompletePrefix(parsed: ParsedAutocompleteTemplate, input: string, budget?: Partial<FuzzyCandidateBudget>): PrefixSuggestionResult {
  const suggest = prefixSuggesters.get(parsed);
  if (!suggest) {
    const suggestions = parsed.suggest(input, "prefix") ?? [];
    return {
      suggestions,
      attempts: suggestions.length,
      candidates: suggestions.length,
      characters: suggestions.reduce((total, suggestion) => total + suggestion.length, 0),
      scans: suggestions.length,
      truncated: false,
    };
  }
  return suggest(input, budget);
}

export function suggestAutocompleteStrictPrefix(parsed: ParsedAutocompleteTemplate, input: string, budget?: Partial<FuzzyCandidateBudget>): PrefixSuggestionResult {
  const suggest = strictPrefixSuggesters.get(parsed);
  if (!suggest) return suggestAutocompletePrefix(parsed, input, budget);
  return suggest(input, budget);
}

export class AutocompleteParseError extends Error {
  constructor(
    message: string,
    public readonly template?: string,
  ) {
    super(message);
    this.name = name;
    this.template = template;
  }

  toString() {
    return `⚠️ [${this.name}]: ${this.message}. ${this.template ? `Template: ${this.template}.` : ""}`;
  }
}

export const shorthands: Record<string, string> = {
  directions: "(x|y|t|b|l|r|s|e)",
  num: `(${[0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 24, 36].join("|")})`,
  percent: `(${[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].join("|")})`,
  percentage: `(${["10%", "20%", "30%", "40%", "50%", "60%", "70%", "80%", "90%", "100%"].join("|")})`,
};

export const ignoredThemeKeys = ["DEFAULT"];

function handleRegexMatch(str: string, regex: RegExp, onMatched: (match: RegExpMatchArray) => void, onNotMatched: (str: string, start: number, end: number) => void) {
  let lastIndex = 0;
  Array.from(str.matchAll(regex)).forEach((m) => {
    const index = m.index!;
    if (lastIndex !== index) onNotMatched(str.slice(lastIndex, index), lastIndex, index);
    onMatched(m);
    lastIndex = index + m[0].length;
  });

  if (lastIndex !== str.length) onNotMatched(str.slice(lastIndex), lastIndex, str.length);
}

// Only nesting multiplies, and a product past the candidate ceiling cannot reach
// a suggestion list anyway. A flat alternation stays unbounded, as it always was.
const maxGroupExpansion = maxFuzzyCandidates;

/** Index of the `)` closing the `(` at `open`, or undefined when unbalanced. */
function matchingParenthesis(input: string, open: number): number | undefined {
  let depth = 0;
  for (let index = open; index < input.length; index++) {
    if (input[index] === "(") depth++;
    else if (input[index] === ")" && --depth === 0) return index;
  }
  return;
}

/** Split on the `|` that sit outside any nested group. */
function splitTopLevelAlternatives(body: string): string[] {
  const alternatives: string[] = [];
  let depth = 0;
  let start = 0;

  for (let index = 0; index < body.length; index++) {
    const character = body[index];
    if (character === "(") depth++;
    else if (character === ")") depth--;
    else if (character === "|" && depth === 0) {
      alternatives.push(body.slice(start, index));
      start = index + 1;
    }
  }
  alternatives.push(body.slice(start));
  return alternatives;
}

/**
 * Expand one alternative to concrete strings, resolving groups nested inside it.
 *
 * Nesting is not something a template author writes — shorthands are substituted
 * first, so `(<num>|auto)` *becomes* `((0|1|…|36)|auto)` before this runs. A flat
 * scan read that as the group `(0|1|…|36` and left `|auto)` as trailing text, so
 * every suggestion was garbage and nothing reported it.
 *
 * Returns undefined once the product passes `maxGroupExpansion`, which the caller
 * turns into a parse error rather than an unbounded suggestion list.
 */
function expandAlternative(text: string, budget: { remaining: number }): string[] | undefined {
  const open = text.indexOf("(");
  const close = open === -1 ? undefined : matchingParenthesis(text, open);
  // An alternative with no group inside it costs nothing: it is one value, and a
  // flat alternation is just many of these.
  if (open === -1 || close == null) return [text];

  const before = text.slice(0, open);
  const tails = expandAlternative(text.slice(close + 1), budget);
  if (tails === undefined) return;

  const expanded: string[] = [];
  for (const alternative of splitTopLevelAlternatives(text.slice(open + 1, close))) {
    const heads = expandAlternative(alternative, budget);
    if (heads === undefined) return;
    for (const head of heads) {
      for (const tail of tails) {
        if (--budget.remaining < 0) return;
        expanded.push(`${before}${head}${tail}`);
      }
    }
  }
  return expanded;
}

/** Expand a group body to its concrete values, or undefined when nesting runs away. */
function expandAlternatives(body: string): string[] | undefined {
  const budget = { remaining: maxGroupExpansion };
  const values: string[] = [];

  for (const alternative of splitTopLevelAlternatives(body)) {
    const expanded = expandAlternative(alternative, budget);
    if (expanded === undefined) return;
    values.push(...expanded);
  }
  return values;
}

export function parseAutocomplete(template: string, theme: any = {}, extraShorthands: Record<string, string> = {}): ParsedAutocompleteTemplate {
  const parts: AutocompleteTemplatePart[] = [];
  const errors: AutocompleteParseError[] = [];

  const newShorthands = {
    ...shorthands,
    ...extraShorthands,
  };

  template = template.replace(/<([\w-]+)>/g, (match, key, _, raw) => {
    if (!Object.hasOwn(newShorthands, key)) {
      errors.push(new AutocompleteParseError(`Unknown template shorthand: <${key}>`, raw));
      return match;
    }
    return newShorthands[key];
  });

  handleGroups(template);

  if (errors.length) {
    parts.length = 0;
  }

  const parsed: ParsedAutocompleteTemplate = {
    parts,
    suggest,
    errors,
  };
  prefixSuggesters.set(parsed, suggestFuzzyPrefix);
  strictPrefixSuggesters.set(parsed, suggestPrefix);
  return parsed;

  function handleNonGroup(input: string) {
    handleRegexMatch(
      input,
      /\$([\w.|-]+)/g,
      (m) => {
        parts.push({
          type: "theme",
          objects: m[1].split("|").map((i) => {
            const resolved = i.split(".").reduce((v, k) => {
              if (!k || v == null || typeof v !== "object" || !Object.hasOwn(v, k) || !v[k]) {
                errors.push(new AutocompleteParseError(`Invalid theme key: ${k}`, m.input));
                return {};
              }
              return v[k];
            }, theme);
            // The final hop must resolve to a keyed object as well — enumerating
            // a string or array with Object.keys would suggest character or
            // element indices instead of surfacing the config mistake.
            if (resolved == null || typeof resolved !== "object" || Array.isArray(resolved)) {
              errors.push(new AutocompleteParseError(`Invalid theme path: ${i}`, m.input));
              return {};
            }
            return resolved;
          }),
        });
      },
      (str) => {
        parts.push({
          type: "static",
          value: str,
        });
      },
    );
  }

  function handleGroups(input: string) {
    let lastIndex = 0;

    for (let index = 0; index < input.length; index++) {
      if (input[index] !== "(") continue;
      const close = matchingParenthesis(input, index);
      if (close == null) break;

      const body = input.slice(index + 1, close);
      if (lastIndex !== index) handleNonGroup(input.slice(lastIndex, index));
      lastIndex = close + 1;

      // Parentheses without a `|` anywhere inside are literal text — `calc(1px)`
      // is a value, not an alternation.
      if (!body.includes("|")) {
        parts.push({ type: "static", value: input.slice(index, close + 1) });
        index = close;
        continue;
      }

      const expanded = expandAlternatives(body);
      if (expanded === undefined) {
        errors.push(new AutocompleteParseError(`Template group expands past ${maxGroupExpansion} values: (${body})`, template));
        parts.push({ type: "static", value: input.slice(index, close + 1) });
      } else {
        parts.push({ type: "group", values: expanded });
      }
      index = close;
    }

    if (lastIndex !== input.length) handleNonGroup(input.slice(lastIndex));
  }

  function suggest(input: string, matchType: AutoCompleteMatchType = "prefix"): string[] {
    if (input.length > 1 && matchType === "fuzzy") {
      const caseSensitive = input !== input.toLowerCase();
      const normalizedInput = normalizeFuzzyText(input, caseSensitive);
      const prefixSuggestions = suggestFuzzyPrefix(input, { maxCandidates: maxSuggestions }).suggestions.filter((candidate) => rankLinearFuzzyCandidate(normalizedInput, normalizeFuzzyText(candidate, caseSensitive), candidate, 0));
      if (normalizedInput.length > maxFuzzyCandidateLength) return prefixSuggestions;
      const fuzzyCandidates = getFuzzyCandidates(parts, {}, input).candidates;
      if (prefixSuggestions.length) {
        const prefixed = new Set(prefixSuggestions);
        if (fuzzyCandidates.every((candidate) => prefixed.has(candidate))) return prefixSuggestions;
      }
      const candidateCharacters = fuzzyCandidates.reduce((total, candidate) => total + candidate.length, 0);
      if (shouldUseLinearFuzzyMatch(input, candidateCharacters)) {
        const fuzzySuggestions = findLinearFuzzyCandidates(fuzzyCandidates, input);
        const exact = fuzzySuggestions.filter((candidate) => fuzzyTextsEqual(candidate, input));
        if (exact.length) return mergeBoundedSuggestions(exact, [...prefixSuggestions, ...fuzzySuggestions]);
        return mergeBoundedSuggestions(prefixSuggestions, fuzzySuggestions);
      }
      const fuzzyIndex = new Fzf(fuzzyCandidates, { fuzzy: "v1", limit: maxSuggestions });
      const fuzzySuggestions = fuzzyIndex.find(input).map((i) => i.item);
      return mergeBoundedSuggestions(prefixSuggestions, fuzzySuggestions);
    }
    return suggestPrefix(input).suggestions;
  }

  function suggestPrefix(input: string, budget: Partial<FuzzyCandidateBudget> = {}) {
    const limits = { ...defaultPrefixCandidateBudget, ...budget };
    const normalizedInput = withoutHyphens(input);
    if (normalizedInput.length > limits.maxCandidateLength) {
      return emptyPrefixSuggestionResult();
    }
    const singleTheme = findSingleTheme(parts);
    if (singleTheme) {
      const staticPrefix = getStaticParts(parts, 0, singleTheme.index);
      if (!arePrefixesCompatible(staticPrefix, input) && !arePrefixesCompatible(withoutHyphens(staticPrefix), normalizedInput)) {
        return emptyPrefixSuggestionResult();
      }
      const staticSuffix = getStaticParts(parts, singleTheme.index + 1, parts.length);
      return getBoundedSingleThemeCandidates(singleTheme.part, staticPrefix, staticSuffix, input, singleTheme.suppressPartialRoots, limits);
    }
    const leadingStatic = getLeadingStaticParts(parts);
    if (leadingStatic && !arePrefixesCompatible(leadingStatic, input) && !arePrefixesCompatible(withoutHyphens(leadingStatic), withoutHyphens(input))) {
      return emptyPrefixSuggestionResult();
    }
    return getBoundedPrefixCandidates(parts, input, limits);
  }

  function suggestFuzzyPrefix(input: string, budget: Partial<FuzzyCandidateBudget> = {}) {
    const limits = { ...defaultFuzzyCandidateBudget, ...budget };
    const direct = suggestPrefix(input, limits);
    const leadingStatic = getLeadingStaticParts(parts);
    if (direct.suggestions.length || !leadingStatic) return direct;

    const remaining = {
      ...limits,
      maxAttempts: limits.maxAttempts - direct.attempts,
      maxCandidates: limits.maxCandidates - direct.candidates,
      maxCharacters: limits.maxCharacters - direct.characters,
      maxScans: limits.maxScans - direct.scans,
    };
    const directed = suggestPrefix(leadingStatic + input, remaining);
    return {
      suggestions: directed.suggestions,
      attempts: direct.attempts + directed.attempts,
      candidates: direct.candidates + directed.candidates,
      characters: direct.characters + directed.characters,
      scans: direct.scans + directed.scans,
      truncated: direct.truncated || directed.truncated,
    };
  }
}

function findSingleTheme(parts: readonly AutocompleteTemplatePart[]) {
  let singleTheme: { index: number; part: Extract<AutocompleteTemplatePart, { type: "theme" }> } | undefined;
  let suppressPartialRoots = false;
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index];
    if (part.type === "static") continue;
    if (part.type === "group" && part.values.length > 0 && part.values.every((value) => value === "")) {
      suppressPartialRoots = true;
      continue;
    }
    if (part.type !== "theme" || singleTheme) return;
    singleTheme = { index, part };
  }
  return singleTheme && { ...singleTheme, suppressPartialRoots };
}

function getStaticParts(parts: readonly AutocompleteTemplatePart[], start: number, end: number) {
  let value = "";
  for (let index = start; index < end; index++) {
    const part = parts[index];
    if (part.type === "static") value += part.value;
  }
  return value;
}

function getLeadingStaticParts(parts: readonly AutocompleteTemplatePart[]) {
  const firstDynamicPart = parts.findIndex((part) => part.type !== "static");
  return getStaticParts(parts, 0, firstDynamicPart < 0 ? parts.length : firstDynamicPart);
}

function withoutHyphens(value: string) {
  return value.replace(/-/g, "");
}

function findLinearFuzzyCandidates(candidates: readonly string[], query: string) {
  return selectBoundedFuzzyCandidates(candidates, query);
}

export function selectBoundedFuzzyCandidates(candidates: Iterable<string>, query: string, budget: Partial<FuzzyCandidateBudget> = {}) {
  const limits = { ...defaultFuzzyCandidateBudget, maxCandidates: maxSuggestions, ...budget };
  if (!query) return selectSourceOrderCandidates(candidates, limits);
  const caseSensitive = query !== query.toLowerCase();
  const normalizedQuery = normalizeFuzzyText(query, caseSensitive);
  if (normalizedQuery.length > limits.maxCandidateLength) return [];
  const ranked: RankedCandidateHeap = { characters: 0, items: [], retained: new Set() };
  const visited = new Set<string>();
  const iterator = candidates[Symbol.iterator]();
  let order = 0;
  let scannedCharacters = 0;
  while (order < limits.maxAttempts && scannedCharacters < limits.maxScannedCharacters) {
    const next = iterator.next();
    if (next.done) break;
    const candidate = next.value;
    const candidateOrder = order++;
    if (!candidate || candidate.length > limits.maxCandidateLength || visited.has(candidate) || candidate.length > limits.maxScannedCharacters - scannedCharacters) continue;
    visited.add(candidate);
    scannedCharacters += candidate.length;
    const normalizedCandidate = normalizeFuzzyText(candidate, caseSensitive);
    const match = rankLinearFuzzyCandidate(normalizedQuery, normalizedCandidate, candidate, candidateOrder);
    if (match) addBoundedRankedCandidate(ranked, match, limits.maxCandidates, limits.maxCharacters);
  }
  return ranked.items.sort(compareLinearFuzzyCandidates).map(({ candidate }) => candidate);
}

function selectSourceOrderCandidates(candidates: Iterable<string>, limits: FuzzyCandidateBudget) {
  const selected: string[] = [];
  const visited = new Set<string>();
  const iterator = candidates[Symbol.iterator]();
  let attempts = 0;
  let characters = 0;
  let scannedCharacters = 0;
  while (attempts < limits.maxAttempts && selected.length < limits.maxCandidates && characters < limits.maxCharacters && scannedCharacters < limits.maxScannedCharacters) {
    const next = iterator.next();
    if (next.done) break;
    const candidate = next.value;
    attempts++;
    if (!candidate || candidate.length > limits.maxCandidateLength || visited.has(candidate) || candidate.length > limits.maxScannedCharacters - scannedCharacters) continue;
    visited.add(candidate);
    scannedCharacters += candidate.length;
    if (characters + candidate.length > limits.maxCharacters) continue;
    selected.push(candidate);
    characters += candidate.length;
  }
  return selected;
}

export function shouldUseLinearFuzzyMatch(query: string, candidateCharacters: number) {
  return query.length * candidateCharacters > maxFuzzyMatchWork;
}

interface LinearFuzzyCandidate {
  candidate: string;
  category: number;
  gaps: number;
  longestRun: number;
  start: number;
  order: number;
}

interface RankedCandidateHeap {
  characters: number;
  items: LinearFuzzyCandidate[];
  retained: Set<string>;
}

function rankLinearFuzzyCandidate(query: string, normalizedCandidate: string, candidate: string, order: number): LinearFuzzyCandidate | undefined {
  if (normalizedCandidate === query) return { candidate, category: 0, gaps: 0, longestRun: query.length, start: 0, order };
  if (normalizedCandidate.startsWith(query)) return { candidate, category: 1, gaps: 0, longestRun: query.length, start: 0, order };

  let queryIndex = 0;
  let start = -1;
  let previous = -1;
  let currentRun = 0;
  let longestRun = 0;
  let gaps = 0;
  for (let candidateIndex = 0; candidateIndex < normalizedCandidate.length && queryIndex < query.length; candidateIndex++) {
    if (normalizedCandidate[candidateIndex] !== query[queryIndex]) continue;
    if (start < 0) start = candidateIndex;
    if (previous >= 0) gaps += candidateIndex - previous - 1;
    currentRun = candidateIndex === previous + 1 ? currentRun + 1 : 1;
    longestRun = Math.max(longestRun, currentRun);
    previous = candidateIndex;
    queryIndex++;
  }
  if (queryIndex !== query.length) return;
  return { candidate, category: 2, gaps, longestRun, start, order };
}

function addBoundedRankedCandidate(heap: RankedCandidateHeap, candidate: LinearFuzzyCandidate, limit: number, maxCharacters: number) {
  if (heap.retained.has(candidate.candidate)) return;
  if (heap.items.length < limit && heap.characters + candidate.candidate.length <= maxCharacters) {
    heap.items.push(candidate);
    heap.retained.add(candidate.candidate);
    heap.characters += candidate.candidate.length;
    siftRankedCandidateUp(heap.items, heap.items.length - 1);
  } else if (heap.items.length && compareLinearFuzzyCandidates(candidate, heap.items[0]) < 0 && heap.characters - heap.items[0].candidate.length + candidate.candidate.length <= maxCharacters) {
    heap.retained.delete(heap.items[0].candidate);
    heap.characters += candidate.candidate.length - heap.items[0].candidate.length;
    heap.items[0] = candidate;
    heap.retained.add(candidate.candidate);
    siftRankedCandidateDown(heap.items, 0);
  }
}

function siftRankedCandidateUp(heap: LinearFuzzyCandidate[], index: number) {
  while (index > 0) {
    const parent = (index - 1) >>> 1;
    if (compareLinearFuzzyCandidates(heap[index], heap[parent]) <= 0) return;
    [heap[parent], heap[index]] = [heap[index], heap[parent]];
    index = parent;
  }
}

function siftRankedCandidateDown(heap: LinearFuzzyCandidate[], index: number) {
  while (true) {
    const left = index * 2 + 1;
    if (left >= heap.length) return;
    const right = left + 1;
    let worse = left;
    if (right < heap.length && compareLinearFuzzyCandidates(heap[right], heap[left]) > 0) worse = right;
    if (compareLinearFuzzyCandidates(heap[worse], heap[index]) <= 0) return;
    [heap[index], heap[worse]] = [heap[worse], heap[index]];
    index = worse;
  }
}

function compareLinearFuzzyCandidates(first: LinearFuzzyCandidate, second: LinearFuzzyCandidate) {
  return first.category - second.category || first.gaps - second.gaps || second.longestRun - first.longestRun || first.start - second.start || first.candidate.length - second.candidate.length || first.order - second.order;
}

function fuzzyTextsEqual(first: string, second: string) {
  const caseSensitive = second !== second.toLowerCase();
  return normalizeFuzzyText(first, caseSensitive) === normalizeFuzzyText(second, caseSensitive);
}

export function normalizeFuzzyText(value: string, caseSensitive: boolean) {
  const canonical = value.normalize();
  const normalized = isAscii(canonical) ? canonical : Array.from(canonical, (character) => fzfSpecialNormalization.get(character) ?? character).join("");
  return caseSensitive ? normalized : normalized.toLowerCase();
}

function isAscii(value: string) {
  for (let index = 0; index < value.length; index++) {
    if (value.charCodeAt(index) > 127) return false;
  }
  return true;
}

interface SparsePrefixChoice {
  depth: number;
  index: number;
}

interface GenericPrefixCollector {
  characters: number;
  entries: GenericPrefixCandidate[];
  indices: Map<string, number>;
}

interface GenericPrefixCandidate {
  candidate: string;
  path: SparsePrefixChoice[];
}

interface PrefixPartFrame {
  choiceIndex: number;
  iterator: Generator<string>;
}

function getBoundedPrefixCandidates(parts: readonly AutocompleteTemplatePart[], input: string, budget: Partial<FuzzyCandidateBudget> = {}): PrefixSuggestionResult {
  const limits = { ...defaultFuzzyCandidateBudget, ...budget };
  if (limits.maxAttempts <= 0 || limits.maxCandidates <= 0 || limits.maxCharacters <= 0) {
    return emptyPrefixSuggestionResult();
  }

  const normalizedInput = withoutHyphens(input);
  const raw = createGenericPrefixCollector();
  const normalized = createGenericPrefixCollector();
  const candidateLimit = limits.maxCandidates;
  const work = createThemeScanWork(limits.maxScans);
  const frames: PrefixPartFrame[] = [];
  const fragments = Array.from({ length: parts.length }, () => "");
  const rawLengths = Array.from({ length: parts.length + 1 }, () => 0);
  const rawMatchedLengths = Array.from({ length: parts.length + 1 }, () => 0);
  const normalizedMatchedLengths = Array.from({ length: parts.length + 1 }, () => 0);
  const choicePath: SparsePrefixChoice[] = [];
  const attempted = new Set<string>();
  let attempts = 0;
  let depth = 0;

  while (depth >= 0 && !work.truncated) {
    if (depth === parts.length) {
      const candidate = fragments.join("");
      const rawMatches = rawMatchedLengths[depth] >= input.length;
      const normalizedMatches = normalizedMatchedLengths[depth] >= normalizedInput.length;
      if ((rawMatches || normalizedMatches) && candidate.length <= limits.maxCharacters) {
        const isNewCandidate = !attempted.has(candidate);
        if (!isNewCandidate || attempts < limits.maxAttempts) {
          if (isNewCandidate) {
            attempted.add(candidate);
            attempts++;
          }
          if (rawMatches) addGenericPrefixCandidate(raw, candidate, choicePath, candidateLimit, limits);
          if (normalizedMatches) addGenericPrefixCandidate(normalized, candidate, choicePath, candidateLimit, limits);
        }
      }
      depth--;
      continue;
    }
    if (attempts >= limits.maxAttempts) break;

    let frame = frames[depth];
    if (!frame) {
      frame = {
        choiceIndex: 0,
        iterator: iteratePartValues(parts[depth], limits.maxCandidateLength - rawLengths[depth], work),
      };
      frames[depth] = frame;
    }
    const next = frame.iterator.next();
    if (next.done) {
      frames.pop();
      depth--;
      continue;
    }

    const choiceIndex = frame.choiceIndex++;
    const choice = next.value;
    const rawLength = rawLengths[depth] + choice.length;
    if (rawLength > limits.maxCandidateLength) continue;
    const rawMatchedLength = rawMatchedLengths[depth] < 0 ? -1 : matchAppendedPrefix(input, rawMatchedLengths[depth], choice, false);
    const normalizedMatchedLength = normalizedMatchedLengths[depth] < 0 ? -1 : matchAppendedPrefix(normalizedInput, normalizedMatchedLengths[depth], choice, true);
    if (rawMatchedLength < 0 && normalizedMatchedLength < 0) continue;

    while (choicePath.length) {
      if (choicePath.at(-1)!.depth < depth) break;
      choicePath.pop();
    }
    if (choiceIndex > 0) choicePath.push({ depth, index: choiceIndex });
    fragments[depth] = choice;
    const nextDepth = depth + 1;
    rawLengths[nextDepth] = rawLength;
    rawMatchedLengths[nextDepth] = rawMatchedLength;
    normalizedMatchedLengths[nextDepth] = normalizedMatchedLength;
    frames.length = nextDepth;
    depth = nextDepth;
  }

  const selected = raw.entries.length ? raw : normalized;
  selected.entries.sort((first, second) => compareSparsePrefixPaths(first.path, second.path));
  const suggestions = selected.entries.map((entry) => entry.candidate);
  return {
    suggestions,
    attempts,
    candidates: suggestions.length,
    characters: selected.characters,
    scans: work.initial - work.remaining,
    truncated: work.truncated,
  };
}

function createGenericPrefixCollector(): GenericPrefixCollector {
  return { characters: 0, entries: [], indices: new Map() };
}

function addGenericPrefixCandidate(collector: GenericPrefixCollector, candidate: string, path: readonly SparsePrefixChoice[], candidateLimit: number, limits: FuzzyCandidateBudget) {
  const existingIndex = collector.indices.get(candidate);
  if (existingIndex !== undefined) {
    const existing = collector.entries[existingIndex];
    if (compareSparsePrefixPaths(path, existing.path) < 0) {
      existing.path = path.slice();
      siftGenericPrefixCandidateDown(collector, existingIndex);
    }
    return;
  }
  if (candidateLimit <= 0 || candidate.length > limits.maxCharacters) return;

  const entry = { candidate, path: path.slice() };
  if (collector.entries.length >= candidateLimit) {
    if (compareSparsePrefixPaths(entry.path, collector.entries[0].path) >= 0) return;
    removeWorstGenericPrefixCandidate(collector);
  }
  while (collector.entries.length && collector.characters + candidate.length > limits.maxCharacters) {
    if (compareSparsePrefixPaths(entry.path, collector.entries[0].path) >= 0) return;
    removeWorstGenericPrefixCandidate(collector);
  }
  if (collector.characters + candidate.length > limits.maxCharacters) return;

  collector.indices.set(candidate, collector.entries.length);
  collector.entries.push(entry);
  collector.characters += candidate.length;
  siftGenericPrefixCandidateUp(collector, collector.entries.length - 1);
}

function removeWorstGenericPrefixCandidate(collector: GenericPrefixCollector) {
  const removed = collector.entries[0];
  const last = collector.entries.pop()!;
  collector.indices.delete(removed.candidate);
  collector.characters -= removed.candidate.length;
  if (!collector.entries.length) return;
  collector.entries[0] = last;
  collector.indices.set(last.candidate, 0);
  siftGenericPrefixCandidateDown(collector, 0);
}

function siftGenericPrefixCandidateUp(collector: GenericPrefixCollector, index: number) {
  while (index > 0) {
    const parent = (index - 1) >>> 1;
    if (compareSparsePrefixPaths(collector.entries[index].path, collector.entries[parent].path) <= 0) return;
    swapGenericPrefixCandidates(collector, parent, index);
    index = parent;
  }
}

function siftGenericPrefixCandidateDown(collector: GenericPrefixCollector, index: number) {
  while (true) {
    const left = index * 2 + 1;
    if (left >= collector.entries.length) return;
    const right = left + 1;
    let worse = left;
    if (right < collector.entries.length && compareSparsePrefixPaths(collector.entries[right].path, collector.entries[left].path) > 0) worse = right;
    if (compareSparsePrefixPaths(collector.entries[worse].path, collector.entries[index].path) <= 0) return;
    swapGenericPrefixCandidates(collector, worse, index);
    index = worse;
  }
}

function swapGenericPrefixCandidates(collector: GenericPrefixCollector, first: number, second: number) {
  [collector.entries[first], collector.entries[second]] = [collector.entries[second], collector.entries[first]];
  collector.indices.set(collector.entries[first].candidate, first);
  collector.indices.set(collector.entries[second].candidate, second);
}

function compareSparsePrefixPaths(first: readonly SparsePrefixChoice[], second: readonly SparsePrefixChoice[]) {
  let firstIndex = first.length - 1;
  let secondIndex = second.length - 1;
  while (firstIndex >= 0 || secondIndex >= 0) {
    const firstDepth = firstIndex >= 0 ? first[firstIndex].depth : -1;
    const secondDepth = secondIndex >= 0 ? second[secondIndex].depth : -1;
    const depth = Math.max(firstDepth, secondDepth);
    const firstChoice = firstDepth === depth ? first[firstIndex--].index : 0;
    const secondChoice = secondDepth === depth ? second[secondIndex--].index : 0;
    if (firstChoice !== secondChoice) return firstChoice - secondChoice;
  }
  return 0;
}

function matchAppendedPrefix(input: string, matchedLength: number, fragment: string, normalize: boolean) {
  let nextLength = matchedLength;
  for (let index = 0; index < fragment.length; index++) {
    const character = fragment[index];
    if (normalize && character === "-") continue;
    if (nextLength < input.length && input[nextLength] !== character) return -1;
    nextLength++;
  }
  return nextLength;
}

function arePrefixesCompatible(first: string, second: string) {
  return first.length <= second.length ? second.startsWith(first) : first.startsWith(second);
}

function getBoundedSingleThemeCandidates(part: Extract<AutocompleteTemplatePart, { type: "theme" }>, staticPrefix: string, staticSuffix: string, input: string, suppressPartialRoots: boolean, budget: Partial<FuzzyCandidateBudget>): PrefixSuggestionResult {
  const limits = { ...defaultFuzzyCandidateBudget, ...budget };
  if (staticPrefix.length + 1 > limits.maxCandidateLength) return emptyPrefixSuggestionResult();
  const work = createThemeScanWork(limits.maxScans);
  const choices = collectSingleThemeRootChoices(part.objects, work);
  const raw = createPrefixModeCollector(input, false, limits);
  const normalized = createPrefixModeCollector(withoutHyphens(input), true, limits);
  collectSingleThemeCandidates(choices, staticPrefix, staticSuffix, limits.maxCandidateLength, suppressPartialRoots, raw, normalized, work);
  const rawResult = finishPrefixModeCollector(raw, work);
  if (rawResult.suggestions.length || !rawResult.exhausted) return rawResult;
  const normalizedResult = finishPrefixModeCollector(normalized, work);
  return {
    suggestions: normalizedResult.suggestions,
    attempts: rawResult.attempts + normalizedResult.attempts,
    candidates: rawResult.candidates + normalizedResult.candidates,
    characters: rawResult.characters + normalizedResult.characters,
    scans: normalizedResult.scans,
    truncated: normalizedResult.truncated,
  };
}

function collectSingleThemeCandidates(choices: readonly SingleThemeRootChoice[], staticPrefix: string, staticSuffix: string, maxCandidateLength: number, suppressPartialRoots: boolean, raw: PrefixModeCollector, normalized: PrefixModeCollector, work: ThemeScanWork) {
  for (const choice of choices) {
    const base = staticPrefix + choice.key;
    const rawRelation = getPrefixRelation(base, raw.input, false);
    const normalizedRelation = getPrefixRelation(base, normalized.input, true);
    if (rawRelation === "none" && normalizedRelation === "none") continue;

    const cursor = createThemeValueCursor(choice.objects, base, staticSuffix, raw.input, normalized.input, maxCandidateLength);
    const needsChildProbe = rawRelation === "partial" || normalizedRelation === "partial";
    let child = needsChildProbe ? nextThemeCandidate(cursor, work) : undefined;
    const hasChildren = child !== undefined;

    collectSingleThemeRootCandidate(raw, rawRelation, choice.hasLeaf, hasChildren, base, staticSuffix, suppressPartialRoots);
    collectSingleThemeRootCandidate(normalized, normalizedRelation, choice.hasLeaf, hasChildren, base, staticSuffix, suppressPartialRoots);
    if (raw.blocked) return;
    const addsRawChildren = rawRelation === "reached" || (suppressPartialRoots && rawRelation === "partial");
    const addsNormalizedChildren = normalizedRelation === "reached" || (suppressPartialRoots && normalizedRelation === "partial");
    // A partial root stands for its children, so walking them only spends the template's scans.
    child = addsRawChildren || addsNormalizedChildren ? (child ?? nextThemeCandidate(cursor, work)) : undefined;

    while (child) {
      if (addsRawChildren) addPrefixModeCandidate(raw, child.candidate, child.rawMatch);
      if (addsNormalizedChildren) addPrefixModeCandidate(normalized, child.candidate, child.normalizedMatch);
      if (raw.blocked) return;
      child = nextThemeCandidate(cursor, work);
    }
    if (work.truncated || raw.blocked) return;
  }
}

function isUsableThemeKey(key: string) {
  return !!key && key[0] !== "_" && !ignoredThemeKeys.includes(key);
}

export function getTemplateExpansionChoices(parts: readonly AutocompleteTemplatePart[], themeLeaves: Map<Record<string, unknown>, string[] | undefined>) {
  if (!parts.length) return;
  const choices: string[][] = [];
  let expansions = 1;
  for (const part of parts) {
    const values = part.type === "static" ? [part.value] : part.type === "group" ? part.values : getThemePartLeaves(part.objects, themeLeaves);
    if (!values?.length) return;
    expansions *= values.length;
    if (expansions > maxGroupExpansion) return;
    choices.push(values);
  }
  return choices;
}

function getThemePartLeaves(objects: readonly Record<string, unknown>[], themeLeaves: Map<Record<string, unknown>, string[] | undefined>) {
  if (objects.length === 1) return getThemeLeaves(objects[0], themeLeaves);
  const leaves = new Set<string>();
  for (const object of objects) {
    const objectLeaves = getThemeLeaves(object, themeLeaves);
    if (!objectLeaves) return;
    for (const leaf of objectLeaves) leaves.add(leaf);
  }
  return [...leaves];
}

function getThemeLeaves(object: Record<string, unknown>, themeLeaves: Map<Record<string, unknown>, string[] | undefined>) {
  if (!themeLeaves.has(object)) themeLeaves.set(object, collectThemeLeaves(object));
  return themeLeaves.get(object);
}

function collectThemeLeaves(object: Record<string, unknown>) {
  const leaves = new Set<string>();
  const visit = (current: Record<string, unknown>, path: string): boolean => {
    for (const key of Object.keys(current)) {
      if (!isUsableThemeKey(key)) continue;
      const value = current[key];
      if (value === null || value === undefined) continue;
      const leaf = path ? `${path}-${key}` : key;
      const nested = typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
      if (!nested || (Object.hasOwn(nested, "DEFAULT") && nested.DEFAULT !== null && nested.DEFAULT !== undefined)) leaves.add(leaf);
      if (leaves.size > maxGroupExpansion || (nested && !visit(nested, leaf))) return false;
    }
    return true;
  };
  return visit(object, "") ? [...leaves] : undefined;
}

interface ThemeScanWork {
  initial: number;
  remaining: number;
  truncated: boolean;
}

interface SingleThemeRootChoice {
  key: string;
  hasLeaf: boolean;
  objects: Record<string, unknown>[];
}

interface PrefixModeCollector {
  attempts: number;
  blocked: boolean;
  characters: number;
  input: string;
  limits: FuzzyCandidateBudget;
  normalize: boolean;
  seen: Set<string>;
  suggestions: string[];
}

type PrefixRelation = "none" | "partial" | "reached";

function createThemeScanWork(limit = maxSingleThemeKeyScans): ThemeScanWork {
  const initial = Math.max(0, limit);
  return { initial, remaining: initial, truncated: false };
}

function consumeThemeScan(work: ThemeScanWork) {
  if (work.remaining <= 0) {
    work.truncated = true;
    return false;
  }
  work.remaining--;
  return true;
}

function* iterateOwnKeys(object: Record<string, unknown>) {
  yield* Object.keys(object);
}

function collectSingleThemeRootChoices(objects: readonly Record<string, unknown>[], work: ThemeScanWork) {
  const choices = new Map<string, SingleThemeRootChoice>();
  outer: for (const object of objects) {
    for (const key of iterateOwnKeys(object)) {
      if (!consumeThemeScan(work)) break outer;
      if (!isUsableThemeKey(key)) continue;
      const value = object[key];
      if (value === null || value === undefined) continue;
      const choice = choices.get(key) ?? { key, hasLeaf: false, objects: [] };
      if (typeof value !== "object" || Array.isArray(value)) {
        choice.hasLeaf = true;
      } else {
        const nested = value as Record<string, unknown>;
        choice.objects.push(nested);
        choice.hasLeaf ||= Object.hasOwn(nested, "DEFAULT") && nested.DEFAULT !== null && nested.DEFAULT !== undefined;
      }
      choices.set(key, choice);
    }
  }
  return [...choices.values()];
}

function createPrefixModeCollector(input: string, normalize: boolean, limits: FuzzyCandidateBudget): PrefixModeCollector {
  return {
    attempts: 0,
    blocked: limits.maxAttempts <= 0 || limits.maxCandidates <= 0 || limits.maxCharacters <= 0,
    characters: 0,
    input,
    limits,
    normalize,
    seen: new Set(),
    suggestions: [],
  };
}

function addPrefixModeCandidate(collector: PrefixModeCollector, candidate: string, matches: boolean) {
  if (!matches || collector.blocked || collector.seen.has(candidate)) return;
  collector.seen.add(candidate);
  collector.attempts++;
  if (candidate.length <= collector.limits.maxCandidateLength && collector.characters + candidate.length <= collector.limits.maxCharacters) {
    collector.suggestions.push(candidate);
    collector.characters += candidate.length;
  }
  collector.blocked ||= collector.attempts >= collector.limits.maxAttempts || collector.suggestions.length >= collector.limits.maxCandidates || collector.characters >= collector.limits.maxCharacters;
}

function finishPrefixModeCollector(collector: PrefixModeCollector, work: ThemeScanWork): PrefixSuggestionResult & { exhausted: boolean } {
  return {
    suggestions: collector.suggestions,
    attempts: collector.attempts,
    candidates: collector.suggestions.length,
    characters: collector.characters,
    scans: work.initial - work.remaining,
    truncated: work.truncated,
    exhausted: !collector.blocked && !work.truncated,
  };
}

function getPrefixRelation(value: string, input: string, normalize: boolean): PrefixRelation {
  const comparable = normalize ? withoutHyphens(value) : value;
  if (input.startsWith(comparable)) return "reached";
  return comparable.startsWith(input) ? "partial" : "none";
}

function collectSingleThemeRootCandidate(collector: PrefixModeCollector, relation: PrefixRelation, hasLeaf: boolean, hasChildren: boolean, base: string, staticSuffix: string, suppressPartialRoots: boolean) {
  if (relation === "none") return;
  if (relation === "partial" && hasChildren) {
    if (hasLeaf || !suppressPartialRoots) addPrefixModeCandidate(collector, base, true);
    return;
  }
  if (!hasLeaf) return;
  const candidate = base + staticSuffix;
  addPrefixModeCandidate(collector, candidate, (collector.normalize ? withoutHyphens(candidate) : candidate).startsWith(collector.input));
}

interface ThemeKeyFrame {
  depth: number;
  iterator: Generator<string>;
  normalizedMatchedLength: number;
  object: Record<string, unknown>;
  rawMatchedLength: number;
  valueLength: number;
}

interface ThemeValueCursor {
  base: string;
  fragments: string[];
  frames: ThemeKeyFrame[];
  maxCandidateLength: number;
  normalizedInput: string;
  normalizedMatchedLength: number;
  objectIndex: number;
  objects: readonly Record<string, unknown>[];
  rawInput: string;
  rawMatchedLength: number;
  staticSuffix: string;
}

function createThemeValueCursor(objects: readonly Record<string, unknown>[], base: string, staticSuffix: string, rawInput: string, normalizedInput: string, maxCandidateLength: number): ThemeValueCursor {
  return {
    base,
    fragments: [],
    frames: [],
    maxCandidateLength,
    normalizedInput,
    normalizedMatchedLength: matchAppendedPrefix(normalizedInput, 0, base, true),
    objectIndex: 0,
    objects,
    rawInput,
    rawMatchedLength: matchAppendedPrefix(rawInput, 0, base, false),
    staticSuffix,
  };
}

function nextThemeCandidate(cursor: ThemeValueCursor, work: ThemeScanWork): { candidate: string; normalizedMatch: boolean; rawMatch: boolean } | undefined {
  while (!work.truncated) {
    if (!cursor.frames.length) {
      if (cursor.objectIndex >= cursor.objects.length) return;
      const object = cursor.objects[cursor.objectIndex++];
      cursor.frames.push({
        depth: 0,
        iterator: iterateOwnKeys(object),
        normalizedMatchedLength: cursor.normalizedMatchedLength,
        object,
        rawMatchedLength: cursor.rawMatchedLength,
        valueLength: 0,
      });
    }

    const frame = cursor.frames.at(-1)!;
    const next = frame.iterator.next();
    if (next.done) {
      cursor.frames.pop();
      cursor.fragments.length = frame.depth;
      continue;
    }
    if (!consumeThemeScan(work)) return;

    const key = next.value;
    if (!isUsableThemeKey(key)) continue;
    const value = frame.object[key];
    if (value === null || value === undefined) continue;

    const valueLength = frame.valueLength + (frame.depth ? 1 : 0) + key.length;
    if (cursor.base.length + valueLength + cursor.staticSuffix.length + 1 > cursor.maxCandidateLength) continue;
    const fragment = `-${key}`;
    const rawMatchedLength = frame.rawMatchedLength < 0 ? -1 : matchAppendedPrefix(cursor.rawInput, frame.rawMatchedLength, fragment, false);
    const normalizedMatchedLength = frame.normalizedMatchedLength < 0 ? -1 : matchAppendedPrefix(cursor.normalizedInput, frame.normalizedMatchedLength, fragment, true);
    if (rawMatchedLength < 0 && normalizedMatchedLength < 0) continue;

    cursor.fragments.length = frame.depth;
    cursor.fragments.push(key);
    const nested = typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
    if (nested) {
      cursor.frames.push({ depth: frame.depth + 1, iterator: iterateOwnKeys(nested), normalizedMatchedLength, object: nested, rawMatchedLength, valueLength });
    }

    const hasLeaf = !nested || (Object.hasOwn(nested, "DEFAULT") && nested.DEFAULT !== null && nested.DEFAULT !== undefined);
    if (!hasLeaf) continue;
    const rawMatch = completesPrefix(cursor.rawInput, rawMatchedLength, cursor.staticSuffix, false);
    const normalizedMatch = completesPrefix(cursor.normalizedInput, normalizedMatchedLength, cursor.staticSuffix, true);
    if (!rawMatch && !normalizedMatch) continue;
    return {
      candidate: `${cursor.base}-${cursor.fragments.join("-")}${cursor.staticSuffix}`,
      normalizedMatch,
      rawMatch,
    };
  }
}

function completesPrefix(input: string, matchedLength: number, suffix: string, normalize: boolean) {
  if (matchedLength < 0) return false;
  return matchAppendedPrefix(input, matchedLength, suffix, normalize) >= input.length;
}

function mergeBoundedSuggestions(first: readonly string[], second: readonly string[]) {
  const suggestions: string[] = [];
  const seen = new Set<string>();
  let characters = 0;
  const append = (group: readonly string[], limit: number) => {
    for (const suggestion of group) {
      if (suggestions.length === limit) return;
      if (!suggestion || seen.has(suggestion) || suggestion.length > maxFuzzyCandidateLength) continue;
      if (characters + suggestion.length > maxFuzzyCandidateCharacters) return;
      seen.add(suggestion);
      suggestions.push(suggestion);
      characters += suggestion.length;
    }
  };

  append(first, second.length ? maxPrefixFuzzySuggestions : maxSuggestions);
  append(second, maxSuggestions);
  append(first, maxSuggestions);
  return suggestions;
}

interface FlatThemeFrame {
  depth: number;
  iterator: Generator<string>;
  object: Record<string, unknown>;
  valueLength: number;
}

function* iteratePartValues(part: AutocompleteTemplatePart, maxValueLength: number, work: ThemeScanWork): Generator<string> {
  if (part.type === "theme") yield* iterateThemeValues(part.objects, maxValueLength, work);
  else yield* iterateSimplePartValues(part, maxValueLength, work);
}

function* iterateSimplePartValues(part: Exclude<AutocompleteTemplatePart, { type: "theme" }>, maxValueLength: number, work: ThemeScanWork): Generator<string> {
  if (part.type === "static") {
    if (part.value.length <= maxValueLength) yield part.value;
    return;
  }
  if (part.type === "group") {
    for (const value of part.values) {
      if (!consumeThemeScan(work)) return;
      if (value.length <= maxValueLength) yield value;
    }
  }
}

function* iterateThemeValues(objects: readonly Record<string, unknown>[], maxValueLength: number, work: ThemeScanWork): Generator<string> {
  const fragments: string[] = [];
  for (const object of objects) {
    fragments.length = 0;
    const frames: FlatThemeFrame[] = [{ depth: 0, iterator: iterateOwnKeys(object), object, valueLength: 0 }];
    while (frames.length && !work.truncated) {
      const frame = frames.at(-1)!;
      const next = frame.iterator.next();
      if (next.done) {
        frames.pop();
        fragments.length = frame.depth;
        continue;
      }
      if (!consumeThemeScan(work)) return;

      const key = next.value;
      if (!isUsableThemeKey(key)) continue;
      const value = frame.object[key];
      if (value === null || value === undefined) continue;

      const valueLength = frame.valueLength + (frame.depth ? 1 : 0) + key.length;
      if (valueLength > maxValueLength) continue;
      fragments.length = frame.depth;
      fragments.push(key);

      const nested = typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
      if (nested) frames.push({ depth: frame.depth + 1, iterator: iterateOwnKeys(nested), object: nested, valueLength });
      if (!nested || (Object.hasOwn(nested, "DEFAULT") && nested.DEFAULT !== null && nested.DEFAULT !== undefined)) yield fragments.join("-");
    }
  }
}

function collectFuzzyPartValues(parts: readonly AutocompleteTemplatePart[], limits: FuzzyCandidateBudget) {
  const work = createThemeScanWork(limits.maxScans);
  const states = parts.map((part) => ({ done: false, iterator: iteratePartValues(part, limits.maxCandidateLength, work), pending: undefined as string | undefined, seen: new Set<string>(), values: [] as string[] }));
  const valueLimit = parts.length + Math.max(0, limits.maxCandidates - 1);
  let active = states.length;
  let characters = 0;
  let count = 0;
  let truncated = false;
  let missing = states.length;

  while (missing && !work.truncated) {
    let progressed = false;
    for (const state of states) {
      if (!state.values.length && state.pending !== undefined && characters + state.pending.length <= limits.maxCharacters) {
        state.values.push(state.pending);
        characters += state.pending.length;
        state.pending = undefined;
        count++;
        missing--;
        progressed = true;
        continue;
      }
      if (state.done) continue;

      const next = state.iterator.next();
      progressed = true;
      if (next.done) {
        state.done = true;
        active--;
        continue;
      }
      if (state.seen.has(next.value)) continue;
      state.seen.add(next.value);

      if (!state.values.length) {
        if (characters + next.value.length <= limits.maxCharacters) {
          state.values.push(next.value);
          characters += next.value.length;
          count++;
          missing--;
        } else if (state.pending === undefined || next.value.length < state.pending.length) {
          state.pending = next.value;
          truncated = true;
        }
        continue;
      }

      const baseline = state.values[0];
      if (next.value.length < baseline.length) {
        state.values[0] = next.value;
        characters += next.value.length - baseline.length;
        truncated = true;
      }
    }
    if (!progressed) break;
  }

  while (active && count < valueLimit && characters < limits.maxCharacters && !work.truncated) {
    let progressed = false;
    for (const state of states) {
      if (state.done) continue;
      const next = state.iterator.next();
      if (next.done) {
        state.done = true;
        active--;
        continue;
      }
      progressed = true;
      if (state.seen.has(next.value)) continue;
      state.seen.add(next.value);
      if (characters + next.value.length > limits.maxCharacters) {
        truncated = true;
        continue;
      }
      state.values.push(next.value);
      characters += next.value.length;
      count++;
      if (count === valueLimit) break;
    }
    if (!progressed) break;
  }

  truncated ||= work.truncated || active > 0 || missing > 0;
  return { scans: work.initial - work.remaining, truncated, values: states.map((state) => state.values) };
}

export function getFuzzyCandidates(parts: AutocompleteTemplatePart[], budget: Partial<FuzzyCandidateBudget> = {}, query = "") {
  const limits = { ...defaultFuzzyCandidateBudget, ...budget };
  const collected = collectFuzzyPartValues(parts, limits);
  const values = collected.values;
  let scans = collected.scans;
  let directedResult: ReturnType<typeof getQueryDirectedCombination>;
  const getDirectedResult = () => {
    if (directedResult === undefined) {
      const pooled = getPooledQueryDirectedCombination(values, query, limits);
      directedResult = pooled ? { combination: pooled, scans: 0 } : getQueryDirectedCombination(parts, query, limits, Math.max(0, limits.maxScans - scans));
      scans += directedResult.scans;
    }
    return directedResult;
  };
  if (values.some((choices) => !choices.length)) {
    const directed = collected.truncated ? getDirectedResult().combination : undefined;
    if (!directed) return { candidates: [], truncated: collected.truncated, attempts: 0, scans };
    const pool = createFuzzyCandidatePool(limits);
    const work = { remaining: limits.maxAttempts };
    if (consumeFuzzyCandidateAttempt(pool, work, 0)) addFuzzyCandidate(pool, directed);
    return { candidates: [...pool.candidates], truncated: true, attempts: limits.maxAttempts - work.remaining, scans };
  }

  let minimumCandidateCharacters = 0;
  for (const choices of values) {
    let minimumChoiceCharacters = choices[0].length;
    for (let index = 1; index < choices.length; index++) minimumChoiceCharacters = Math.min(minimumChoiceCharacters, choices[index].length);
    minimumCandidateCharacters += minimumChoiceCharacters;
    if (minimumCandidateCharacters > Math.min(limits.maxCandidateLength, limits.maxCharacters)) {
      const directed = collected.truncated ? getDirectedResult().combination : undefined;
      if (!directed) return { candidates: [], truncated: true, attempts: 0, scans };
      const pool = createFuzzyCandidatePool(limits);
      const work = { remaining: limits.maxAttempts };
      if (consumeFuzzyCandidateAttempt(pool, work, 0)) addFuzzyCandidate(pool, directed);
      return { candidates: [...pool.candidates], truncated: true, attempts: limits.maxAttempts - work.remaining, scans };
    }
  }

  let combinationCount = 1;
  let combinationCharacters = 0;
  let truncated = collected.truncated;
  for (const choices of values) {
    if (truncated) continue;

    let choiceCharacters = 0;
    for (const choice of choices) {
      choiceCharacters += choice.length;
      if (choiceCharacters > limits.maxCharacters) break;
    }

    const repeatedCharacters = combinationCharacters * choices.length;
    const addedCharacters = combinationCount * choiceCharacters;
    if (combinationCount > limits.maxCandidates / choices.length || combinationCount > limits.maxAttempts / choices.length || repeatedCharacters > limits.maxCharacters || addedCharacters > limits.maxCharacters - repeatedCharacters) {
      truncated = true;
    } else {
      combinationCount *= choices.length;
      combinationCharacters = repeatedCharacters + addedCharacters;
    }
  }

  const work = { remaining: limits.maxAttempts };
  if (!truncated) {
    const pool = createFuzzyCandidatePool(limits);
    addSourceOrderCombinations(pool, values, combinationCount, work);
    return {
      candidates: [...pool.candidates],
      truncated: false,
      attempts: limits.maxAttempts - work.remaining,
      scans,
    };
  }

  const pool = createFuzzyCandidatePool(limits);
  const canonical = values.map((choices) => choices[0]);
  const variableAxes = values.flatMap((choices, index) => (choices.length > 1 ? [index] : []));
  const directed = getDirectedResult().combination;
  if (directed && consumeFuzzyCandidateAttempt(pool, work, 0)) addFuzzyCandidate(pool, directed);
  if (consumeFuzzyCandidateAttempt(pool, work, 0)) addFuzzyCandidate(pool, canonical);
  const remainingHeuristicAttempts = Math.min(maxFuzzyCandidateAttempts, Math.max(0, work.remaining));
  if (parts.length && remainingHeuristicAttempts > maxFuzzyMatchWork / parts.length) {
    return {
      candidates: [...pool.candidates],
      truncated: true,
      attempts: limits.maxAttempts - work.remaining,
      scans,
    };
  }
  addAxisEndpointCandidates(pool, values, canonical, variableAxes, work);
  addAxisCandidates(pool, values, canonical, variableAxes, work);
  addPairwiseEndpointCandidates(pool, values, canonical, variableAxes, work);
  addPairwiseCandidates(pool, values, canonical, variableAxes, work);
  addSourceOrderCombinations(pool, values, limits.maxAttempts, work, true);

  return {
    candidates: [...pool.candidates],
    truncated: true,
    attempts: limits.maxAttempts - work.remaining,
    scans,
  };
}

function getPooledQueryDirectedCombination(values: readonly string[][], query: string, limits: FuzzyCandidateBudget) {
  if (!query || values.some((choices) => !choices.length)) return;
  const caseSensitive = query !== query.toLowerCase();
  const normalizedQuery = normalizeFuzzyText(query, caseSensitive);
  if (!normalizedQuery || normalizedQuery.length > limits.maxCandidateLength) return;

  const candidateLimit = Math.min(limits.maxCandidateLength, limits.maxCharacters);
  const minimumSuffixLengths = Array.from({ length: values.length + 1 }, () => 0);
  for (let index = values.length - 1; index >= 0; index--) {
    let minimum = values[index][0].length;
    for (let choiceIndex = 1; choiceIndex < values[index].length; choiceIndex++) minimum = Math.min(minimum, values[index][choiceIndex].length);
    minimumSuffixLengths[index] = minimumSuffixLengths[index + 1] + minimum;
  }
  if (minimumSuffixLengths[0] > candidateLimit) return;

  const combination: string[] = [];
  let characters = 0;
  let matched = 0;
  for (let index = 0; index < values.length; index++) {
    let selected: string | undefined;
    let selectedMatched = matched;
    for (const choice of values[index]) {
      if (characters + choice.length + minimumSuffixLengths[index + 1] > candidateLimit) continue;
      const nextMatched = advanceFuzzySubsequence(normalizedQuery, matched, normalizeFuzzyText(choice, caseSensitive));
      const advances = nextMatched > matched;
      const selectedAdvances = selectedMatched > matched;
      const shouldReplace = selected === undefined || (advances && !selectedAdvances) || (advances === selectedAdvances && (choice.length < selected.length || (choice.length === selected.length && nextMatched > selectedMatched)));
      if (!shouldReplace) continue;
      selected = choice;
      selectedMatched = nextMatched;
    }
    if (selected === undefined) return;
    combination.push(selected);
    characters += selected.length;
    matched = selectedMatched;
  }

  if (matched < normalizedQuery.length) return;
  const candidate = combination.join("");
  if (!rankLinearFuzzyCandidate(normalizedQuery, normalizeFuzzyText(candidate, caseSensitive), candidate, 0)) return;
  return combination;
}

function getQueryDirectedCombination(parts: readonly AutocompleteTemplatePart[], query: string, limits: FuzzyCandidateBudget, maxScans: number) {
  const work = createThemeScanWork(maxScans);
  const finish = (combination?: string[]) => ({ combination, scans: work.initial - work.remaining });
  if (!query) return finish();
  const caseSensitive = query !== query.toLowerCase();
  const normalizedQuery = normalizeFuzzyText(query, caseSensitive);
  if (!normalizedQuery || normalizedQuery.length > limits.maxCandidateLength) return finish();

  const candidateLimit = Math.min(limits.maxCandidateLength, limits.maxCharacters);

  interface DirectedState {
    characters: number;
    choice: string;
    matched: number;
    previous?: DirectedState;
  }

  let frontier: DirectedState[] = [{ characters: 0, choice: "", matched: 0 }];
  let matchWork = 0;
  let transitions = 0;
  for (const part of parts) {
    const nextByMatched = new Map<number, DirectedState>();
    const seen = new Set<string>();
    for (const raw of iteratePartValues(part, candidateLimit, work)) {
      if (seen.has(raw)) continue;
      seen.add(raw);
      const choice = { normalized: normalizeFuzzyText(raw, caseSensitive), raw };
      for (const state of frontier) {
        transitions++;
        matchWork += choice.normalized.length;
        if (transitions > maxFuzzyCandidateAttempts || matchWork > maxFuzzyMatchWork) return finish();
        const characters = state.characters + choice.raw.length;
        if (characters > candidateLimit) continue;
        const matched = advanceFuzzySubsequence(normalizedQuery, state.matched, choice.normalized);
        const existing = nextByMatched.get(matched);
        if (existing && existing.characters <= characters) continue;
        nextByMatched.set(matched, { characters, choice: choice.raw, matched, previous: state });
      }
    }
    if (!nextByMatched.size) return finish();

    let shortestDominatingPath = Number.POSITIVE_INFINITY;
    frontier = [...nextByMatched.values()]
      .sort((first, second) => second.matched - first.matched || first.characters - second.characters)
      .filter((state) => {
        if (state.characters >= shortestDominatingPath) return false;
        shortestDominatingPath = state.characters;
        return true;
      });
  }

  const complete = frontier.find((state) => state.matched === normalizedQuery.length);
  if (!complete) return finish();
  const combination = Array.from({ length: parts.length }, () => "");
  let state: DirectedState | undefined = complete;
  for (let index = parts.length - 1; index >= 0; index--) {
    combination[index] = state!.choice;
    state = state!.previous;
  }
  const candidate = combination.join("");
  if (!rankLinearFuzzyCandidate(normalizedQuery, normalizeFuzzyText(candidate, caseSensitive), candidate, 0)) return finish();
  return finish(combination);
}

function advanceFuzzySubsequence(query: string, matched: number, value: string) {
  for (let index = 0; index < value.length && matched < query.length; index++) {
    if (value[index] === query[matched]) matched++;
  }
  return matched;
}

interface FuzzyCandidatePool {
  candidates: Set<string>;
  characters: number;
  maxCandidates: number;
  maxCandidateLength: number;
  maxCharacters: number;
}

function createFuzzyCandidatePool(limits: FuzzyCandidateBudget): FuzzyCandidatePool {
  return {
    candidates: new Set(),
    characters: 0,
    maxCandidateLength: limits.maxCandidateLength,
    maxCandidates: limits.maxCandidates,
    maxCharacters: limits.maxCharacters,
  };
}

function consumeFuzzyCandidateAttempt(pool: FuzzyCandidatePool, work: { remaining: number }, attempts: number) {
  if (attempts >= maxFuzzyCandidateAttempts || work.remaining <= 0 || pool.candidates.size >= pool.maxCandidates || pool.characters >= pool.maxCharacters) return false;
  work.remaining--;
  return true;
}

function addAxisEndpointCandidates(pool: FuzzyCandidatePool, values: readonly string[][], canonical: readonly string[], variableAxes: readonly number[], work: { remaining: number }) {
  let attempts = 0;
  for (const partIndex of variableAxes) {
    if (!consumeFuzzyCandidateAttempt(pool, work, attempts)) return;
    attempts++;
    const combination = canonical.slice();
    combination[partIndex] = values[partIndex].at(-1)!;
    addFuzzyCandidate(pool, combination);
  }
}

function addPairwiseEndpointCandidates(pool: FuzzyCandidatePool, values: readonly string[][], canonical: readonly string[], variableAxes: readonly number[], work: { remaining: number }) {
  let attempts = 0;
  for (let firstAxis = 0; firstAxis < variableAxes.length; firstAxis++) {
    for (let secondAxis = firstAxis + 1; secondAxis < variableAxes.length; secondAxis++) {
      if (!consumeFuzzyCandidateAttempt(pool, work, attempts)) return;
      attempts++;
      const first = variableAxes[firstAxis];
      const second = variableAxes[secondAxis];
      const combination = canonical.slice();
      combination[first] = values[first].at(-1)!;
      combination[second] = values[second].at(-1)!;
      addFuzzyCandidate(pool, combination);
    }
  }
}

function addAxisCandidates(pool: FuzzyCandidatePool, values: readonly string[][], canonical: readonly string[], variableAxes: readonly number[], work: { remaining: number }) {
  let attempts = 0;
  for (const partIndex of variableAxes) {
    for (let choiceIndex = 1; choiceIndex < values[partIndex].length - 1; choiceIndex++) {
      if (!consumeFuzzyCandidateAttempt(pool, work, attempts)) return;
      attempts++;
      const combination = canonical.slice();
      combination[partIndex] = values[partIndex][choiceIndex];
      addFuzzyCandidate(pool, combination);
    }
  }
}

function addPairwiseCandidates(pool: FuzzyCandidatePool, values: readonly string[][], canonical: readonly string[], variableAxes: readonly number[], work: { remaining: number }) {
  let attempts = 0;
  for (let firstAxis = 0; firstAxis < variableAxes.length; firstAxis++) {
    for (let secondAxis = firstAxis + 1; secondAxis < variableAxes.length; secondAxis++) {
      const first = variableAxes[firstAxis];
      const second = variableAxes[secondAxis];
      for (let firstChoice = 1; firstChoice < values[first].length; firstChoice++) {
        for (let secondChoice = 1; secondChoice < values[second].length; secondChoice++) {
          if (firstChoice === values[first].length - 1 && secondChoice === values[second].length - 1) continue;
          if (!consumeFuzzyCandidateAttempt(pool, work, attempts)) return;
          attempts++;
          const combination = canonical.slice();
          combination[first] = values[first][firstChoice];
          combination[second] = values[second][secondChoice];
          addFuzzyCandidate(pool, combination);
        }
      }
    }
  }
}

function addSourceOrderCombinations(pool: FuzzyCandidatePool, values: readonly string[][], scanLimit: number, work: { remaining: number }, skipCanonical = false) {
  if (!values.length) {
    if (consumeFuzzyCandidateAttempt(pool, work, 0)) addFuzzyCandidate(pool, [""]);
    return;
  }
  const indices = values.map(() => 0);
  const variableAxes = values.flatMap((choices, index) => (choices.length > 1 ? [index] : []));
  const advance = () => {
    let axis = variableAxes.length - 1;
    while (axis >= 0) {
      const index = variableAxes[axis];
      indices[index]++;
      if (indices[index] < values[index].length) return true;
      indices[index] = 0;
      axis--;
    }
    return false;
  };
  if (skipCanonical && !advance()) return;

  const attemptLimit = Math.min(scanLimit, maxFuzzyCandidateAttempts);
  for (let attempts = 0; attempts < attemptLimit; attempts++) {
    if (!consumeFuzzyCandidateAttempt(pool, work, attempts)) return;
    addFuzzyCandidate(
      pool,
      values.map((choices, index) => choices[indices[index]]),
    );

    if (!advance()) break;
  }
}

function addFuzzyCandidate(pool: FuzzyCandidatePool, parts: readonly string[]) {
  const remainingCharacters = pool.maxCharacters - pool.characters;
  let rawCharacters = 0;
  for (const part of parts) {
    rawCharacters += part.length;
    if (rawCharacters > Math.min(pool.maxCandidateLength, remainingCharacters)) return;
  }

  const candidate = parts.join("");
  if (pool.candidates.has(candidate) || pool.candidates.size === pool.maxCandidates) return;
  if (pool.characters + candidate.length > pool.maxCharacters) return;
  pool.candidates.add(candidate);
  pool.characters += candidate.length;
}
