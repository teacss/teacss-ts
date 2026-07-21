import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { assertRepresentativeCalibrationManifest, DEFAULT_REPRESENTATIVE_CALIBRATION_PATH, loadRepresentativeCalibrationManifest, syncRepresentativeCalibrationManifest } from "./representative-calibration.mjs";
import { createSemanticPair, createSemanticPairBuckets, hashSemanticPairs, hashSemanticSources, isEligibleSemanticSingleDeclarationRow, isSingleSemanticDeclaration, readSemanticCorpusSources, tailwindArbitraryProperty } from "./semantic-corpus.mjs";

export { isEligibleSemanticSingleDeclarationRow as isEligibleRepresentativeRow } from "./semantic-corpus.mjs";

const BENCH_ROOT = dirname(fileURLToPath(import.meta.url));
const PAIR_COUNT = 1_000;
const REPRESENTATIVE_SOURCE_CONTRACT = Object.freeze({ categories: 34, coverageFloorPairs: 345, eligible: 8_815, observedEligibleTokens: 1_921, pages: 345, pairs: PAIR_COUNT, selectedObservedTokens: 996 });
const SHA256_PATTERN = /^[a-f0-9]{64}$/;

export const DEFAULT_REPRESENTATIVE_PAIR_SOURCE_PATH = join(BENCH_ROOT, "corpora", "representative-direct-v1.json");
export const REPRESENTATIVE_SELECTION_SEED = "representative-direct-v1-selection-1";

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function assertEqual(actual, expected, description) {
  if (actual !== expected) throw new Error(`${description} must be ${expected}; received ${actual}`);
}

function assertNonNegativeInteger(description, value) {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(`${description} must be a non-negative safe integer; received ${value}`);
}

function compareRanked(left, right) {
  if (left.observedCount !== right.observedCount) return right.observedCount - left.observedCount;
  if (left.rank < right.rank) return -1;
  if (left.rank > right.rank) return 1;
  const leftIdentity = `${left.pair.category}/${left.pair.page}\0${left.pair.tea}\0${left.pair.declaration}`;
  const rightIdentity = `${right.pair.category}/${right.pair.page}\0${right.pair.tea}\0${right.pair.declaration}`;
  return leftIdentity < rightIdentity ? -1 : leftIdentity > rightIdentity ? 1 : 0;
}

function pairRank(seed, pair) {
  return sha256(`${seed}\0${pair.category}/${pair.page}\0${pair.tea}\0${pair.declaration}`);
}

function pageRank(seed, bucket) {
  return sha256(`${seed}\0${bucket.category}/${bucket.page}`);
}

function addUniquePair(pair, pairs, seen) {
  if (seen.declarations.has(pair.declaration) || seen.tailwind.has(pair.tailwind) || seen.tea.has(pair.tea)) return false;
  seen.declarations.add(pair.declaration);
  seen.tailwind.add(pair.tailwind);
  seen.tea.add(pair.tea);
  pairs.push(pair);
  return true;
}

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

export function createObservedTokenCountMap(observation) {
  const validated = assertRepresentativeCalibrationManifest(observation);
  return new Map(Object.entries(validated.tokenCounts).map(([token, counts]) => [token, counts.total]));
}

export function selectRepresentativePairs(buckets, { observedTokenCounts, pairCount = PAIR_COUNT, seed = REPRESENTATIVE_SELECTION_SEED }) {
  if (!Array.isArray(buckets) || buckets.length === 0) throw new TypeError("Representative pair buckets must be a non-empty array");
  if (!(observedTokenCounts instanceof Map)) throw new TypeError("Representative observedTokenCounts must be a Map");
  if (!Number.isSafeInteger(pairCount) || pairCount < 1) throw new TypeError(`Representative pairCount must be a positive safe integer; received ${pairCount}`);
  if (typeof seed !== "string" || seed.length === 0) throw new TypeError("Representative selection seed must be a non-empty string");
  for (const [token, count] of observedTokenCounts) assertNonNegativeInteger(`Representative observed count for ${token}`, count);

  const rankedBuckets = buckets
    .map((bucket) => ({
      ...bucket,
      pageRank: pageRank(seed, bucket),
      ranked: bucket.rows
        .map((row) => {
          const pair = createSemanticPair(bucket.category, bucket.page, row);
          return { observedCount: observedTokenCounts.get(pair.tea) ?? 0, pair, rank: pairRank(seed, pair) };
        })
        .toSorted(compareRanked),
    }))
    .toSorted((left, right) => (left.pageRank < right.pageRank ? -1 : left.pageRank > right.pageRank ? 1 : 0));

  const pairs = [];
  const seen = { declarations: new Set(), tailwind: new Set(), tea: new Set() };
  for (const bucket of rankedBuckets) {
    if (pairs.length === pairCount) break;
    const candidate = bucket.ranked.find(({ pair }) => !seen.declarations.has(pair.declaration) && !seen.tailwind.has(pair.tailwind) && !seen.tea.has(pair.tea));
    if (candidate) addUniquePair(candidate.pair, pairs, seen);
  }
  const coverageFloorPairs = pairs.length;

  const remaining = rankedBuckets.flatMap(({ ranked }) => ranked).toSorted(compareRanked);
  for (const { pair } of remaining) {
    if (pairs.length === pairCount) break;
    addUniquePair(pair, pairs, seen);
  }
  if (pairs.length !== pairCount) throw new Error(`Representative pair source produced ${pairs.length}/${pairCount} unique pairs`);
  return { coverageFloorPairs, pairs };
}

export async function buildRepresentativePairSourceManifest({ observation } = {}) {
  const calibration = observation === undefined ? await loadRepresentativeCalibrationManifest() : assertRepresentativeCalibrationManifest(observation);
  const observedTokenCounts = createObservedTokenCountMap(calibration);
  const { metadata, tables, tailwindVersion } = await readSemanticCorpusSources();
  const buckets = createSemanticPairBuckets(metadata, tables, { isEligibleRow: isEligibleSemanticSingleDeclarationRow });
  const { coverageFloorPairs, pairs } = selectRepresentativePairs(buckets, { observedTokenCounts });
  const eligibleTokens = new Set(buckets.flatMap(({ rows }) => rows.map((row) => row.class)));
  const selectedTokens = new Set(pairs.map((pair) => pair.tea));
  const manifest = {
    schemaVersion: 1,
    id: "representative-direct-v1",
    source: {
      tables: "stories/_vocab/tables.generated/*.json",
      metadata: "stories/_vocab/metadata.generated.json",
      tailwindVersion,
      selectionVersion: 1,
      selectionSeed: REPRESENTATIVE_SELECTION_SEED,
      calibrationId: calibration.id,
      calibrationSha256: calibration.calibrationSha256,
      sourceSha256: hashSemanticSources(metadata, tables),
    },
    statistics: {
      categories: new Set(buckets.map((bucket) => bucket.category)).size,
      coverageFloorPairs,
      eligible: buckets.reduce((total, bucket) => total + bucket.rows.length, 0),
      observedEligibleTokens: [...observedTokenCounts].filter(([token, count]) => count > 0 && eligibleTokens.has(token)).length,
      pages: buckets.length,
      pairs: pairs.length,
      selectedObservedTokens: [...observedTokenCounts].filter(([token, count]) => count > 0 && selectedTokens.has(token)).length,
    },
    pairsSha256: hashSemanticPairs(pairs),
    pairs,
  };
  return assertRepresentativePairSourceManifest(manifest);
}

export function assertRepresentativePairSourceManifest(manifest) {
  if (manifest == null || typeof manifest !== "object" || Array.isArray(manifest)) throw new TypeError("Representative pair source manifest must be an object");
  if (!Array.isArray(manifest.pairs)) throw new TypeError("Representative pair source manifest pairs must be an array");
  assertEqual(manifest.schemaVersion, 1, "Representative pair source schemaVersion");
  assertEqual(manifest.id, "representative-direct-v1", "Representative pair source id");
  assertEqual(manifest.source?.tailwindVersion, "4.3.3", "Representative pair source Tailwind version");
  assertEqual(manifest.source?.selectionVersion, 1, "Representative pair source selectionVersion");
  assertEqual(manifest.source?.selectionSeed, REPRESENTATIVE_SELECTION_SEED, "Representative pair source selectionSeed");
  assertEqual(manifest.source?.calibrationId, "representative-observed-v1", "Representative pair source calibrationId");
  assertEqual(JSON.stringify(manifest.statistics), JSON.stringify(REPRESENTATIVE_SOURCE_CONTRACT), "Representative pair source statistics");
  assertEqual(manifest.pairs.length, PAIR_COUNT, "Representative pair source pairs length");
  assertNonNegativeInteger("Representative pair source category count", manifest.statistics?.categories);
  assertNonNegativeInteger("Representative pair source coverage floor", manifest.statistics?.coverageFloorPairs);
  assertNonNegativeInteger("Representative pair source eligible count", manifest.statistics?.eligible);
  assertNonNegativeInteger("Representative pair source observed eligible token count", manifest.statistics?.observedEligibleTokens);
  assertNonNegativeInteger("Representative pair source page count", manifest.statistics?.pages);
  assertNonNegativeInteger("Representative pair source selected observed token count", manifest.statistics?.selectedObservedTokens);
  assertEqual(manifest.statistics.coverageFloorPairs, manifest.statistics.pages, "Representative pair source coverage floor page count");
  if (manifest.statistics.selectedObservedTokens > manifest.statistics.observedEligibleTokens) throw new Error("Representative pair source selected observed token count cannot exceed the eligible observed token count");
  if (!SHA256_PATTERN.test(manifest.source?.calibrationSha256 ?? "")) throw new Error("Representative pair source calibrationSha256 must be a SHA-256 hash");
  if (!SHA256_PATTERN.test(manifest.source?.sourceSha256 ?? "")) throw new Error("Representative pair source sourceSha256 must be a SHA-256 hash");
  if (!SHA256_PATTERN.test(manifest.pairsSha256 ?? "")) throw new Error("Representative pair source pairsSha256 must be a SHA-256 hash");
  if (!manifest.pairs.every((pair) => [pair.category, pair.page, pair.tea, pair.tailwind, pair.declaration].every((value) => typeof value === "string" && value.length > 0))) {
    throw new Error("Representative pair source pairs must contain non-empty string fields");
  }
  if (!manifest.pairs.every((pair) => !/[\s"]/u.test(pair.tea) && !/[\s"]/u.test(pair.tailwind))) {
    throw new Error("Representative pair source tokens must be static double-quoted class attribute values");
  }
  if (!manifest.pairs.every((pair) => isSingleSemanticDeclaration(`${pair.declaration};`) && tailwindArbitraryProperty(`${pair.declaration};`) === pair.tailwind)) {
    throw new Error("Representative pair source pairs must preserve one declaration across TeaCSS and Tailwind");
  }
  assertEqual(new Set(manifest.pairs.map((pair) => pair.tea)).size, PAIR_COUNT, "Representative pair source TeaCSS uniqueness");
  assertEqual(new Set(manifest.pairs.map((pair) => pair.tailwind)).size, PAIR_COUNT, "Representative pair source Tailwind uniqueness");
  assertEqual(new Set(manifest.pairs.map((pair) => pair.declaration)).size, PAIR_COUNT, "Representative pair source declaration uniqueness");
  assertEqual(new Set(manifest.pairs.map((pair) => pair.category)).size, manifest.statistics.categories, "Representative pair source category coverage");
  assertEqual(new Set(manifest.pairs.map((pair) => `${pair.category}/${pair.page}`)).size, manifest.statistics?.coverageFloorPairs, "Representative pair source page coverage");
  assertEqual(hashSemanticPairs(manifest.pairs), manifest.pairsSha256, "Representative pair source pairsSha256");
  return manifest;
}

export function serializeRepresentativePairSourceManifest(manifest) {
  return `${JSON.stringify(assertRepresentativePairSourceManifest(manifest), null, 2)}\n`;
}

export async function loadRepresentativePairSourceManifest(manifestPath = DEFAULT_REPRESENTATIVE_PAIR_SOURCE_PATH) {
  return assertRepresentativePairSourceManifest(await readJson(manifestPath));
}

export async function loadValidatedRepresentativePairSourceManifest({ calibrationPath = DEFAULT_REPRESENTATIVE_CALIBRATION_PATH, manifestPath = DEFAULT_REPRESENTATIVE_PAIR_SOURCE_PATH } = {}) {
  const { manifest: observation } = await syncRepresentativeCalibrationManifest({ manifestPath: calibrationPath });
  const { manifest } = await syncRepresentativePairSourceManifest({ manifestPath, observation });
  return manifest;
}

export async function syncRepresentativePairSourceManifest({ manifestPath = DEFAULT_REPRESENTATIVE_PAIR_SOURCE_PATH, observation, write = false } = {}) {
  const manifest = await buildRepresentativePairSourceManifest({ observation });
  const serialized = serializeRepresentativePairSourceManifest(manifest);
  if (write) {
    await mkdir(dirname(manifestPath), { recursive: true });
    await writeFile(manifestPath, serialized);
    return { manifest, mode: "write" };
  }

  let current;
  try {
    current = await readFile(manifestPath, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") throw new Error(`Representative pair source manifest is missing at ${manifestPath}. Run with --write to create it.`);
    throw error;
  }
  if (current !== serialized) throw new Error(`Representative pair source manifest is stale at ${manifestPath}. Review the source or calibration change, then run with --write.`);
  return { manifest, mode: "validate" };
}
