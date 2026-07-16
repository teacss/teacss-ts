import { createHash } from "node:crypto";
import { literalCorpus } from "./literal-corpus.mjs";

const PAIRS_PER_LITERAL_VALUE = literalCorpus(1).length;

export const APP_BENCHMARK_SCENARIOS = Object.freeze({
  "native-literal": { fileCount: 100, occurrenceCount: 50_000, uniqueCount: 1_000 },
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

function materializeAppCorpus({ fileCount, occurrenceCount, pairs, sourceId, sourceSha256 }) {
  const uniqueCount = pairs.length;
  assertPositiveInteger("fileCount", fileCount);
  assertPositiveInteger("occurrenceCount", occurrenceCount);
  assertPositiveInteger("uniqueCount", uniqueCount);
  if (uniqueCount > occurrenceCount) {
    throw new RangeError(`uniqueCount cannot exceed occurrenceCount; received ${uniqueCount}/${occurrenceCount}`);
  }
  if (fileCount > occurrenceCount) {
    throw new RangeError(`fileCount cannot exceed occurrenceCount; received ${fileCount}/${occurrenceCount}`);
  }

  const occurrences = Array.from({ length: occurrenceCount }, (_, index) => pairs[index % pairs.length]);
  const shape = { fileCount, occurrenceCount, uniqueCount };
  const source = sourceId ? { sourceId, ...(sourceSha256 ? { sourceSha256 } : {}) } : {};
  const sha256 = createHash("sha256").update(JSON.stringify({ pairs, shape, source })).digest("hex");

  return {
    files: partitionBalanced(occurrences, fileCount),
    manifest: { ...shape, ...source, sha256 },
    pairs,
  };
}

export function createAppCorpus({ fileCount, occurrenceCount, uniqueCount }) {
  assertPositiveInteger("uniqueCount", uniqueCount);
  const valueCount = Math.ceil(uniqueCount / PAIRS_PER_LITERAL_VALUE);
  const pairs = literalCorpus(valueCount).slice(0, uniqueCount);
  return materializeAppCorpus({ fileCount, occurrenceCount, pairs });
}

export function createAppCorpusFromPairs({ fileCount, occurrenceCount, pairs, sourceId, sourceSha256 }) {
  if (!Array.isArray(pairs) || pairs.length === 0) throw new TypeError("pairs must contain at least one semantic pair");
  if (new Set(pairs.map((pair) => pair.tea)).size !== pairs.length || new Set(pairs.map((pair) => pair.tailwind)).size !== pairs.length) {
    throw new TypeError("pairs must contain unique TeaCSS and Tailwind tokens");
  }
  return materializeAppCorpus({ fileCount, occurrenceCount, pairs, sourceId, sourceSha256 });
}
