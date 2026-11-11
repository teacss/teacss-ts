import type { AutoCompleteExtractorResult, AutoCompleteFunction, AutoCompleteTemplate, SuggestResult, TeacssGenerator } from "@teacss/core";
import { parseClassToken, toArray } from "@teacss/core";
import { LRUCache } from "lru-cache";
import type { FuzzyRanking } from "./fuzzy";
import { createFuzzyRanking, finishFuzzyRanking, rankFuzzyExpansions, rankFuzzySuggestion } from "./fuzzy";
import type { AutocompleteParseError } from "./parse";
import { getTemplateExpansionChoices, parseAutocomplete, suggestAutocompleteStrictPrefix } from "./parse";
import type { AutocompleteOptions, AutocompleteTemplateStatic, ParsedAutocompleteTemplate, TeacssAutocomplete } from "./types";
import { searchAttrKey, searchUsageBoundary } from "./utils";

const maxSuggestions = 1_000;
const maxPrefixSuggestionCharacters = 600_000;
const maxPrefixScannedCharacters = 50_000_000;
const maxPrefixCandidateLength = 60_000;
const maxQueryRecoveryAttempts = 300_000;
const maxParsedTemplateProbes = 50_000;
const maxParsedTemplateDiscoveryScans = 200_000;
const maxAutocompleteCacheSize = 32_000_000;
const maxAutocompleteCacheEntries = 5_000;
const enumerationConcurrency = 128;
const functionTemplateConcurrency = 32;
const functionTemplatePrefixConcurrency = 8;
const functionTemplateGlobalConcurrency = 128;

interface FunctionTemplateLimiter {
  active: number;
  waiters: Array<() => void>;
}

/**
 * The variants a suggestion puts back around a utility, and whether the result
 * may be suggested. As in teacss-rs, a candidate is ranked by its wrapped text
 * and rejected before it takes one of the 1,000 places.
 */
interface CandidateWrap {
  accepts: (candidate: string) => boolean;
  prefix: string;
  suffix: string;
}

const unwrapped: CandidateWrap = { accepts: () => true, prefix: "", suffix: "" };

interface PrefixCandidateCollector {
  attempts: number;
  heap: string[];
  maxAttempts: number;
  maxScannedCharacters: number;
  retained: Set<string>;
  scannedCharacters: number;
  wrap: CandidateWrap;
}

/**
 * What to complete for a cursor `at` characters into `token`, and the text every
 * candidate is followed by. In the body, the text before the cursor plus the `!`
 * and conditions, which `suggest` puts back (`p:|4@hover` completes `p:@hover`);
 * in a condition, the text before the cursor, followed by the later conditions.
 */
function completionInput(token: string, at: number) {
  const { body, conditions, important } = parseClassToken(token);
  let segmentEnd = body.length + (important ? 1 : 0);
  if (at <= segmentEnd) return { input: token.slice(0, at) + token.slice(Math.max(at, body.length)), rest: "" };
  for (const condition of conditions) {
    segmentEnd += 1 + condition.length;
    if (at <= segmentEnd) break;
  }
  return { input: token.slice(0, at), rest: token.slice(segmentEnd) };
}

function createFunctionTemplateLimiter(): FunctionTemplateLimiter {
  return { active: 0, waiters: [] };
}

function isAsciiDigit(code: number) {
  return code >= 48 && code <= 57;
}

function hasAsciiDigit(value: string) {
  for (let index = 0; index < value.length; index++) {
    if (isAsciiDigit(value.charCodeAt(index))) return true;
  }
  return false;
}

function compareNatural(first: string, second: string) {
  let firstIndex = 0;
  let secondIndex = 0;

  while (firstIndex < first.length && secondIndex < second.length) {
    const firstCode = first.charCodeAt(firstIndex);
    const secondCode = second.charCodeAt(secondIndex);
    const firstDigit = isAsciiDigit(firstCode);
    const secondDigit = isAsciiDigit(secondCode);
    if (firstDigit && secondDigit) {
      let firstEnd = firstIndex + 1;
      let secondEnd = secondIndex + 1;
      while (firstEnd < first.length && isAsciiDigit(first.charCodeAt(firstEnd))) firstEnd++;
      while (secondEnd < second.length && isAsciiDigit(second.charCodeAt(secondEnd))) secondEnd++;

      let firstNumber = firstIndex;
      let secondNumber = secondIndex;
      while (firstNumber < firstEnd - 1 && first.charCodeAt(firstNumber) === 48) firstNumber++;
      while (secondNumber < secondEnd - 1 && second.charCodeAt(secondNumber) === 48) secondNumber++;
      const firstNumberLength = firstEnd - firstNumber;
      const secondNumberLength = secondEnd - secondNumber;
      if (firstNumberLength !== secondNumberLength) return firstNumberLength < secondNumberLength ? -1 : 1;
      while (firstNumber < firstEnd) {
        const difference = first.charCodeAt(firstNumber) - second.charCodeAt(secondNumber);
        if (difference) return difference < 0 ? -1 : 1;
        firstNumber++;
        secondNumber++;
      }

      firstIndex = firstEnd;
      secondIndex = secondEnd;
      continue;
    }

    if (firstCode !== secondCode) return firstCode < secondCode ? -1 : 1;
    firstIndex++;
    secondIndex++;
  }

  if (firstIndex !== first.length || secondIndex !== second.length) return firstIndex === first.length ? -1 : 1;
  return 0;
}

function comparePrefixSuggestions(first: string, second: string) {
  const firstHasDigit = hasAsciiDigit(first);
  const secondHasDigit = hasAsciiDigit(second);
  if (firstHasDigit !== secondHasDigit) return firstHasDigit ? 1 : -1;

  const collated = compareNatural(first, second);
  if (collated) return collated;
  if (first === second) return 0;
  return first < second ? -1 : 1;
}

function createPrefixCandidateCollector(wrap = unwrapped, maxAttempts = maxQueryRecoveryAttempts, maxScannedCharacters = maxPrefixScannedCharacters): PrefixCandidateCollector {
  return { attempts: 0, heap: [], maxAttempts, maxScannedCharacters, retained: new Set(), scannedCharacters: 0, wrap };
}

function hasPrefixCandidateBudget(collector: PrefixCandidateCollector) {
  return collector.attempts < collector.maxAttempts && collector.scannedCharacters < collector.maxScannedCharacters;
}

function addPrefixCandidate(collector: PrefixCandidateCollector, utility: string) {
  if (!hasPrefixCandidateBudget(collector)) return false;
  collector.attempts++;
  if (!utility || utility.length > maxPrefixCandidateLength || utility.length > collector.maxScannedCharacters - collector.scannedCharacters) return true;
  const candidate = collector.wrap.prefix + utility + collector.wrap.suffix;
  if (collector.retained.has(candidate)) return true;
  collector.scannedCharacters += utility.length;
  const ranksWithin = collector.heap.length < maxSuggestions || comparePrefixSuggestions(candidate, collector.heap[0]) < 0;
  if (ranksWithin && collector.wrap.accepts(candidate)) retainPrefixCandidate(collector, candidate);
  return true;
}

function retainPrefixCandidate(collector: PrefixCandidateCollector, candidate: string) {
  if (!candidate || collector.retained.has(candidate) || candidate.length > maxPrefixCandidateLength) return;
  if (collector.heap.length < maxSuggestions) {
    collector.heap.push(candidate);
    collector.retained.add(candidate);
    siftPrefixCandidateUp(collector.heap, collector.heap.length - 1);
    return;
  }
  if (comparePrefixSuggestions(candidate, collector.heap[0]) >= 0) return;
  collector.retained.delete(collector.heap[0]);
  collector.heap[0] = candidate;
  collector.retained.add(candidate);
  siftPrefixCandidateDown(collector.heap, 0);
}

function siftPrefixCandidateUp(heap: string[], start: number) {
  let index = start;
  while (index > 0) {
    const parent = Math.floor((index - 1) / 2);
    if (comparePrefixSuggestions(heap[parent], heap[index]) >= 0) return;
    [heap[parent], heap[index]] = [heap[index], heap[parent]];
    index = parent;
  }
}

function siftPrefixCandidateDown(heap: string[], start: number) {
  let index = start;
  while (true) {
    const left = index * 2 + 1;
    if (left >= heap.length) return;
    const right = left + 1;
    const worse = right < heap.length && comparePrefixSuggestions(heap[right], heap[left]) > 0 ? right : left;
    if (comparePrefixSuggestions(heap[index], heap[worse]) >= 0) return;
    [heap[index], heap[worse]] = [heap[worse], heap[index]];
    index = worse;
  }
}

function finishPrefixCandidates(collector: PrefixCandidateCollector) {
  const selected: string[] = [];
  let characters = 0;
  for (const candidate of collector.heap.sort(comparePrefixSuggestions)) {
    if (characters + candidate.length > maxPrefixSuggestionCharacters) continue;
    selected.push(candidate);
    characters += candidate.length;
  }
  return selected;
}

function distributedRangeBudget(total: number, start: number, length: number, count: number) {
  return Math.floor(((start + length) * total) / count) - Math.floor((start * total) / count);
}

function* interleaveCandidateSources(sources: readonly (readonly string[])[]) {
  const active = sources.filter((source) => source.length).map((source) => ({ index: 0, source }));
  let cursor = 0;
  while (active.length) {
    const current = active[cursor];
    yield current.source[current.index++];
    if (current.index === current.source.length) active.splice(cursor, 1);
    else cursor++;
    if (cursor === active.length) cursor = 0;
  }
}

function getLeadingStatic(parsed: ParsedAutocompleteTemplate) {
  let leading = "";
  for (const part of parsed.parts) {
    if (part.type !== "static") break;
    leading += part.value;
  }
  return leading;
}

function ranksAfter(parsed: ParsedAutocompleteTemplate, last: string, { prefix, suffix }: CandidateWrap) {
  const alwaysHasDigit = hasAsciiDigit(prefix) || hasAsciiDigit(suffix) || parsed.parts.some((part) => (part.type === "static" ? hasAsciiDigit(part.value) : part.type === "group" && part.values.every(hasAsciiDigit)));
  if (alwaysHasDigit !== hasAsciiDigit(last)) return alwaysHasDigit;
  return compareNatural(prefix + getLeadingStatic(parsed), last) > 0;
}

function orderParsedTemplatesForQuery(parsedTemplates: readonly ParsedAutocompleteTemplate[], input: string) {
  if (!input) return { matchableCount: parsedTemplates.length, reachedCount: 0, templates: [...parsedTemplates] };

  const normalizedInput = input.replace(/-/g, "");
  const compatible: Array<{ category: number; index: number; parsed: ParsedAutocompleteTemplate; prefixLength: number }> = [];
  const unanchored: ParsedAutocompleteTemplate[] = [];
  const remaining: ParsedAutocompleteTemplate[] = [];

  for (let index = 0; index < parsedTemplates.length; index++) {
    const parsed = parsedTemplates[index];
    const leading = getLeadingStatic(parsed);
    const normalizedLeading = leading.replace(/-/g, "");
    let category = -1;
    if (leading && input.startsWith(leading)) category = 0;
    else if (normalizedLeading && normalizedInput.startsWith(normalizedLeading)) category = 1;
    else if (leading.startsWith(input)) category = 2;
    else if (normalizedLeading.startsWith(normalizedInput)) category = 3;
    if (category >= 0) compatible.push({ category, index, parsed, prefixLength: category < 2 ? (category ? normalizedLeading.length : leading.length) : 0 });
    else if (normalizedLeading) remaining.push(parsed);
    else unanchored.push(parsed);
  }

  compatible.sort((first, second) => first.category - second.category || second.prefixLength - first.prefixLength || first.index - second.index);
  return {
    matchableCount: compatible.length + unanchored.length,
    reachedCount: compatible.filter(({ category }) => category < 2).length,
    templates: [...compatible.map(({ parsed }) => parsed), ...unanchored, ...remaining],
  };
}

async function mapWithConcurrency<Input, Output>(values: readonly Input[], concurrency: number, transform: (value: Input) => Promise<Output>) {
  const results = new Array<Output>(values.length);
  let nextIndex = 0;
  let stopped = false;
  const workers = Array.from({ length: Math.min(concurrency, values.length) }, async () => {
    while (!stopped && nextIndex < values.length) {
      const index = nextIndex++;
      try {
        results[index] = await transform(values[index]);
      } catch (error) {
        stopped = true;
        throw error;
      }
    }
  });
  await Promise.all(workers);
  return results;
}

function selectPrefixSourceCandidates(utilities: Iterable<string>, wrap = unwrapped) {
  const collector = createPrefixCandidateCollector(wrap);
  for (const utility of utilities) {
    if (!addPrefixCandidate(collector, utility)) break;
  }
  return finishPrefixCandidates(collector);
}

function* iteratePrefixMatches(candidates: readonly string[], input: string) {
  for (const candidate of candidates) {
    if (candidate.startsWith(input)) yield candidate;
  }
}

export function createAutocomplete(generator: TeacssGenerator, options: AutocompleteOptions = {}): TeacssAutocomplete {
  const templateCache = new Map<string, ParsedAutocompleteTemplate>();
  const cache = new LRUCache<string, string[]>({
    max: maxAutocompleteCacheEntries,
    maxSize: maxAutocompleteCacheSize,
    sizeCalculation: (suggestions, input) => Math.max(1, input.length * 2 + suggestions.reduce((size, suggestion) => size + suggestion.length * 2 + 8, 0)),
  });
  const errorCache = new Map<string, AutocompleteParseError[]>();

  let currentConfig = generator.config;
  let resetEpoch = 0;
  let staticUtils: string[] = [];
  let sortedStaticUtils: string[] | undefined;
  let conditionNames: string[] = [];
  const matchedUtils = new Set<string>();

  const templates: (AutoCompleteTemplate | AutoCompleteFunction)[] = [];
  const pendingSuggestions = new Map<string, Promise<string[]>>();
  const requestEpochWaiters = new Set<() => void>();
  let functionTemplateLimiter = createFunctionTemplateLimiter();

  const { matchType = "prefix", throwErrors = true } = options;

  reset();

  return {
    suggest,
    suggestInFile,
    templates,
    cache,
    errorCache,
    reset,
    /**
     * Enumerate possible suggestions from 'aa' - 'zz'
     */
    enumerate,
  };

  async function enumerate() {
    const a2z = Array.from("abcdefghijklmnopqrstuvwxyz");
    const a2zd = [...a2z, "-"];
    const keys = a2z.flatMap((i) => [i, ...a2zd.map((j) => `${i}${j}`)]);

    while (true) {
      ensureCurrentConfig();
      const requestConfig = currentConfig;
      const requestEpoch = resetEpoch;
      const matched = new Set<string>();

      if (!(await collectEnumeratedSuggestions(keys, matched, requestConfig, requestEpoch, (key) => key))) continue;

      const expanded = [...matched].filter((i) => /^\w+$/.test(i) && i.length > 3);
      if (!(await collectEnumeratedSuggestions(expanded, matched, requestConfig, requestEpoch, (value) => `${value}-`))) continue;

      return matched;
    }
  }

  async function collectEnumeratedSuggestions(values: readonly string[], matched: Set<string>, requestConfig: TeacssGenerator["config"], requestEpoch: number, toInput: (value: string) => string) {
    for (let start = 0; start < values.length; start += enumerationConcurrency) {
      const batch = Promise.all(values.slice(start, start + enumerationConcurrency).map((value) => suggest(toInput(value))));
      const completed = await settleBeforeRequestChange(batch, requestConfig, requestEpoch);
      if (completed.stale) return false;
      for (const suggestions of completed.value) {
        for (const suggestion of suggestions) matched.add(suggestion);
      }
    }
    return true;
  }

  async function suggest(input: string, allowsEmptyInput = false) {
    ensureCurrentConfig();
    if (!allowsEmptyInput && input.length < 1) return [];
    if (cache.has(input)) return cache.get(input)!;
    const pending = pendingSuggestions.get(input);
    if (pending) return pending;

    const request = resolveSuggestion(input, allowsEmptyInput);
    pendingSuggestions.set(input, request);
    try {
      return await request;
    } finally {
      if (pendingSuggestions.get(input) === request) pendingSuggestions.delete(input);
    }
  }

  async function resolveSuggestion(input: string, allowsEmptyInput: boolean): Promise<string[]> {
    while (true) {
      ensureCurrentConfig();
      const requestConfig = currentConfig;
      const requestEpoch = resetEpoch;
      if (!allowsEmptyInput && input.length < 1) return [];
      if (cache.has(input)) return cache.get(input)!;

      const attributify = requestConfig.presets.find((i) => i.name === "@teacss/preset-attributify");
      const attributifyPrefix = attributify?.options?.prefix;
      const _input = attributifyPrefix ? (input.startsWith(attributifyPrefix) ? input.slice(attributifyPrefix.length) : input.replace(`:${attributifyPrefix}`, ":")) : input;

      // match and ignore existing variants
      const matchedResult = await settleBeforeRequestChange(generator.matchVariants(_input), requestConfig, requestEpoch);
      if (matchedResult.stale) continue;

      const fuzzyRanking = matchType === "fuzzy" ? createFuzzyRanking(input, maxSuggestions) : undefined;
      const suggested = await settleBeforeRequestChange(
        Promise.all(
          matchedResult.value.map(async ([, processed]) => {
            // A variant that consumed the whole token leaves no utility body to
            // complete. Conditions and importance come *after* the utility, so
            // the consumed text is not a prefix of any suggestion — pasting it
            // in front turned `@hover` into `@hoveraccent-color:auto`, a full
            // thousand of which match no rule. An empty input is the separate,
            // legitimate case where every utility is a candidate.
            if (!processed && _input) return [];
            let idx = processed ? input.indexOf(processed) : input.length;
            // This input contains variants that modifies the processed part,
            // autocomplete will need to reverse it which is not possible
            if (idx === -1) idx = 0;
            const variantPrefix = input.slice(0, idx);
            const variantSuffix = input.slice(idx + processed.length);

            if (fuzzyRanking) {
              await rankFuzzySources(fuzzyRanking, processed, variantPrefix, variantSuffix, requestConfig, requestEpoch);
              return [];
            }
            const wrap = wrapUtilities(variantPrefix, variantSuffix);
            const self = suggestSelf(processed, requestConfig, requestEpoch).then((utilities) => selectPrefixSourceCandidates(utilities, wrap));
            const sources = [self, suggestStatic(processed, wrap), suggestInstanceCache(processed, wrap), suggestFromTemplates(processed, wrap, requestConfig, requestEpoch)];
            return selectPrefixSourceCandidates((await Promise.all(sources)).flat());
          }),
        ),
        requestConfig,
        requestEpoch,
      );
      if (suggested.stale) continue;
      let result = suggested.value.flat();
      const variantStripped = matchedResult.value.some(([, processed]) => processed !== _input && _input.includes(processed));
      const conditions = variantStripped ? [] : suggestConditions(input);

      if (fuzzyRanking) {
        for (const condition of conditions) rankFuzzySuggestion(fuzzyRanking, condition);
        result = finishFuzzyRanking(fuzzyRanking, maxPrefixSuggestionCharacters);
      } else result = selectPrefixSourceCandidates([...result, ...conditions]);
      if (isStaleRequest(requestConfig, requestEpoch)) continue;
      cache.set(input, result);
      return result;
    }
  }

  async function suggestInFile(content: string, cursor: number): Promise<SuggestResult | undefined> {
    ensureCurrentConfig();
    const requestConfig = currentConfig;
    const requestEpoch = resetEpoch;
    const isInsideAttrValue = searchAttrKey(content, cursor) !== undefined;

    // try resolve by extractors
    const extracted = await settleBeforeRequestChange(searchUsageByExtractor(content, cursor, requestConfig), requestConfig, requestEpoch);
    if (extracted.stale) return suggestInFile(content, cursor);
    const byExtractor = extracted.value;
    if (byExtractor) {
      const suggestions = await suggest(byExtractor.extracted, isInsideAttrValue);
      if (isStaleRequest(requestConfig, requestEpoch)) return suggestInFile(content, cursor);
      const formatted = byExtractor.transformSuggestions ? byExtractor.transformSuggestions(suggestions) : suggestions;
      return {
        suggestions: suggestions.map((v, i) => [v, formatted[i]] as [string, string]),
        resolveReplacement: byExtractor.resolveReplacement,
      };
    }

    // regular resolve
    const regular = searchUsageBoundary(
      content,
      cursor,
      requestConfig.presets.some((i) => i.name === "@teacss/preset-attributify"),
    );
    if (!regular) return;
    const { input, rest } = completionInput(regular.content, cursor - regular.start);
    const suggestions = await suggest(input, isInsideAttrValue);
    if (isStaleRequest(requestConfig, requestEpoch)) return suggestInFile(content, cursor);
    return {
      suggestions: suggestions.map((v) => [v + rest, v + rest] as [string, string]),
      resolveReplacement: (suggestion) => ({
        start: regular.start,
        end: regular.end,
        replacement: suggestion,
      }),
    };
  }

  async function searchUsageByExtractor(content: string, cursor: number, requestConfig: TeacssGenerator["config"]): Promise<AutoCompleteExtractorResult | null> {
    if (!requestConfig.autocomplete.extractors.length) return null;
    for (const extractor of requestConfig.autocomplete.extractors) {
      const res = await extractor.extract({ content, cursor });
      if (res) return res;
    }
    return null;
  }

  async function suggestSelf(input: string, requestConfig: TeacssGenerator["config"], requestEpoch: number) {
    const i = await generator.parseToken(input, "-");
    if (i && !isStaleRequest(requestConfig, requestEpoch)) {
      matchedUtils.delete(input);
      matchedUtils.add(input);
      if (matchedUtils.size > maxAutocompleteCacheEntries) matchedUtils.delete(matchedUtils.values().next().value!);
    }
    return i ? [input] : [];
  }

  async function suggestStatic(input: string, wrap: CandidateWrap) {
    sortedStaticUtils ??= [...staticUtils].sort(comparePrefixSuggestions);
    return selectPrefixSourceCandidates(iteratePrefixMatches(sortedStaticUtils, input), wrap);
  }

  function suggestConditions(input: string) {
    const { body, conditions } = parseClassToken(input);
    const partial = conditions.at(-1);
    if (!body || partial === undefined) return [];
    const head = input.slice(0, input.length - partial.length);
    return conditionNames
      .filter((name) => matchType === "fuzzy" || name.startsWith(partial))
      .map((name) => head + name)
      .filter((suggestion) => !generator.isBlocked(suggestion));
  }

  async function suggestInstanceCache(input: string, wrap: CandidateWrap) {
    return selectPrefixSourceCandidates(iterateMatchingCacheKeys(input), wrap);
  }

  function* iterateMatchingCacheKeys(input: string) {
    for (const key of matchedUtils) {
      if (key.startsWith(input)) yield key;
    }
    for (const [raw, matched] of generator.cache) {
      if (!matched) continue;
      const key = raw.replace(/ -$/, "");
      if (key.startsWith(input)) yield key;
    }
  }

  async function suggestFromTemplates(input: string, wrap: CandidateWrap, requestConfig: TeacssGenerator["config"], requestEpoch: number) {
    const functionTemplates = templates.filter((template): template is AutoCompleteFunction => typeof template === "function");
    const parsedSuggestions = suggestParsedTemplateCompletions(input, wrap);
    const functionSuggestions = await suggestFunctionTemplateCompletions(functionTemplates, input, wrap, requestConfig, requestEpoch);
    return [...parsedSuggestions, ...functionSuggestions];
  }

  async function rankFuzzySources(ranking: FuzzyRanking, input: string, prefix: string, suffix: string, requestConfig: TeacssGenerator["config"], requestEpoch: number) {
    const accept = wrapUtilities(prefix, suffix).accepts;
    const rank = (utility: string) => rankFuzzySuggestion(ranking, prefix + utility + suffix, accept);

    for (const utility of await suggestSelf(input, requestConfig, requestEpoch)) rank(utility);
    const functionTemplates = templates.filter((template): template is AutoCompleteFunction => typeof template === "function");
    for (let start = 0; start < functionTemplates.length; start += functionTemplateConcurrency) {
      const batch = await mapWithConcurrency(functionTemplates.slice(start, start + functionTemplateConcurrency), functionTemplateConcurrency, (template) => callFunctionTemplate(template, input, requestConfig, requestEpoch));
      if (isStaleRequest(requestConfig, requestEpoch)) return;
      for (const values of batch) if (Array.isArray(values)) for (const utility of values) rank(utility);
    }
    for (const utility of staticUtils) rank(utility);
    for (const utility of iterateMatchingCacheKeys(input)) rank(utility);
    const themeLeaves = new Map<Record<string, unknown>, string[] | undefined>();
    for (const parsed of orderParsedTemplatesForQuery([...templateCache.values()], input).templates) {
      const choices = getTemplateExpansionChoices(parsed.parts, themeLeaves);
      if (choices) rankFuzzyExpansions(ranking, choices, prefix, suffix, accept);
    }
  }

  async function suggestFunctionTemplateCompletions(functionTemplates: readonly AutoCompleteFunction[], input: string, wrap: CandidateWrap, requestConfig: TeacssGenerator["config"], requestEpoch: number) {
    if (!functionTemplates.length) return [];
    const collector = createPrefixCandidateCollector();
    const spareCollector = createPrefixCandidateCollector(wrap);
    for (let start = 0; start < functionTemplates.length; start += functionTemplatePrefixConcurrency) {
      const batch = await mapWithConcurrency(functionTemplates.slice(start, start + functionTemplatePrefixConcurrency), functionTemplatePrefixConcurrency, (template) => callFunctionTemplate(template, input, requestConfig, requestEpoch));
      if (isStaleRequest(requestConfig, requestEpoch)) return [];
      const batchAttemptBudget = distributedRangeBudget(maxQueryRecoveryAttempts, start, batch.length, functionTemplates.length);
      const batchCharacterBudget = distributedRangeBudget(maxPrefixScannedCharacters, start, batch.length, functionTemplates.length);
      const batchCollector = createPrefixCandidateCollector(wrap, batchAttemptBudget, batchCharacterBudget);
      const batchSource = interleaveCandidateSources(batch.filter((values): values is string[] => !!values?.length));
      while (hasPrefixCandidateBudget(batchCollector)) {
        const next = batchSource.next();
        if (next.done) break;
        addPrefixCandidate(batchCollector, next.value);
      }
      for (const candidate of finishPrefixCandidates(batchCollector)) {
        retainPrefixCandidate(collector, candidate);
      }
      const fairOverflowCollector = createPrefixCandidateCollector(wrap, batchAttemptBudget, batchCharacterBudget);
      while (hasPrefixCandidateBudget(fairOverflowCollector)) {
        const next = batchSource.next();
        if (next.done) break;
        addPrefixCandidate(fairOverflowCollector, next.value);
      }
      for (const candidate of finishPrefixCandidates(fairOverflowCollector)) {
        retainPrefixCandidate(collector, candidate);
      }
      while (hasPrefixCandidateBudget(spareCollector)) {
        const next = batchSource.next();
        if (next.done) break;
        addPrefixCandidate(spareCollector, next.value);
      }
    }
    for (const candidate of finishPrefixCandidates(spareCollector)) retainPrefixCandidate(collector, candidate);
    return finishPrefixCandidates(collector);
  }

  async function callFunctionTemplate(template: AutoCompleteFunction, input: string, requestConfig: TeacssGenerator["config"], requestEpoch: number) {
    const limiter = functionTemplateLimiter;
    await acquireFunctionTemplateSlot(limiter);
    try {
      if (isStaleRequest(requestConfig, requestEpoch)) return;
      try {
        return await template(input);
      } catch {
        return;
      }
    } finally {
      releaseFunctionTemplateSlot(limiter);
    }
  }

  async function acquireFunctionTemplateSlot(limiter: FunctionTemplateLimiter) {
    if (limiter.active < functionTemplateGlobalConcurrency) {
      limiter.active++;
      return;
    }
    await new Promise<void>((resolve) => limiter.waiters.push(resolve));
  }

  function releaseFunctionTemplateSlot(limiter: FunctionTemplateLimiter) {
    const next = limiter.waiters.shift();
    if (next) next();
    else limiter.active--;
  }

  function suggestParsedTemplateCompletions(input: string, wrap: CandidateWrap) {
    const collector = createPrefixCandidateCollector(wrap);
    let attempts = 0;
    let characters = 0;
    let scans = 0;
    const expand = (parsedTemplates: readonly ParsedAutocompleteTemplate[], reachedCount: number) => {
      const outgrown: ParsedAutocompleteTemplate[] = [];
      for (let index = 0; index < parsedTemplates.length; index++) {
        const remainingAttempts = maxQueryRecoveryAttempts - attempts;
        const remainingCharacters = maxPrefixScannedCharacters - characters;
        const remainingScans = maxParsedTemplateDiscoveryScans - scans;
        if (remainingCharacters <= 0 || remainingAttempts <= 0 || remainingScans <= 0 || !hasPrefixCandidateBudget(collector)) break;
        if (collector.heap.length === maxSuggestions && ranksAfter(parsedTemplates[index], collector.heap[0], wrap)) continue;

        const remainingTemplates = (index < reachedCount ? reachedCount : parsedTemplates.length) - index;
        const templateAttempts = Math.max(1, Math.floor(remainingAttempts / remainingTemplates));
        const generated = suggestAutocompleteStrictPrefix(parsedTemplates[index], input, {
          maxAttempts: templateAttempts,
          maxCandidateLength: maxPrefixCandidateLength,
          maxCandidates: templateAttempts,
          maxCharacters: Math.max(1, Math.floor(remainingCharacters / remainingTemplates)),
          maxScans: Math.max(1, Math.floor(remainingScans / remainingTemplates)),
        });
        attempts += generated.attempts;
        characters += generated.characters;
        scans += generated.scans;
        if (generated.truncated || generated.attempts >= templateAttempts) outgrown.push(parsedTemplates[index]);
        for (const candidate of generated.suggestions) {
          if (!addPrefixCandidate(collector, candidate)) break;
        }
      }
      return outgrown;
    };

    const { matchableCount, reachedCount, templates } = orderParsedTemplatesForQuery([...templateCache.values()], input);
    const outgrown = expand(templates.slice(0, Math.min(matchableCount, maxParsedTemplateProbes)), reachedCount);
    expand(outgrown, 0);
    return finishPrefixCandidates(collector);
  }

  function reset() {
    const nextConfig = generator.config;
    const nextStaticUtils = [...Object.keys(nextConfig.rulesStaticMap), ...nextConfig.shortcuts.filter((i) => typeof i[0] === "string").map((i) => i[0] as string)];
    const nextTemplates = [...(nextConfig.autocomplete.templates || []), ...nextConfig.rulesDynamic.flatMap((i) => toArray(i?.[2]?.autocomplete || [])), ...nextConfig.shortcuts.flatMap((i) => toArray(i?.[2]?.autocomplete || [])), ...nextConfig.variants.flatMap((v) => toArray(v.autocomplete || []))];
    const nextTemplateCache = new Map<string, ParsedAutocompleteTemplate>();
    const nextErrorCache = new Map<string, AutocompleteParseError[]>();
    const nextConditionNames = new Set<string>();

    for (const template of nextTemplates) {
      if (typeof template !== "function") {
        if (template.startsWith("@")) {
          nextConditionNames.add(template.slice(1));
          continue;
        }
        if (nextTemplateCache.has(template) || nextErrorCache.has(template)) {
          continue;
        }
        const parsed = parseAutocomplete(template, nextConfig.theme, nextConfig.autocomplete.shorthands);
        if (parsed.errors.length) {
          nextErrorCache.set(template, parsed.errors);
        }
        nextTemplateCache.set(template, parsed);
      }
    }

    for (const template of nextConfig.autocomplete.templates || []) {
      if (typeof template !== "string" || nextErrorCache.has(template)) continue;
      const parts = nextTemplateCache.get(template)?.parts;
      if (!parts?.every((part): part is AutocompleteTemplateStatic => part.type === "static")) continue;
      nextTemplateCache.delete(template);
      nextStaticUtils.push(parts.map((part) => part.value).join(""));
    }

    if (nextErrorCache.size && throwErrors) {
      errorCache.clear();
      for (const [template, errors] of nextErrorCache) errorCache.set(template, errors);
      const message = Array.from(nextErrorCache.values())
        .flat()
        .map((error) => error.toString())
        .join("\n");
      throw new Error(message);
    }

    resetEpoch++;
    for (const notify of [...requestEpochWaiters]) notify();
    currentConfig = nextConfig;
    staticUtils = nextStaticUtils;
    sortedStaticUtils = undefined;
    conditionNames = [...nextConditionNames];
    templates.length = 0;
    templates.push(...nextTemplates);
    templateCache.clear();
    for (const [template, parsed] of nextTemplateCache) templateCache.set(template, parsed);
    cache.clear();
    pendingSuggestions.clear();
    functionTemplateLimiter = createFunctionTemplateLimiter();
    errorCache.clear();
    for (const [template, errors] of nextErrorCache) errorCache.set(template, errors);
    matchedUtils.clear();
  }

  function ensureCurrentConfig() {
    if (currentConfig !== generator.config) reset();
  }

  function isStaleRequest(requestConfig: TeacssGenerator["config"], requestEpoch: number) {
    return requestConfig !== generator.config || requestEpoch !== resetEpoch;
  }

  function settleBeforeRequestChange<T>(operation: T | PromiseLike<T>, requestConfig: TeacssGenerator["config"], requestEpoch: number) {
    return new Promise<{ stale: true } | { stale: false; value: T }>((resolve, reject) => {
      let settled = false;
      const finish = (result: { stale: true } | { stale: false; value: T }) => {
        if (settled) return;
        settled = true;
        unsubscribe();
        requestEpochWaiters.delete(onEpochChange);
        resolve(result);
      };
      const onEpochChange = () => finish({ stale: true });
      const unsubscribe = generator.events.on("config", (config) => {
        if (config !== requestConfig) onEpochChange();
      });
      requestEpochWaiters.add(onEpochChange);
      Promise.resolve(operation).then(
        (value) => finish({ stale: false, value }),
        (error) => {
          if (settled) return;
          settled = true;
          unsubscribe();
          requestEpochWaiters.delete(onEpochChange);
          reject(error);
        },
      );
      if (isStaleRequest(requestConfig, requestEpoch)) onEpochChange();
    });
  }

  function wrapUtilities(prefix: string, suffix: string): CandidateWrap {
    return {
      accepts(candidate) {
        const utility = candidate.slice(prefix.length, candidate.length - suffix.length);
        return !!utility && !utility.endsWith("-") && !generator.isBlocked(utility) && (candidate === utility || !generator.isBlocked(candidate));
      },
      prefix,
      suffix,
    };
  }
}
