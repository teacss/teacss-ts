import type { AutoCompleteExtractorResult, AutoCompleteFunction, AutoCompleteTemplate, SuggestResult, TeacssGenerator } from "@teacss/core";
import { parseClassToken, toArray, uniq } from "@teacss/core";
import { byLengthAsc, byStartAsc, Fzf } from "fzf";
import { LRUCache } from "lru-cache";
import type { AutocompleteParseError } from "./parse";
import { defaultFuzzyCandidateBudget, getFuzzyCandidates, parseAutocomplete, selectBoundedFuzzyCandidates, shouldUseLinearFuzzyMatch, suggestAutocompletePrefix, suggestAutocompleteStrictPrefix } from "./parse";
import type { AutocompleteOptions, ParsedAutocompleteTemplate, TeacssAutocomplete } from "./types";
import { searchAttrKey, searchUsageBoundary } from "./utils";

const maxSuggestions = 1_000;
const maxPrefixSuggestions = 750;
const maxPrefixSuggestionCharacters = 600_000;
const maxPrefixScannedCharacters = 50_000_000;
const maxPrefixCandidateLength = 60_000;
const maxQueryRecoveryAttempts = 300_000;
const maxQueryRecoveryCharacters = 60_000;
const maxParsedTemplateProbes = 50_000;
const maxParsedTemplateDiscoveryScans = 200_000;
const maxAutocompleteCacheSize = 32_000_000;
const maxAutocompleteCacheEntries = 5_000;
const enumerationConcurrency = 128;
const functionTemplateConcurrency = 32;
const functionTemplatePrefixConcurrency = 8;
const functionTemplateGlobalConcurrency = 128;
const aggregateFuzzyBudget = {
  ...defaultFuzzyCandidateBudget,
  maxAttempts: 15_000,
  maxCandidates: 15_000,
  maxCharacters: 600_000,
  maxScans: 300_000,
};

interface FunctionTemplateLimiter {
  active: number;
  waiters: Array<() => void>;
}

interface PrefixCandidateCollector {
  attempts: number;
  heap: string[];
  limit: number;
  maxAttempts: number;
  maxScannedCharacters: number;
  retained: Set<string>;
  scannedCharacters: number;
}

interface CandidateWork {
  attempts: number;
  characters: number;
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

function createPrefixCandidateCollector(limit: number, maxAttempts = maxQueryRecoveryAttempts, maxScannedCharacters = maxPrefixScannedCharacters): PrefixCandidateCollector {
  return { attempts: 0, heap: [], limit, maxAttempts, maxScannedCharacters, retained: new Set(), scannedCharacters: 0 };
}

function hasPrefixCandidateBudget(collector: PrefixCandidateCollector) {
  return collector.attempts < collector.maxAttempts && collector.scannedCharacters < collector.maxScannedCharacters;
}

function addPrefixCandidate(collector: PrefixCandidateCollector, candidate: string) {
  if (!hasPrefixCandidateBudget(collector)) return false;
  collector.attempts++;
  if (!candidate || collector.retained.has(candidate) || candidate.length > maxPrefixCandidateLength || candidate.length > collector.maxScannedCharacters - collector.scannedCharacters) return true;
  collector.scannedCharacters += candidate.length;
  retainPrefixCandidate(collector, candidate);
  return true;
}

function retainPrefixCandidate(collector: PrefixCandidateCollector, candidate: string) {
  if (!candidate || collector.retained.has(candidate) || candidate.length > maxPrefixCandidateLength) return;
  if (collector.heap.length < collector.limit) {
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

function* iterateBoundedUniqueCandidates(source: Iterator<string>, seen: Set<string>, work: CandidateWork, maxAttempts: number, maxCharacters: number, maxCandidateLength: number) {
  while (work.attempts < maxAttempts && work.characters < maxCharacters) {
    const next = source.next();
    if (next.done) return;
    const candidate = next.value;
    work.attempts++;
    if (!candidate || seen.has(candidate) || candidate.length > maxCandidateLength || candidate.length > maxCharacters - work.characters) continue;
    seen.add(candidate);
    work.characters += candidate.length;
    yield candidate;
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

function orderParsedTemplatesForQuery(parsedTemplates: readonly ParsedAutocompleteTemplate[], input: string) {
  if (!input) return { reachedCount: 0, templates: [...parsedTemplates] };

  const normalizedInput = input.replace(/-/g, "");
  const compatible: Array<{ category: number; index: number; parsed: ParsedAutocompleteTemplate; prefixLength: number }> = [];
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
    if (category < 0) remaining.push(parsed);
    else compatible.push({ category, index, parsed, prefixLength: category < 2 ? (category ? normalizedLeading.length : leading.length) : 0 });
  }

  compatible.sort((first, second) => first.category - second.category || second.prefixLength - first.prefixLength || first.index - second.index);
  return {
    reachedCount: compatible.filter(({ category }) => category < 2).length,
    templates: [...compatible.map(({ parsed }) => parsed), ...remaining],
  };
}

function sampleSourceRange<T>(values: readonly T[], limit: number) {
  if (values.length <= limit) return [...values];
  if (limit <= 0) return [];
  if (limit === 1) return [values[0]];
  return Array.from({ length: limit }, (_, index) => values[Math.floor((index * (values.length - 1)) / (limit - 1))]);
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

function selectPrefixSourceCandidates(candidates: Iterable<string>, limit = maxSuggestions) {
  const collector = createPrefixCandidateCollector(limit);
  for (const candidate of candidates) {
    if (!addPrefixCandidate(collector, candidate)) break;
  }
  return finishPrefixCandidates(collector);
}

function selectSortedPrefixCandidates(candidates: readonly string[], input: string) {
  const selected: string[] = [];
  const seen = new Set<string>();
  let attempts = 0;
  let characters = 0;
  for (const candidate of candidates) {
    if (!candidate.startsWith(input)) continue;
    if (attempts === maxQueryRecoveryAttempts || selected.length === maxSuggestions || characters >= maxPrefixSuggestionCharacters) break;
    attempts++;
    if (!candidate || seen.has(candidate) || candidate.length > maxPrefixCandidateLength || characters + candidate.length > maxPrefixSuggestionCharacters) continue;
    seen.add(candidate);
    selected.push(candidate);
    characters += candidate.length;
  }
  return selected;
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
  let stableFuzzyIndex: { find: (input: string) => Array<{ item: string }> } | undefined;
  let stableFuzzyCandidates: string[] = [];
  let stableFuzzyCharacters = 0;
  const indexedStaticUtils = new Set<string>();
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

            const sources =
              matchType === "fuzzy"
                ? [suggestSelf(processed, requestConfig, requestEpoch), suggestFromTemplates(processed, requestConfig, requestEpoch), suggestInstanceCache(processed), suggestStatic(processed)]
                : [suggestSelf(processed, requestConfig, requestEpoch), suggestStatic(processed), suggestInstanceCache(processed), suggestFromTemplates(processed, requestConfig, requestEpoch)];
            const result = processSuggestions(await Promise.all(sources), variantPrefix, variantSuffix);
            return result;
          }),
        ),
        requestConfig,
        requestEpoch,
      );
      if (suggested.stale) continue;
      let result = suggested.value.flat();
      const variantStripped = matchedResult.value.some(([, processed]) => processed !== _input && _input.includes(processed));
      if (!variantStripped) result.push(...suggestConditions(input));

      if (matchType === "fuzzy") {
        const globalCandidates = selectBoundedFuzzyCandidates(result, input, {
          maxCandidates: aggregateFuzzyBudget.maxCandidates,
          maxCharacters: aggregateFuzzyBudget.maxCharacters,
        });
        result = searchFuzzyCandidates(globalCandidates, input);
      } else result = selectPrefixSourceCandidates(result);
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

  async function suggestStatic(input: string) {
    if (matchType === "fuzzy") {
      const stableIndex = getStableFuzzyIndex();
      const stable = searchFuzzyCandidates(stableFuzzyCandidates, input, stableIndex, stableFuzzyCharacters);
      const recovered = selectBoundedFuzzyCandidates(unindexedStaticCandidates(), input, {
        maxAttempts: maxQueryRecoveryAttempts,
        maxCandidates: maxPrefixSuggestions,
        maxCharacters: maxQueryRecoveryCharacters,
      });
      return selectBoundedFuzzyCandidates([...stable, ...recovered], input, {
        maxCandidates: maxSuggestions,
        maxCharacters: aggregateFuzzyBudget.maxCharacters,
      });
    }
    sortedStaticUtils ??= [...staticUtils].sort(comparePrefixSuggestions);
    return selectSortedPrefixCandidates(sortedStaticUtils, input);
  }

  function suggestConditions(input: string) {
    const { body, conditions } = parseClassToken(input);
    const partial = input.endsWith("@") ? "" : conditions.at(-1);
    if (!body || partial === undefined) return [];
    const head = input.slice(0, input.length - partial.length);
    return conditionNames
      .filter((name) => matchType === "fuzzy" || name.startsWith(partial))
      .map((name) => head + name)
      .filter((suggestion) => !generator.isBlocked(suggestion));
  }

  async function suggestInstanceCache(input: string) {
    return selectPrefixSourceCandidates(iterateMatchingCacheKeys());

    function* iterateMatchingCacheKeys() {
      for (const key of matchedUtils) {
        if (key.startsWith(input)) yield key;
      }
      for (const [raw, matched] of generator.cache) {
        if (!matched) continue;
        const key = raw.replace(/ -$/, "");
        if (key.startsWith(input)) yield key;
      }
    }
  }

  async function suggestFromTemplates(input: string, requestConfig: TeacssGenerator["config"], requestEpoch: number) {
    const functionTemplates = templates.filter((template): template is AutoCompleteFunction => typeof template === "function");
    if (matchType !== "fuzzy") {
      const parsedSuggestions = suggestParsedTemplateCompletions(input);
      const functionSuggestions = await suggestFunctionTemplateCompletions(functionTemplates, input, requestConfig, requestEpoch);
      return [...parsedSuggestions, ...functionSuggestions];
    }

    const parsedSuggestions = suggestParsedTemplatePrefixes(input);
    const functionSuggestions = await suggestFuzzyFunctionTemplateCompletions(functionTemplates, input, requestConfig, requestEpoch);
    return [...parsedSuggestions, ...functionSuggestions];
  }

  async function suggestFunctionTemplateCompletions(functionTemplates: readonly AutoCompleteFunction[], input: string, requestConfig: TeacssGenerator["config"], requestEpoch: number) {
    if (!functionTemplates.length) return [];
    const collector = createPrefixCandidateCollector(maxSuggestions);
    const spareCollector = createPrefixCandidateCollector(maxSuggestions);
    for (let start = 0; start < functionTemplates.length; start += functionTemplatePrefixConcurrency) {
      const batch = await mapWithConcurrency(functionTemplates.slice(start, start + functionTemplatePrefixConcurrency), functionTemplatePrefixConcurrency, (template) => callFunctionTemplate(template, input, requestConfig, requestEpoch));
      if (isStaleRequest(requestConfig, requestEpoch)) return [];
      const batchAttemptBudget = distributedRangeBudget(maxQueryRecoveryAttempts, start, batch.length, functionTemplates.length);
      const batchCharacterBudget = distributedRangeBudget(maxPrefixScannedCharacters, start, batch.length, functionTemplates.length);
      const batchCollector = createPrefixCandidateCollector(maxSuggestions, batchAttemptBudget, batchCharacterBudget);
      const batchSource = interleaveCandidateSources(batch.filter((values): values is string[] => !!values?.length));
      while (hasPrefixCandidateBudget(batchCollector)) {
        const next = batchSource.next();
        if (next.done) break;
        addPrefixCandidate(batchCollector, next.value);
      }
      for (const candidate of finishPrefixCandidates(batchCollector)) {
        retainPrefixCandidate(collector, candidate);
      }
      const fairOverflowCollector = createPrefixCandidateCollector(maxSuggestions, batchAttemptBudget, batchCharacterBudget);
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

  async function suggestFuzzyFunctionTemplateCompletions(functionTemplates: readonly AutoCompleteFunction[], input: string, requestConfig: TeacssGenerator["config"], requestEpoch: number) {
    if (!functionTemplates.length) return [];
    let selected: string[] = [];
    const recoverySeen = new Set<string>();
    const spareRecoveryWork: CandidateWork = { attempts: 0, characters: 0 };

    for (let start = 0; start < functionTemplates.length; start += functionTemplateConcurrency) {
      const batch = await mapWithConcurrency(functionTemplates.slice(start, start + functionTemplateConcurrency), functionTemplateConcurrency, (template) => callFunctionTemplate(template, input, requestConfig, requestEpoch));
      if (isStaleRequest(requestConfig, requestEpoch)) return [];
      const batchSource = interleaveCandidateSources(batch.filter((values): values is string[] => !!values?.length));
      const batchAttemptBudget = distributedRangeBudget(maxQueryRecoveryAttempts, start, batch.length, functionTemplates.length);
      const batchCharacterBudget = distributedRangeBudget(defaultFuzzyCandidateBudget.maxScannedCharacters, start, batch.length, functionTemplates.length);
      const batchCandidates = selectBoundedFuzzyCandidates(batchSource, input, {
        maxAttempts: batchAttemptBudget,
        maxCandidates: maxSuggestions,
        maxCharacters: aggregateFuzzyBudget.maxCharacters,
        maxScannedCharacters: batchCharacterBudget,
      });
      selected = selectBoundedFuzzyCandidates([...selected, ...batchCandidates], input, {
        maxAttempts: selected.length + batchCandidates.length,
        maxCandidates: maxSuggestions,
        maxCharacters: aggregateFuzzyBudget.maxCharacters,
      });
      const recoveryWork: CandidateWork = { attempts: 0, characters: 0 };
      const recovered = selectBoundedFuzzyCandidates(iterateBoundedUniqueCandidates(batchSource, recoverySeen, recoveryWork, batchAttemptBudget, batchCharacterBudget, defaultFuzzyCandidateBudget.maxCandidateLength), input, {
        maxAttempts: batchAttemptBudget,
        maxCandidates: maxPrefixSuggestions,
        maxCharacters: aggregateFuzzyBudget.maxCharacters,
        maxScannedCharacters: batchCharacterBudget,
      });
      selected = selectBoundedFuzzyCandidates([...selected, ...recovered], input, {
        maxAttempts: selected.length + recovered.length,
        maxCandidates: maxSuggestions,
        maxCharacters: aggregateFuzzyBudget.maxCharacters,
      });
      const fairOverflowWork: CandidateWork = { attempts: 0, characters: 0 };
      const fairOverflowRecovered = selectBoundedFuzzyCandidates(iterateBoundedUniqueCandidates(batchSource, recoverySeen, fairOverflowWork, batchAttemptBudget, batchCharacterBudget, defaultFuzzyCandidateBudget.maxCandidateLength), input, {
        maxAttempts: batchAttemptBudget,
        maxCandidates: maxPrefixSuggestions,
        maxCharacters: aggregateFuzzyBudget.maxCharacters,
        maxScannedCharacters: batchCharacterBudget,
      });
      selected = selectBoundedFuzzyCandidates([...selected, ...fairOverflowRecovered], input, {
        maxAttempts: selected.length + fairOverflowRecovered.length,
        maxCandidates: maxSuggestions,
        maxCharacters: aggregateFuzzyBudget.maxCharacters,
      });
      const spareRecovered = selectBoundedFuzzyCandidates(iterateBoundedUniqueCandidates(batchSource, recoverySeen, spareRecoveryWork, maxQueryRecoveryAttempts, defaultFuzzyCandidateBudget.maxScannedCharacters, defaultFuzzyCandidateBudget.maxCandidateLength), input, {
        maxAttempts: maxQueryRecoveryAttempts - spareRecoveryWork.attempts,
        maxCandidates: maxPrefixSuggestions,
        maxCharacters: aggregateFuzzyBudget.maxCharacters,
        maxScannedCharacters: defaultFuzzyCandidateBudget.maxScannedCharacters - spareRecoveryWork.characters,
      });
      selected = selectBoundedFuzzyCandidates([...selected, ...spareRecovered], input, {
        maxAttempts: selected.length + spareRecovered.length,
        maxCandidates: maxSuggestions,
        maxCharacters: aggregateFuzzyBudget.maxCharacters,
      });
    }
    return selected;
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

  function searchFuzzyCandidates(candidates: readonly string[], input: string, index?: { find: (input: string) => Array<{ item: string }> }, knownCharacters?: number) {
    const candidateCharacters = knownCharacters ?? candidates.reduce((total, candidate) => total + candidate.length, 0);
    if (shouldUseLinearFuzzyMatch(input, candidateCharacters)) {
      return selectBoundedFuzzyCandidates(candidates, input, {
        maxCandidates: maxSuggestions,
        maxCharacters: aggregateFuzzyBudget.maxCharacters,
      });
    }
    const fuzzyIndex =
      index ??
      new Fzf(candidates, {
        fuzzy: "v1",
        limit: maxSuggestions,
        tiebreakers: [byStartAsc, byLengthAsc],
      });
    return fuzzyIndex.find(input).map((match) => match.item);
  }

  function getStableFuzzyIndex() {
    if (stableFuzzyIndex) return stableFuzzyIndex;

    const candidates = new Set<string>();
    let candidateCharacters = 0;
    let attempts = 0;
    const addCandidate = (candidate: string) => {
      if (!candidate || candidates.has(candidate) || candidate.length > aggregateFuzzyBudget.maxCandidateLength) return false;
      if (candidates.size === aggregateFuzzyBudget.maxCandidates || candidateCharacters + candidate.length > aggregateFuzzyBudget.maxCharacters) return false;
      candidates.add(candidate);
      candidateCharacters += candidate.length;
      return true;
    };

    let staticIndex = 0;
    while (staticIndex < staticUtils.length && attempts < aggregateFuzzyBudget.maxAttempts && candidates.size < aggregateFuzzyBudget.maxCandidates && candidateCharacters < aggregateFuzzyBudget.maxCharacters) {
      const candidate = staticUtils[staticIndex++];
      attempts++;
      if (addCandidate(candidate)) indexedStaticUtils.add(candidate);
    }

    stableFuzzyCandidates = [...candidates];
    stableFuzzyCharacters = candidateCharacters;
    stableFuzzyIndex = new Fzf(stableFuzzyCandidates, {
      fuzzy: "v1",
      limit: maxSuggestions,
      tiebreakers: [byStartAsc, byLengthAsc],
    });
    return stableFuzzyIndex;
  }

  function* unindexedStaticCandidates() {
    for (const candidate of staticUtils) {
      if (!indexedStaticUtils.has(candidate)) yield candidate;
    }
  }

  function suggestParsedTemplateCompletions(input: string) {
    const collector = createPrefixCandidateCollector(maxSuggestions);
    let attempts = 0;
    let characters = 0;
    let scans = 0;
    const { reachedCount, templates } = orderParsedTemplatesForQuery([...templateCache.values()], input);
    const parsedTemplates = templates.slice(0, maxParsedTemplateProbes);

    for (let index = 0; index < parsedTemplates.length; index++) {
      const remainingAttempts = maxQueryRecoveryAttempts - attempts;
      const remainingCharacters = maxPrefixScannedCharacters - characters;
      const remainingScans = maxParsedTemplateDiscoveryScans - scans;
      if (remainingCharacters <= 0 || remainingAttempts <= 0 || remainingScans <= 0 || !hasPrefixCandidateBudget(collector)) break;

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
      for (const candidate of generated.suggestions) {
        if (!addPrefixCandidate(collector, candidate)) break;
      }
    }
    return finishPrefixCandidates(collector);
  }

  function suggestParsedTemplatePrefixes(input: string) {
    const suggestions: string[] = [];
    const seen = new Set<string>();
    let characters = 0;
    let attempts = 0;
    let candidates = 0;
    let scans = 0;
    const parsedTemplates = orderParsedTemplatesForQuery([...templateCache.values()], input).templates.slice(0, maxParsedTemplateProbes);

    const addCandidate = (candidate: string) => {
      if (!candidate || seen.has(candidate) || candidate.length > defaultFuzzyCandidateBudget.maxCandidateLength || candidates >= aggregateFuzzyBudget.maxCandidates || characters + candidate.length > aggregateFuzzyBudget.maxCharacters) return;
      seen.add(candidate);
      suggestions.push(candidate);
      candidates++;
      characters += candidate.length;
    };

    let discoveryScans = 0;
    for (const candidate of selectBoundedFuzzyCandidates(discoverPrefixCandidates(), input, { maxAttempts: maxParsedTemplateProbes, maxCandidates: maxPrefixSuggestions, maxCharacters: aggregateFuzzyBudget.maxCharacters })) addCandidate(candidate);

    const poolTemplateLimit = Math.max(1, Math.floor(Math.min(aggregateFuzzyBudget.maxAttempts, aggregateFuzzyBudget.maxCandidates - candidates) / 2));
    const poolTemplates = sampleSourceRange(parsedTemplates, poolTemplateLimit);
    for (let index = 0; index < poolTemplates.length; index++) {
      const remainingAttempts = aggregateFuzzyBudget.maxAttempts - attempts;
      const remainingCandidates = aggregateFuzzyBudget.maxCandidates - candidates;
      const remainingCharacters = aggregateFuzzyBudget.maxCharacters - characters;
      const remainingScans = aggregateFuzzyBudget.maxScans - scans;
      if (remainingAttempts <= 0 || remainingCandidates <= 0 || remainingCharacters <= 0 || remainingScans <= 0) break;

      const remainingTemplates = poolTemplates.length - index;
      const budget = {
        maxAttempts: Math.max(2, Math.floor(remainingAttempts / remainingTemplates)),
        maxCandidates: Math.max(2, Math.floor(remainingCandidates / remainingTemplates)),
        maxCharacters: Math.max(1, Math.floor(remainingCharacters / remainingTemplates)),
        maxScans: Math.max(1, Math.floor(remainingScans / remainingTemplates)),
      };
      let generatedCandidates: string[];
      if (input.length <= 1) {
        const generated = suggestAutocompleteStrictPrefix(poolTemplates[index], input, budget);
        generatedCandidates = generated.suggestions;
        attempts += generated.attempts;
        scans += generated.scans;
      } else {
        const generated = getFuzzyCandidates(poolTemplates[index].parts, budget, input);
        generatedCandidates = generated.candidates;
        attempts += generated.attempts;
        scans += generated.scans;
      }
      for (const candidate of generatedCandidates) addCandidate(candidate);
    }
    return selectBoundedFuzzyCandidates(suggestions, input, {
      maxAttempts: aggregateFuzzyBudget.maxAttempts,
      maxCandidates: maxPrefixSuggestions,
      maxCharacters: aggregateFuzzyBudget.maxCharacters,
    });

    function* discoverPrefixCandidates() {
      for (let index = 0; index < parsedTemplates.length; index++) {
        const remainingScans = maxParsedTemplateDiscoveryScans - discoveryScans;
        if (remainingScans <= 0) return;

        const remainingTemplates = parsedTemplates.length - index;
        const generated = (input.length <= 1 ? suggestAutocompleteStrictPrefix : suggestAutocompletePrefix)(parsedTemplates[index], input, {
          maxAttempts: 1,
          maxCandidates: 1,
          maxCharacters: defaultFuzzyCandidateBudget.maxCandidateLength,
          maxScans: Math.max(1, Math.floor(remainingScans / remainingTemplates)),
        });
        discoveryScans += generated.scans;
        yield* generated.suggestions;
      }
    }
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
    stableFuzzyIndex = undefined;
    stableFuzzyCandidates = [];
    stableFuzzyCharacters = 0;
    indexedStaticUtils.clear();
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

  function processSuggestions(suggestions: (string[] | undefined)[], prefix = "", suffix = "") {
    const filtered = uniq(suggestions.flat()).filter((i): i is string => !!(i && !i.endsWith("-") && !generator.isBlocked(i) && !generator.isBlocked(prefix + i + suffix)));
    if (matchType !== "fuzzy") filtered.sort(comparePrefixSuggestions);
    const mapped = filtered.map((i) => prefix + i + suffix);
    return matchType === "fuzzy" ? mapped : selectPrefixSourceCandidates(mapped);
  }
}
