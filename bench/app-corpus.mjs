import { createHash } from "node:crypto";
import { literalCorpus } from "./literal-corpus.mjs";

const PAIRS_PER_LITERAL_VALUE = literalCorpus(1).length;
const UNIFORM_DISTRIBUTION = Object.freeze({ id: "uniform-round-robin", version: 1 });

export const APP_BENCHMARK_SCENARIOS = Object.freeze({
  "native-literal": { fileCount: 100, occurrenceCount: 50_000, uniqueCount: 1_000 },
  "representative-app": { fileCount: 100, occurrenceCount: 50_000, uniqueCount: 1_000 },
  "semantic-direct": { fileCount: 100, occurrenceCount: 50_000, uniqueCount: 1_000 },
  "unique-1k": { fileCount: 10, occurrenceCount: 1_000, uniqueCount: 1_000 },
  "unique-10k": { fileCount: 100, occurrenceCount: 10_000, uniqueCount: 10_000 },
  "unique-50k": { fileCount: 100, occurrenceCount: 50_000, uniqueCount: 50_000 },
  "files-1": { fileCount: 1, occurrenceCount: 50_000, uniqueCount: 1_000 },
  "files-10": { fileCount: 10, occurrenceCount: 50_000, uniqueCount: 1_000 },
  "files-100": { fileCount: 100, occurrenceCount: 50_000, uniqueCount: 1_000 },
  "files-1000": { fileCount: 1_000, occurrenceCount: 50_000, uniqueCount: 1_000 },
});

function assertPositiveInteger(name, value) {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new TypeError(`${name} must be a positive integer; received ${value}`);
  }
}

function partitionBalanced(values, fileCount) {
  const baseSize = Math.floor(values.length / fileCount);
  const remainder = values.length % fileCount;
  const files = [];
  let offset = 0;

  for (let index = 0; index < fileCount; index++) {
    const size = baseSize + (index < remainder ? 1 : 0);
    files.push(values.slice(offset, offset + size));
    offset += size;
  }
  return files;
}

function hashJson(value) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function assertDistribution(distribution) {
  if (distribution == null || typeof distribution !== "object" || Array.isArray(distribution)) {
    throw new TypeError("distribution must be an object");
  }
  if (typeof distribution.id !== "string" || distribution.id.length === 0) {
    throw new TypeError("distribution.id must be a non-empty string");
  }
  assertPositiveInteger("distribution.version", distribution.version);
  if (distribution.seed !== undefined && (!Number.isSafeInteger(distribution.seed) || distribution.seed < 0)) {
    throw new TypeError(`distribution.seed must be a non-negative safe integer; received ${distribution.seed}`);
  }
}

function assertUniquePairs(pairs) {
  if (!Array.isArray(pairs) || pairs.length === 0) throw new TypeError("pairs must contain at least one semantic pair");
  if (new Set(pairs.map((pair) => pair.tea)).size !== pairs.length || new Set(pairs.map((pair) => pair.tailwind)).size !== pairs.length) {
    throw new TypeError("pairs must contain unique TeaCSS and Tailwind tokens");
  }
}

function assertOccurrencePairIndexes(indexes, pairCount) {
  if (!Array.isArray(indexes) || indexes.length === 0) throw new TypeError("occurrencePairIndexes must contain at least one pair index");
  const seen = new Set();
  for (const index of indexes) {
    if (!Number.isSafeInteger(index) || index < 0 || index >= pairCount) {
      throw new RangeError(`occurrence pair index must be between 0 and ${pairCount - 1}; received ${index}`);
    }
    seen.add(index);
  }
  if (seen.size !== pairCount) throw new RangeError(`occurrencePairIndexes must include every pair; received ${seen.size}/${pairCount}`);
}

function materializeAppCorpus({ distribution = UNIFORM_DISTRIBUTION, fileCount, occurrencePairIndexes, pairs, sourceId, sourceSha256 }) {
  const uniqueCount = pairs.length;
  const occurrenceCount = occurrencePairIndexes.length;
  assertPositiveInteger("fileCount", fileCount);
  assertPositiveInteger("occurrenceCount", occurrenceCount);
  assertPositiveInteger("uniqueCount", uniqueCount);
  assertDistribution(distribution);
  assertOccurrencePairIndexes(occurrencePairIndexes, uniqueCount);
  if (uniqueCount > occurrenceCount) {
    throw new RangeError(`uniqueCount cannot exceed occurrenceCount; received ${uniqueCount}/${occurrenceCount}`);
  }
  if (fileCount > occurrenceCount) {
    throw new RangeError(`fileCount cannot exceed occurrenceCount; received ${fileCount}/${occurrenceCount}`);
  }

  const filePairIndexes = partitionBalanced(occurrencePairIndexes, fileCount);
  const files = filePairIndexes.map((indexes) => indexes.map((index) => pairs[index]));
  const shape = { fileCount, occurrenceCount, uniqueCount };
  const source = sourceId ? { sourceId, ...(sourceSha256 ? { sourceSha256 } : {}) } : {};
  const pairsSha256 = hashJson(pairs);
  const layoutSha256 = hashJson(filePairIndexes);
  const identity = { distribution, layoutSha256, pairsSha256, schemaVersion: 2, shape, source };

  return {
    files,
    manifest: { ...shape, ...source, distribution, layoutSha256, pairsSha256, schemaVersion: 2, sha256: hashJson(identity) },
    pairs,
  };
}

export function createAppCorpus({ fileCount, occurrenceCount, uniqueCount }) {
  assertPositiveInteger("uniqueCount", uniqueCount);
  const valueCount = Math.ceil(uniqueCount / PAIRS_PER_LITERAL_VALUE);
  const pairs = literalCorpus(valueCount).slice(0, uniqueCount);
  const occurrencePairIndexes = Array.from({ length: occurrenceCount }, (_, index) => index % pairs.length);
  return materializeAppCorpus({ fileCount, occurrencePairIndexes, pairs });
}

export function createAppCorpusFromPairs({ fileCount, occurrenceCount, pairs, sourceId, sourceSha256 }) {
  assertUniquePairs(pairs);
  assertPositiveInteger("occurrenceCount", occurrenceCount);
  const occurrencePairIndexes = Array.from({ length: occurrenceCount }, (_, index) => index % pairs.length);
  return materializeAppCorpus({ fileCount, occurrencePairIndexes, pairs, sourceId, sourceSha256 });
}

export function createAppCorpusFromOccurrences({ distribution, fileCount, occurrencePairIndexes, pairs, sourceId, sourceSha256 }) {
  assertUniquePairs(pairs);
  return materializeAppCorpus({ distribution, fileCount, occurrencePairIndexes, pairs, sourceId, sourceSha256 });
}
