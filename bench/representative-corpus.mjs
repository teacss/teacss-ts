import { createAppCorpusFromOccurrences } from "./app-corpus.mjs";
import calibrationData from "./corpora/representative-observed-v1.json" with { type: "json" };
import { assertRepresentativeCalibrationManifest } from "./representative-calibration.mjs";

const TOKENS_PER_BUNDLE = 10;
const CALIBRATION = assertRepresentativeCalibrationManifest(calibrationData);
const FAMILY_BY_CATEGORY = new Map([
  ...["decorations", "fonts", "typography"].map((category) => [category, "typography"]),
  ["layouts", "layout"],
  ["sizing", "sizing"],
  ["spacing", "spacing"],
  ...["borders", "outlines", "shadows"].map((category) => [category, "borders"]),
  ["backgrounds", "backgrounds"],
  ["gutters", "gutters"],
  ["alignments", "alignment"],
  ["flexbox", "flexbox"],
  ["grids", "grid"],
]);

export const REPRESENTATIVE_APP_DISTRIBUTION = Object.freeze({
  bundleSize: TOKENS_PER_BUNDLE,
  calibrationId: CALIBRATION.id,
  calibrationSha256: CALIBRATION.calibrationSha256,
  id: "observed-repo-direct-v1",
  minimumTokenOccurrences: 1,
  model: "baseline-one-capped-hamilton-v1",
  seed: 1_592_598_566,
  version: 1,
});

export const REPRESENTATIVE_APP_CORPUS_CONTRACT = Object.freeze({
  fileCount: 100,
  occurrenceCount: 50_000,
  pairsSha256: "41fbde776a4669758cc9e961495aebfc5149fedf8d566187a681bf6e6ffe3d76",
  layoutSha256: "933e54603f1dc1b217175cc9165f7c8362aca2a975049758145879257f62c699",
  schemaVersion: 2,
  sha256: "73d63af036635c094365e63fc67ef060d15a766d23e7b3eb51cd66bdea3a0a6d",
  sourceId: "representative-direct-v1",
  sourceSha256: "41fbde776a4669758cc9e961495aebfc5149fedf8d566187a681bf6e6ffe3d76",
  uniqueCount: 1_000,
});

function assertRepresentativeAppCorpusContract(manifest) {
  for (const [field, expected] of Object.entries(REPRESENTATIVE_APP_CORPUS_CONTRACT)) {
    if (manifest[field] !== expected) {
      throw new Error(`representative application corpus ${field} must be ${expected}; received ${manifest[field]}`);
    }
  }
}

function hamiltonShares(total, indexes, weights) {
  const weightTotal = indexes.reduce((sum, index) => sum + weights[index], 0);
  if (weightTotal <= 0) throw new RangeError("at least one observed token weight is required");
  const shares = indexes.map((index) => {
    const scaled = total * weights[index];
    if (!Number.isSafeInteger(scaled)) throw new RangeError("observed token apportionment exceeds safe integer precision");
    return { index, remainder: scaled % weightTotal, value: Math.floor(scaled / weightTotal) };
  });
  const remaining = total - shares.reduce((sum, { value }) => sum + value, 0);
  const remainderOrder = shares.toSorted((left, right) => right.remainder - left.remainder || left.index - right.index);
  for (let index = 0; index < remaining; index++) remainderOrder[index].value++;
  return new Map(shares.map(({ index, value }) => [index, value]));
}

export function allocateObservedFrequencies(observedCounts, occurrenceCount, maximumFrequency) {
  if (!Array.isArray(observedCounts) || observedCounts.length === 0) throw new TypeError("observedCounts must be a non-empty array");
  if (!observedCounts.every((count) => Number.isSafeInteger(count) && count >= 0)) throw new TypeError("observed token weights must be non-negative safe integers");
  if (!Number.isSafeInteger(occurrenceCount) || occurrenceCount < observedCounts.length) throw new RangeError("occurrenceCount must cover every observed token");
  if (!Number.isSafeInteger(maximumFrequency) || maximumFrequency < 1) throw new TypeError("maximumFrequency must be a positive safe integer");
  if (occurrenceCount > observedCounts.length * maximumFrequency) throw new RangeError("maximumFrequency cannot cover occurrenceCount");

  let active = observedCounts.flatMap((count, index) => (count > 0 ? [index] : []));
  if (active.length === 0) throw new RangeError("at least one observed token weight is required");
  const frequencies = Array(observedCounts.length).fill(1);
  let remaining = occurrenceCount - observedCounts.length;
  if (remaining === 0) return frequencies;

  while (remaining > 0) {
    const available = active.reduce((sum, index) => sum + maximumFrequency - frequencies[index], 0);
    if (available < remaining) throw new RangeError("observed token weights cannot allocate the requested occurrences within the maximumFrequency cap");
    const shares = hamiltonShares(remaining, active, observedCounts);
    const saturated = active.filter((index) => shares.get(index) > maximumFrequency - frequencies[index]);
    if (saturated.length === 0) {
      for (const index of active) frequencies[index] += shares.get(index);
      remaining = 0;
      break;
    }
    const saturatedSet = new Set(saturated);
    for (const index of saturated) {
      const capacity = maximumFrequency - frequencies[index];
      frequencies[index] = maximumFrequency;
      remaining -= capacity;
    }
    active = active.filter((index) => !saturatedSet.has(index));
  }
  return frequencies;
}

function createFrequencyVector(pairs, occurrenceCount) {
  const observedCounts = pairs.map((pair) => CALIBRATION.tokenCounts[pair.tea]?.total ?? 0);
  const frequencies = allocateObservedFrequencies(observedCounts, occurrenceCount, occurrenceCount / TOKENS_PER_BUNDLE);
  const categoryOccurrences = {};
  const familyOccurrences = {};
  for (const [index, pair] of pairs.entries()) {
    const frequency = frequencies[index];
    categoryOccurrences[pair.category] = (categoryOccurrences[pair.category] ?? 0) + frequency;
    const family = FAMILY_BY_CATEGORY.get(pair.category) ?? "longTail";
    familyOccurrences[family] = (familyOccurrences[family] ?? 0) + frequency;
  }
  return {
    categoryOccurrences,
    familyOccurrences,
    frequencies,
    observedSelectedOccurrences: observedCounts.reduce((sum, count) => sum + count, 0),
    observedSelectedTokens: observedCounts.filter((count) => count > 0).length,
  };
}

function higherPriority(left, right) {
  return left.remaining > right.remaining || (left.remaining === right.remaining && left.pairIndex < right.pairIndex);
}

function heapPush(heap, entry) {
  heap.push(entry);
  let index = heap.length - 1;
  while (index > 0) {
    const parent = Math.floor((index - 1) / 2);
    if (higherPriority(heap[parent], entry)) break;
    heap[index] = heap[parent];
    index = parent;
  }
  heap[index] = entry;
}

function heapPop(heap) {
  const first = heap[0];
  const last = heap.pop();
  if (heap.length === 0) return first;
  let index = 0;
  while (true) {
    const left = index * 2 + 1;
    if (left >= heap.length) break;
    const right = left + 1;
    const child = right < heap.length && higherPriority(heap[right], heap[left]) ? right : left;
    if (higherPriority(last, heap[child])) break;
    heap[index] = heap[child];
    index = child;
  }
  heap[index] = last;
  return first;
}

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function shuffle(values, random) {
  for (let index = values.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    [values[index], values[swapIndex]] = [values[swapIndex], values[index]];
  }
}

function createOccurrencePairIndexes(frequencies, seed) {
  const occurrenceCount = frequencies.reduce((sum, frequency) => sum + frequency, 0);
  if (occurrenceCount % TOKENS_PER_BUNDLE !== 0) throw new RangeError(`occurrenceCount must be divisible by ${TOKENS_PER_BUNDLE}`);
  const bundleCount = occurrenceCount / TOKENS_PER_BUNDLE;
  const maximumFrequency = Math.max(...frequencies);
  if (maximumFrequency > bundleCount) {
    throw new RangeError(`a token occurs ${maximumFrequency} times but only ${bundleCount} unique-token bundles are available`);
  }

  const heap = [];
  for (const [pairIndex, remaining] of frequencies.entries()) heapPush(heap, { pairIndex, remaining });
  const bundles = [];
  for (let bundleIndex = 0; bundleIndex < bundleCount; bundleIndex++) {
    const bundle = [];
    const used = [];
    for (let index = 0; index < TOKENS_PER_BUNDLE; index++) {
      const entry = heapPop(heap);
      if (!entry || entry.remaining < 1) throw new Error(`unable to fill representative bundle ${bundleIndex}`);
      bundle.push(entry.pairIndex);
      entry.remaining--;
      if (entry.remaining > 0) used.push(entry);
    }
    for (const entry of used) heapPush(heap, entry);
    bundles.push(bundle);
  }
  if (heap.length !== 0) throw new Error("representative bundle allocation left unused occurrences");

  const random = seededRandom(seed);
  for (const bundle of bundles) shuffle(bundle, random);
  shuffle(bundles, random);
  return bundles.flat();
}

export function createRepresentativeAppCorpus(options) {
  if (Object.hasOwn(options, "distribution")) {
    throw new TypeError("representative application distribution is fixed; update the versioned profile instead");
  }
  const { fileCount, occurrenceCount, pairs, sourceSha256 } = options;
  if (occurrenceCount % fileCount !== 0 || (occurrenceCount / fileCount) % TOKENS_PER_BUNDLE !== 0) {
    throw new RangeError(`representative files must contain complete ${TOKENS_PER_BUNDLE}-token bundles`);
  }
  const frequencyModel = createFrequencyVector(pairs, occurrenceCount);
  const { frequencies } = frequencyModel;
  const occurrencePairIndexes = createOccurrencePairIndexes(frequencies, REPRESENTATIVE_APP_DISTRIBUTION.seed);
  const corpus = createAppCorpusFromOccurrences({
    distribution: {
      ...REPRESENTATIVE_APP_DISTRIBUTION,
      categoryOccurrences: frequencyModel.categoryOccurrences,
      familyOccurrences: frequencyModel.familyOccurrences,
      maximumTokenOccurrences: occurrenceCount / TOKENS_PER_BUNDLE,
      observedSelectedOccurrences: frequencyModel.observedSelectedOccurrences,
      observedSelectedTokens: frequencyModel.observedSelectedTokens,
    },
    fileCount,
    occurrencePairIndexes,
    pairs,
    sourceId: "representative-direct-v1",
    sourceSha256,
  });
  assertRepresentativeAppCorpusContract(corpus.manifest);
  return corpus;
}
