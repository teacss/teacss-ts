import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { extractorSplit, parseClassToken } from "../packages-engine/core/dist/index.js";
import { createSemanticPairBuckets, hashSemanticSources, isEligibleSemanticSingleDeclarationRow, readSemanticCorpusSources } from "./semantic-corpus.mjs";

const BENCH_ROOT = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = dirname(BENCH_ROOT);
const SHA256_PATTERN = /^[a-f0-9]{64}$/;
const SOURCE_SCOPES = Object.freeze({
  examples: Object.freeze({
    excludedFilenameFragments: Object.freeze([]),
    excludedPathSegments: Object.freeze([".astro", ".cache", ".vite-temp", "dist", "node_modules"]),
    extensions: Object.freeze([".astro", ".css", ".html", ".ts", ".tsx"]),
    roots: Object.freeze(["examples/astro-basic", "examples/react-rsbuild", "examples/react-vite"]),
  }),
  storybook: Object.freeze({
    excludedFilenameFragments: Object.freeze([".generated.", ".test."]),
    excludedPathSegments: Object.freeze(["_vocab", "dist", "fixtures", "node_modules"]),
    extensions: Object.freeze([".css", ".ts", ".tsx"]),
    roots: Object.freeze(["stories"]),
  }),
});
const EXTRACTION_CONTRACT = Object.freeze({
  extractor: "@teacss/core/extractor-split",
  match: "generated catalog token or parsed modifier body",
  modifierParser: "@teacss/core#parseClassToken",
  normalization: "A token with conditions and/or !important contributes to its catalog declaration body; other non-catalog outputs are not inferred.",
  scopes: SOURCE_SCOPES,
  version: 1,
  vocabulary: "stories/_vocab/metadata.generated.json + stories/_vocab/tables.generated/*.json",
});
export const REPRESENTATIVE_TOOLING_SOURCE_PATHS = Object.freeze([
  "packages-engine/core/src/extractors/split.ts",
  "packages-engine/core/src/group.ts",
  "packages-engine/core/src/token.ts",
  "packages-engine/core/src/utils/escape.ts",
  "packages-engine/core/src/utils/helpers.ts",
  "packages-engine/core/src/utils/source.ts",
]);

export const DEFAULT_REPRESENTATIVE_CALIBRATION_PATH = join(BENCH_ROOT, "corpora", "representative-observed-v1.json");

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function hashJson(value) {
  return sha256(JSON.stringify(value));
}

function repositoryPath(path) {
  return relative(REPOSITORY_ROOT, path).split(sep).join("/");
}

async function walkFiles(root, excludedPathSegments, paths = []) {
  const entries = await readdir(root, { withFileTypes: true });
  for (const entry of entries.toSorted((left, right) => left.name.localeCompare(right.name))) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) {
      if (!excludedPathSegments.includes(entry.name)) await walkFiles(path, excludedPathSegments, paths);
    } else if (entry.isFile()) {
      paths.push(path);
    }
  }
  return paths;
}

async function readScopeSources(scope) {
  const paths = (await Promise.all(scope.roots.map((root) => walkFiles(join(REPOSITORY_ROOT, root), scope.excludedPathSegments))))
    .flat()
    .filter((path) => {
      if (!scope.extensions.includes(extname(path))) return false;
      return scope.excludedFilenameFragments.every((fragment) => !basename(path).includes(fragment));
    })
    .toSorted();
  return await Promise.all(
    paths.map(async (path) => {
      const code = await readFile(path, "utf8");
      return { code, path: repositoryPath(path), sha256: sha256(code) };
    }),
  );
}

async function hashToolingSources() {
  const records = await Promise.all(
    REPRESENTATIVE_TOOLING_SOURCE_PATHS.map(async (path) => {
      const code = await readFile(join(REPOSITORY_ROOT, path), "utf8");
      return { path, sha256: sha256(code) };
    }),
  );
  return hashJson(records);
}

function catalogTokens(tables) {
  const tokens = new Set();
  for (const table of Object.values(tables)) {
    for (const rows of Object.values(table)) {
      for (const row of rows) tokens.add(row.class);
    }
  }
  return tokens;
}

function eligibleTokens(metadata, tables) {
  const buckets = createSemanticPairBuckets(metadata, tables, { isEligibleRow: isEligibleSemanticSingleDeclarationRow });
  return new Set(buckets.flatMap(({ rows }) => rows.map((row) => row.class)));
}

function emptyScopeStatistics(fileCount) {
  return {
    catalogExactOccurrences: 0,
    catalogIneligibleOccurrences: 0,
    catalogMatchedOccurrences: 0,
    conditionedOccurrences: 0,
    extractorOutputs: 0,
    files: fileCount,
    importantOccurrences: 0,
    parsedModifierBodyOccurrences: 0,
    representedEligibleOccurrences: 0,
    nonCatalogExtractorOutputs: 0,
  };
}

async function observeScope(records, catalog, eligible, tokenCounts, scopeName) {
  const statistics = emptyScopeStatistics(records.length);
  for (const { code } of records) {
    const extracted = await extractorSplit.extract({ code });
    for (const token of extracted) {
      if (!token) continue;
      statistics.extractorOutputs++;
      const parsed = parseClassToken(token);
      let baseToken;
      if (catalog.has(token)) {
        statistics.catalogExactOccurrences++;
        baseToken = token;
      } else if ((parsed.conditions.length > 0 || parsed.important) && catalog.has(parsed.body)) {
        statistics.parsedModifierBodyOccurrences++;
        baseToken = parsed.body;
      } else {
        statistics.nonCatalogExtractorOutputs++;
        continue;
      }

      statistics.catalogMatchedOccurrences++;
      if (parsed.conditions.length > 0) statistics.conditionedOccurrences++;
      if (parsed.important) statistics.importantOccurrences++;
      if (!eligible.has(baseToken)) {
        statistics.catalogIneligibleOccurrences++;
        continue;
      }

      statistics.representedEligibleOccurrences++;
      tokenCounts[baseToken][scopeName]++;
      tokenCounts[baseToken].total++;
    }
  }
  return statistics;
}

function assertNonNegativeInteger(description, value) {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(`${description} must be a non-negative safe integer; received ${value}`);
}

function assertEqual(actual, expected, description) {
  if (actual !== expected) throw new Error(`${description} must be ${expected}; received ${actual}`);
}

function assertScopeStatistics(scope) {
  if (scope == null || typeof scope !== "object" || Array.isArray(scope)) throw new TypeError("Representative calibration scope statistics must be an object");
  assertNonNegativeInteger("Representative calibration catalogExactOccurrences", scope.catalogExactOccurrences);
  assertNonNegativeInteger("Representative calibration catalogIneligibleOccurrences", scope.catalogIneligibleOccurrences);
  assertNonNegativeInteger("Representative calibration catalogMatchedOccurrences", scope.catalogMatchedOccurrences);
  assertNonNegativeInteger("Representative calibration conditionedOccurrences", scope.conditionedOccurrences);
  assertNonNegativeInteger("Representative calibration extractorOutputs", scope.extractorOutputs);
  assertNonNegativeInteger("Representative calibration files", scope.files);
  assertNonNegativeInteger("Representative calibration importantOccurrences", scope.importantOccurrences);
  assertNonNegativeInteger("Representative calibration parsedModifierBodyOccurrences", scope.parsedModifierBodyOccurrences);
  assertNonNegativeInteger("Representative calibration representedEligibleOccurrences", scope.representedEligibleOccurrences);
  assertNonNegativeInteger("Representative calibration nonCatalogExtractorOutputs", scope.nonCatalogExtractorOutputs);
  assertEqual(scope.catalogMatchedOccurrences, scope.catalogExactOccurrences + scope.parsedModifierBodyOccurrences, "Representative calibration catalog matched occurrences");
  assertEqual(scope.extractorOutputs, scope.catalogMatchedOccurrences + scope.nonCatalogExtractorOutputs, "Representative calibration extractor output partition");
  assertEqual(scope.catalogMatchedOccurrences, scope.catalogIneligibleOccurrences + scope.representedEligibleOccurrences, "Representative calibration eligibility partition");
}

export async function buildRepresentativeCalibrationManifest() {
  const [{ metadata, tables }, examples, storybook, toolingSha256] = await Promise.all([readSemanticCorpusSources(), readScopeSources(SOURCE_SCOPES.examples), readScopeSources(SOURCE_SCOPES.storybook), hashToolingSources()]);
  const catalog = catalogTokens(tables);
  const eligible = eligibleTokens(metadata, tables);
  const tokenCounts = Object.fromEntries([...eligible].toSorted().map((token) => [token, { examples: 0, storybook: 0, total: 0 }]));
  const exampleStatistics = await observeScope(examples, catalog, eligible, tokenCounts, "examples");
  const storybookStatistics = await observeScope(storybook, catalog, eligible, tokenCounts, "storybook");
  const observedTokenCounts = Object.fromEntries(Object.entries(tokenCounts).filter(([, { total }]) => total > 0));
  const sourceComponents = {
    examplesSha256: hashJson(examples.map(({ path, sha256: fileSha256 }) => ({ path, sha256: fileSha256 }))),
    storybookSha256: hashJson(storybook.map(({ path, sha256: fileSha256 }) => ({ path, sha256: fileSha256 }))),
    toolingSha256,
    vocabularySha256: hashSemanticSources(metadata, tables),
  };
  const source = { ...sourceComponents, sourceSha256: hashJson(sourceComponents) };
  const manifestWithoutHash = {
    schemaVersion: 1,
    id: "representative-observed-v1",
    extraction: EXTRACTION_CONTRACT,
    source,
    statistics: {
      eligibleTokens: eligible.size,
      examples: exampleStatistics,
      observedEligibleTokens: Object.keys(observedTokenCounts).length,
      storybook: storybookStatistics,
    },
    tokenCounts: observedTokenCounts,
  };
  return assertRepresentativeCalibrationManifest({ ...manifestWithoutHash, calibrationSha256: hashJson(manifestWithoutHash) });
}

export function assertRepresentativeCalibrationManifest(manifest) {
  if (manifest == null || typeof manifest !== "object" || Array.isArray(manifest)) throw new TypeError("Representative calibration manifest must be an object");
  assertEqual(manifest.schemaVersion, 1, "Representative calibration schemaVersion");
  assertEqual(manifest.id, "representative-observed-v1", "Representative calibration id");
  assertEqual(JSON.stringify(manifest.extraction), JSON.stringify(EXTRACTION_CONTRACT), "Representative calibration extraction contract");
  if (!SHA256_PATTERN.test(manifest.calibrationSha256 ?? "")) throw new Error("Representative calibration calibrationSha256 must be a SHA-256 hash");
  if (!SHA256_PATTERN.test(manifest.source?.examplesSha256 ?? "")) throw new Error("Representative calibration examplesSha256 must be a SHA-256 hash");
  if (!SHA256_PATTERN.test(manifest.source?.sourceSha256 ?? "")) throw new Error("Representative calibration sourceSha256 must be a SHA-256 hash");
  if (!SHA256_PATTERN.test(manifest.source?.storybookSha256 ?? "")) throw new Error("Representative calibration storybookSha256 must be a SHA-256 hash");
  if (!SHA256_PATTERN.test(manifest.source?.toolingSha256 ?? "")) throw new Error("Representative calibration toolingSha256 must be a SHA-256 hash");
  if (!SHA256_PATTERN.test(manifest.source?.vocabularySha256 ?? "")) throw new Error("Representative calibration vocabularySha256 must be a SHA-256 hash");
  if (manifest.tokenCounts == null || typeof manifest.tokenCounts !== "object" || Array.isArray(manifest.tokenCounts)) throw new TypeError("Representative calibration tokenCounts must be an object");

  const tokens = Object.keys(manifest.tokenCounts);
  assertEqual(JSON.stringify(tokens), JSON.stringify(tokens.toSorted()), "Representative calibration token order");
  assertEqual(tokens.length, manifest.statistics?.observedEligibleTokens, "Representative calibration observed eligible token count");
  let examples = 0;
  let observed = 0;
  let storybook = 0;
  for (const token of tokens) {
    const counts = manifest.tokenCounts[token];
    if (counts == null || typeof counts !== "object" || Array.isArray(counts)) throw new TypeError(`Representative calibration count for ${token} must be an object`);
    assertNonNegativeInteger(`Representative calibration examples count for ${token}`, counts.examples);
    assertNonNegativeInteger(`Representative calibration Storybook count for ${token}`, counts.storybook);
    assertNonNegativeInteger(`Representative calibration total count for ${token}`, counts.total);
    assertEqual(counts.total, counts.examples + counts.storybook, `Representative calibration total count for ${token}`);
    if (counts.total === 0) throw new Error(`Representative calibration count for ${token} must be observed`);
    examples += counts.examples;
    storybook += counts.storybook;
    if (counts.total > 0) observed++;
  }
  const { sourceSha256, ...sourceComponents } = manifest.source;
  assertEqual(hashJson(sourceComponents), sourceSha256, "Representative calibration sourceSha256");
  assertScopeStatistics(manifest.statistics?.examples);
  assertScopeStatistics(manifest.statistics?.storybook);
  assertEqual(examples, manifest.statistics.examples.representedEligibleOccurrences, "Representative calibration represented example occurrences");
  assertEqual(storybook, manifest.statistics.storybook.representedEligibleOccurrences, "Representative calibration represented Storybook occurrences");
  assertEqual(observed, manifest.statistics.observedEligibleTokens, "Representative calibration observed eligible token count");

  const { calibrationSha256, ...manifestWithoutHash } = manifest;
  assertEqual(hashJson(manifestWithoutHash), calibrationSha256, "Representative calibration calibrationSha256");
  return manifest;
}

export function serializeRepresentativeCalibrationManifest(manifest) {
  const serialized = JSON.stringify(assertRepresentativeCalibrationManifest(manifest), null, 2);
  const compactStringArrays = serialized.replace(/\[\r?\n((?:[ \t]+"(?:\\.|[^"\\])*",?\r?\n)+)[ \t]*\]/g, (_array, entries) => {
    const values = entries
      .trim()
      .split(/\r?\n/)
      .map((entry) => entry.trim().replace(/,$/, ""));
    return `[${values.join(", ")}]`;
  });
  return `${compactStringArrays}\n`;
}

export async function loadRepresentativeCalibrationManifest(manifestPath = DEFAULT_REPRESENTATIVE_CALIBRATION_PATH) {
  return assertRepresentativeCalibrationManifest(JSON.parse(await readFile(manifestPath, "utf8")));
}

export async function syncRepresentativeCalibrationManifest({ manifestPath = DEFAULT_REPRESENTATIVE_CALIBRATION_PATH, write = false } = {}) {
  const manifest = await buildRepresentativeCalibrationManifest();
  const serialized = serializeRepresentativeCalibrationManifest(manifest);
  if (write) {
    await mkdir(dirname(manifestPath), { recursive: true });
    await writeFile(manifestPath, serialized);
    return { manifest, mode: "write" };
  }

  let current;
  try {
    current = await readFile(manifestPath, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") throw new Error(`Representative calibration manifest is missing at ${manifestPath}. Run with --write to create it.`);
    throw error;
  }
  if (current !== serialized) throw new Error(`Representative calibration manifest is stale at ${manifestPath}. Review the source change, then run with --write.`);
  return { manifest, mode: "validate" };
}
