import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "css-tree";

const BENCH_ROOT = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = dirname(BENCH_ROOT);
const GLOBAL_KEYWORDS = new Set(["inherit", "initial", "revert", "revert-layer", "unset"]);
const CORPUS_CONTRACT = Object.freeze({ categories: 34, eligible: 8_653, pages: 333, pairs: 1_000 });

export const DEFAULT_SEMANTIC_CORPUS_PATH = join(BENCH_ROOT, "corpora", "semantic-direct-v1.json");

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function hashJson(value) {
  return sha256(JSON.stringify(value));
}

export function hashSemanticPairs(pairs) {
  return hashJson(pairs);
}

export function hashSemanticSources(metadata, tables) {
  return hashJson({ metadata, tables });
}

function tokenValue(token) {
  const separator = token.indexOf(":");
  return separator < 0 ? token : token.slice(separator + 1);
}

export function isSingleSemanticDeclaration(css) {
  if (typeof css !== "string" || !css.endsWith(";")) return false;
  try {
    const declarations = [...parse(css, { context: "declarationList" }).children];
    return declarations.length === 1 && declarations[0]?.type === "Declaration";
  } catch {
    return false;
  }
}

export function hasSemanticPairEligibility(category, page, row) {
  const status = page.tokenStatuses?.[row.class];
  const tier = row.tier ?? status?.tier ?? page.tier;
  const browserGate = row.browserGate ?? status?.browserGate ?? page.browserGate;
  return category !== "bases" && row.role !== "alias" && isSingleSemanticDeclaration(row.css) && tier === "stable" && browserGate == null && !GLOBAL_KEYWORDS.has(tokenValue(row.class)) && !row.css.includes('"');
}

export function isEligibleSemanticDirectRow(category, page, row) {
  return hasSemanticPairEligibility(category, page, row) && (row.kind ?? page.kind) === "direct";
}

export function isEligibleSemanticSingleDeclarationRow(category, page, row) {
  if (!hasSemanticPairEligibility(category, page, row)) return false;
  const kind = row.kind ?? (page.kind === "mixed" ? "direct" : page.kind);
  return kind !== "composer" && kind !== "recipe";
}

export function tailwindArbitraryProperty(css) {
  const separator = css.indexOf(":");
  const property = css.slice(0, separator);
  const value = css.slice(separator + 1, -1);
  const encodedValue = value.replaceAll("_", String.raw`\_`).replaceAll(" ", "_");
  return `[${property}:${encodedValue}]`;
}

export function createSemanticPair(category, page, row) {
  return {
    category,
    page,
    tea: row.class,
    tailwind: tailwindArbitraryProperty(row.css),
    declaration: row.css.slice(0, -1),
  };
}

export function createSemanticPairBuckets(metadata, tables, { isEligibleRow = isEligibleSemanticDirectRow } = {}) {
  const buckets = [];
  for (const [category, pages] of Object.entries(metadata)) {
    const table = tables[category];
    if (table == null) throw new Error(`Missing generated vocabulary table for ${category}`);
    for (const [pageName, page] of Object.entries(pages)) {
      const rows = table[pageName];
      if (!Array.isArray(rows)) throw new Error(`Missing generated vocabulary page ${category}/${pageName}`);
      const eligible = rows.filter((row) => isEligibleRow(category, page, row));
      if (eligible.length > 0) buckets.push({ category, page: pageName, rows: eligible });
    }
  }
  return buckets;
}

export function selectSemanticPairsRoundRobin(buckets, pairCount) {
  const pairs = [];
  const seenDeclarations = new Set();
  const seenTea = new Set();
  const seenTailwind = new Set();
  const maximumDepth = Math.max(...buckets.map(({ rows }) => rows.length));

  for (let depth = 0; depth < maximumDepth && pairs.length < pairCount; depth++) {
    for (const bucket of buckets) {
      const row = bucket.rows[depth];
      if (row == null) continue;
      const pair = createSemanticPair(bucket.category, bucket.page, row);
      if (seenDeclarations.has(pair.declaration) || seenTea.has(pair.tea) || seenTailwind.has(pair.tailwind)) continue;
      seenDeclarations.add(pair.declaration);
      seenTea.add(pair.tea);
      seenTailwind.add(pair.tailwind);
      pairs.push(pair);
      if (pairs.length === pairCount) break;
    }
  }

  if (pairs.length !== pairCount) {
    throw new Error(`Semantic corpus produced ${pairs.length}/${pairCount} unique pairs`);
  }
  return pairs;
}

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

export async function readSemanticCorpusSources() {
  const metadata = await readJson(join(REPOSITORY_ROOT, "stories", "_vocab", "metadata.generated.json"));
  const tables = {};
  for (const category of Object.keys(metadata)) {
    tables[category] = await readJson(join(REPOSITORY_ROOT, "stories", "_vocab", "tables.generated", `${category}.json`));
  }
  const benchmarkPackage = await readJson(join(BENCH_ROOT, "package.json"));
  const tailwindVersion = benchmarkPackage.dependencies?.tailwindcss;
  if (typeof tailwindVersion !== "string") throw new Error("bench/package.json must pin tailwindcss");
  return { metadata, tables, tailwindVersion };
}

export async function buildSemanticCorpusManifest() {
  const { metadata, tables, tailwindVersion } = await readSemanticCorpusSources();
  const buckets = createSemanticPairBuckets(metadata, tables);
  const eligible = buckets.reduce((total, bucket) => total + bucket.rows.length, 0);
  const pairs = selectSemanticPairsRoundRobin(buckets, CORPUS_CONTRACT.pairs);
  const manifest = {
    schemaVersion: 1,
    id: "semantic-direct-v1",
    source: {
      tables: "stories/_vocab/tables.generated/*.json",
      metadata: "stories/_vocab/metadata.generated.json",
      tailwindVersion,
      selectionVersion: 1,
      sourceSha256: hashSemanticSources(metadata, tables),
    },
    statistics: {
      categories: new Set(buckets.map((bucket) => bucket.category)).size,
      eligible,
      pages: buckets.length,
      pairs: pairs.length,
    },
    pairsSha256: hashSemanticPairs(pairs),
    pairs,
  };
  return assertSemanticCorpusManifest(manifest);
}

function assertEqual(actual, expected, description) {
  if (actual !== expected) throw new Error(`${description} must be ${expected}; received ${actual}`);
}

export function assertSemanticCorpusManifest(manifest) {
  if (manifest == null || typeof manifest !== "object") throw new TypeError("Semantic corpus manifest must be an object");
  if (!Array.isArray(manifest.pairs)) throw new TypeError("Semantic corpus manifest pairs must be an array");
  assertEqual(manifest.schemaVersion, 1, "Semantic corpus schemaVersion");
  assertEqual(manifest.id, "semantic-direct-v1", "Semantic corpus id");
  assertEqual(manifest.source?.tailwindVersion, "4.3.3", "Semantic corpus Tailwind version");
  assertEqual(manifest.source?.selectionVersion, 1, "Semantic corpus selectionVersion");
  assertEqual(manifest.statistics?.categories, CORPUS_CONTRACT.categories, "Semantic corpus category count");
  assertEqual(manifest.statistics?.eligible, CORPUS_CONTRACT.eligible, "Semantic corpus eligible count");
  assertEqual(manifest.statistics?.pages, CORPUS_CONTRACT.pages, "Semantic corpus page count");
  assertEqual(manifest.statistics?.pairs, CORPUS_CONTRACT.pairs, "Semantic corpus pair count");
  assertEqual(manifest.pairs.length, CORPUS_CONTRACT.pairs, "Semantic corpus pairs length");

  if (!/^[a-f0-9]{64}$/.test(manifest.source?.sourceSha256 ?? "")) throw new Error("Semantic corpus sourceSha256 must be a SHA-256 hash");
  if (!/^[a-f0-9]{64}$/.test(manifest.pairsSha256 ?? "")) throw new Error("Semantic corpus pairsSha256 must be a SHA-256 hash");
  if (!manifest.pairs.every((pair) => [pair.category, pair.page, pair.tea, pair.tailwind, pair.declaration].every((value) => typeof value === "string" && value.length > 0))) {
    throw new Error("Semantic corpus pairs must contain non-empty string fields");
  }
  if (!manifest.pairs.every((pair) => !/[\s"]/u.test(pair.tea) && !/[\s"]/u.test(pair.tailwind))) {
    throw new Error("Semantic corpus tokens must be static double-quoted class attribute values");
  }

  assertEqual(new Set(manifest.pairs.map((pair) => pair.category)).size, CORPUS_CONTRACT.categories, "Semantic corpus selected category count");
  assertEqual(new Set(manifest.pairs.map((pair) => `${pair.category}/${pair.page}`)).size, CORPUS_CONTRACT.pages, "Semantic corpus selected page count");
  assertEqual(new Set(manifest.pairs.map((pair) => pair.tea)).size, CORPUS_CONTRACT.pairs, "Semantic corpus TeaCSS uniqueness");
  assertEqual(new Set(manifest.pairs.map((pair) => pair.tailwind)).size, CORPUS_CONTRACT.pairs, "Semantic corpus Tailwind uniqueness");
  assertEqual(new Set(manifest.pairs.map((pair) => pair.declaration)).size, CORPUS_CONTRACT.pairs, "Semantic corpus declaration uniqueness");
  assertEqual(hashSemanticPairs(manifest.pairs), manifest.pairsSha256, "Semantic corpus pairsSha256");
  return manifest;
}

export function serializeSemanticCorpusManifest(manifest) {
  return `${JSON.stringify(assertSemanticCorpusManifest(manifest), null, 2)}\n`;
}

export async function loadSemanticCorpusManifest(manifestPath = DEFAULT_SEMANTIC_CORPUS_PATH) {
  return assertSemanticCorpusManifest(await readJson(manifestPath));
}

export async function syncSemanticCorpusManifest({ manifestPath = DEFAULT_SEMANTIC_CORPUS_PATH, write = false } = {}) {
  const manifest = await buildSemanticCorpusManifest();
  const serialized = serializeSemanticCorpusManifest(manifest);
  if (write) {
    await mkdir(dirname(manifestPath), { recursive: true });
    await writeFile(manifestPath, serialized);
    return { manifest, mode: "write" };
  }

  let current;
  try {
    current = await readFile(manifestPath, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") throw new Error(`Semantic corpus manifest is missing at ${manifestPath}. Run with --write to create it.`);
    throw error;
  }
  if (current !== serialized) throw new Error(`Semantic corpus manifest is stale at ${manifestPath}. Review the source change, then run with --write.`);
  return { manifest, mode: "validate" };
}
