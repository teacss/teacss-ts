import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { platform, release, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { presetTransformDiskCacheDirectory, presetTransformDiskCacheEntryCount } from "./app-fixtures.mjs";
import { summarizeSamples } from "./benchmark-statistics.mjs";
import { assertRepositoryUnchanged, captureRepositoryState, repositoryEnvironment } from "./repository-state.mjs";
import { inspectRuntime } from "./runtime-metadata.mjs";

const BENCH_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = dirname(BENCH_DIRECTORY);
const SCRIPT_PATH = fileURLToPath(import.meta.url);
const CONFIG_ENTRY = join(REPOSITORY_ROOT, "packages-engine", "config", "dist", "index.js");
const CONFIG_PACKAGE = join(REPOSITORY_ROOT, "packages-engine", "config", "package.json");
const JITI_PACKAGE = join(REPOSITORY_ROOT, "packages-engine", "config", "node_modules", "jiti", "package.json");
const EXPECTED_PRESET_NAME = "preset-cache-benchmark";
const STATE_PROTOCOLS = Object.freeze({
  disabled: Object.freeze({ cache: "disabled", preparation: "clear-before-every-sample" }),
  "empty-cold": Object.freeze({ cache: "enabled", preparation: "clear-before-every-sample" }),
  "warm-prime": Object.freeze({ cache: "enabled", preparation: "dedicated-prime-before-warmups" }),
});
export const PRESET_CACHE_STATES = Object.freeze(["disabled", "empty-cold", "warm-prime"]);
const REPORT_TOP_LEVEL_KEYS = Object.freeze(["benchmark", "environment", "fixture", "protocol", "results", "schemaVersion", "timestamp"]);
const RESULT_KEYS = Object.freeze(["cacheState", "expectedCacheEntries", "samples", "summary", "warmups"]);
const WARM_RESULT_KEYS = Object.freeze([...RESULT_KEYS, "prime"]);

function assertRunCount(name, value, allowZero) {
  const minimum = allowZero ? 0 : 1;
  if (!Number.isSafeInteger(value) || value < minimum) {
    throw new TypeError(`${name} must be an integer greater than or equal to ${minimum}; received ${value}`);
  }
}

export function createPresetCacheRunSchedule({ measuredRuns = 20, warmupRuns = 2 } = {}) {
  assertRunCount("measuredRuns", measuredRuns, false);
  assertRunCount("warmupRuns", warmupRuns, true);
  let rotation = 0;
  return [
    ["warmup", warmupRuns],
    ["measured", measuredRuns],
  ].flatMap(([phase, count]) =>
    Array.from({ length: count }, (_, index) => {
      const offset = rotation++ % PRESET_CACHE_STATES.length;
      return { index, order: [...PRESET_CACHE_STATES.slice(offset), ...PRESET_CACHE_STATES.slice(0, offset)], phase };
    }),
  );
}

function assertFiniteNonNegative(value, label) {
  if (!Number.isFinite(value) || value < 0) throw new Error(`${label} must be finite and non-negative`);
}

function assertSample(sample, state, label) {
  if (!sample || typeof sample !== "object") throw new Error(`${label} is missing`);
  if (!Number.isSafeInteger(sample.index) || sample.index < 0) throw new Error(`${label} index is invalid`);
  if (sample.presetName !== EXPECTED_PRESET_NAME) throw new Error(`${label} resolved the wrong preset`);
  assertFiniteNonNegative(sample.resolveMs, `${label} resolveMs`);
  assertFiniteNonNegative(sample.processWallMs, `${label} processWallMs`);
  if (sample.processWallMs < sample.resolveMs) throw new Error(`${label} process wall time is shorter than resolve time`);
  if (!Number.isSafeInteger(sample.cacheEntriesAfter) || sample.cacheEntriesAfter < 0) throw new Error(`${label} cache entry count is invalid`);
  if (!Number.isSafeInteger(sample.transformHookWrites) || sample.transformHookWrites < 0) throw new Error(`${label} transform-hook write count is invalid`);

  if (state === "disabled") {
    if (sample.transformHookWrites === 0) throw new Error(`${label} disabled sample must transform`);
    if (sample.cacheEntriesAfter !== 0) throw new Error(`${label} disabled sample wrote a disk-cache entry`);
  } else if (state === "empty-cold") {
    if (sample.transformHookWrites === 0) throw new Error(`${label} empty-cold sample must transform`);
    if (sample.cacheEntriesAfter === 0) throw new Error(`${label} empty-cold sample did not write a disk-cache entry`);
  } else {
    if (sample.transformHookWrites !== 0) throw new Error(`${label} warm-prime sample must hit the disk cache`);
    if (sample.cacheEntriesAfter === 0) throw new Error(`${label} warm-prime sample has no primed disk-cache entry`);
  }
}

function expectedSummary(samples) {
  return {
    processWallMs: summarizeSamples(samples.map((sample) => sample.processWallMs)),
    resolveMs: summarizeSamples(samples.map((sample) => sample.resolveMs)),
  };
}

export function assertPresetCacheBenchmarkReport(report) {
  if (report?.benchmark !== "teacss-preset-transform-disk-cache" || report.schemaVersion !== 1) {
    throw new Error("invalid preset-cache benchmark identity");
  }
  if (Object.hasOwn(report, "summary") || Object.hasOwn(report, "comparison") || Object.hasOwn(report, "ratio")) {
    throw new Error("preset-cache report must not contain a cross-state aggregate");
  }
  if (!isDeepStrictEqual(Object.keys(report).toSorted(), REPORT_TOP_LEVEL_KEYS.toSorted())) throw new Error("invalid preset-cache top-level schema");
  const runtime = report.environment?.runtime;
  if (!runtime || (runtime.name !== "node" && runtime.name !== "bun") || typeof runtime.version !== "string" || runtime.version.length === 0 || typeof runtime.executable !== "string" || runtime.executable.length === 0) {
    throw new Error("invalid preset-cache runtime metadata");
  }
  if (runtime.name === "node") {
    if (report.environment.node !== runtime.version || report.environment.nodeBinary !== runtime.executable || Object.hasOwn(report.environment, "bun") || Object.hasOwn(report.environment, "bunBinary")) {
      throw new Error("invalid preset-cache Node environment metadata");
    }
  } else if (report.environment.bun !== runtime.version || report.environment.bunBinary !== runtime.executable || Object.hasOwn(report.environment, "node") || Object.hasOwn(report.environment, "nodeBinary") || typeof runtime.nodeCompatibilityVersion !== "string" || runtime.nodeCompatibilityVersion.length === 0) {
    throw new Error("invalid preset-cache Bun environment metadata");
  }
  if (report.fixture?.presetLoading !== "local-preset" || !Number.isSafeInteger(report.fixture.fileCount) || report.fixture.fileCount < 1 || !/^[a-f0-9]{64}$/u.test(report.fixture.sourceSha256 ?? "")) {
    throw new Error("invalid preset-cache fixture metadata");
  }
  const protocol = report.protocol;
  if (protocol?.aggregation !== "per-state-only") {
    throw new Error("invalid preset-cache aggregation protocol");
  }
  if (protocol.process !== `fresh-${runtime.name}-process-per-sample`) throw new Error("invalid preset-cache runtime process protocol");
  assertRunCount("protocol.measuredRuns", protocol.measuredRuns, false);
  assertRunCount("protocol.warmupRuns", protocol.warmupRuns, true);
  if (!isDeepStrictEqual(protocol.states, STATE_PROTOCOLS)) throw new Error("invalid preset-cache state protocol");
  if (!isDeepStrictEqual(Object.keys(report.results ?? {}).toSorted(), PRESET_CACHE_STATES.toSorted())) throw new Error("preset-cache report must contain exactly three separate states");

  for (const state of PRESET_CACHE_STATES) {
    const result = report.results[state];
    const expectedKeys = state === "warm-prime" ? WARM_RESULT_KEYS : RESULT_KEYS;
    if (!isDeepStrictEqual(Object.keys(result ?? {}).toSorted(), expectedKeys.toSorted())) throw new Error(`invalid ${state} result schema`);
    if (result?.cacheState !== state || Object.hasOwn(result ?? {}, "comparison") || Object.hasOwn(result ?? {}, "ratio")) {
      throw new Error(`${state} result has invalid cache-state metadata`);
    }
    if (!Number.isSafeInteger(result.expectedCacheEntries) || result.expectedCacheEntries < 0 || (state === "disabled" ? result.expectedCacheEntries !== 0 : result.expectedCacheEntries === 0)) {
      throw new Error(`${state} expected cache entry count is invalid`);
    }
    if (!Array.isArray(result.samples) || result.samples.length !== protocol.measuredRuns) throw new Error(`${state} measured sample count does not match protocol`);
    if (!Array.isArray(result.warmups) || result.warmups.length !== protocol.warmupRuns) throw new Error(`${state} warmup sample count does not match protocol`);
    for (const [index, sample] of result.samples.entries()) {
      if (sample.index !== index) throw new Error(`${state} measured sample index mismatch`);
      assertSample(sample, state, `${state} sample`);
      if (sample.cacheEntriesAfter !== result.expectedCacheEntries) throw new Error(`${state} sample cache entry count does not match state: expected ${result.expectedCacheEntries}, received ${sample.cacheEntriesAfter}`);
    }
    for (const [index, sample] of result.warmups.entries()) {
      if (sample.index !== index) throw new Error(`${state} warmup sample index mismatch`);
      assertSample(sample, state, `${state} warmup`);
      if (sample.cacheEntriesAfter !== result.expectedCacheEntries) throw new Error(`${state} warmup cache entry count does not match state: expected ${result.expectedCacheEntries}, received ${sample.cacheEntriesAfter}`);
    }
    if (!isDeepStrictEqual(result.summary, expectedSummary(result.samples))) throw new Error(`${state} summary does not match raw samples`);

    if (state === "warm-prime") {
      assertSample(result.prime, "empty-cold", "warm-prime prime");
      if (result.prime.index !== 0) throw new Error("warm-prime prime index must be zero");
      if (result.prime.cacheEntriesAfter !== result.expectedCacheEntries) throw new Error(`warm-prime prime cache entry count does not match state: expected ${result.expectedCacheEntries}, received ${result.prime.cacheEntriesAfter}`);
    } else if (Object.hasOwn(result, "prime")) {
      throw new Error(`${state} must not report a prime`);
    }
  }
  return true;
}

function fixtureSources() {
  return { entry: 'export default { name: "preset-cache-benchmark" };\n' };
}

async function prepareFixture(root) {
  const sources = fixtureSources();
  await mkdir(join(root, "node_modules"), { recursive: true });
  await writeFile(join(root, "preset.mjs"), sources.entry);
  return createHash("sha256").update(`preset.mjs\0${sources.entry}`).digest("hex");
}

async function clearCache(root) {
  await rm(presetTransformDiskCacheDirectory(root), { force: true, recursive: true });
}

async function runWorker({ index, nodeBinary, root, state }) {
  const started = performance.now();
  const child = spawnSync(nodeBinary, [SCRIPT_PATH, "--worker", "--root", root, "--index", String(index)], {
    cwd: BENCH_DIRECTORY,
    encoding: "utf8",
    env: { ...process.env, TEACSS_PRESET_TRANSFORM_CACHE: state === "disabled" ? "false" : "true" },
    maxBuffer: 4 * 1024 * 1024,
  });
  const processWallMs = performance.now() - started;
  if (child.status !== 0) throw new Error(`preset-cache ${state} child failed (${child.status ?? "signal"}):\n${child.stderr || child.stdout}`);
  const line = child.stdout.trim().split("\n").at(-1);
  if (!line) throw new Error(`preset-cache ${state} child returned no result`);
  const result = JSON.parse(line);
  return { ...result, cacheEntriesAfter: await presetTransformDiskCacheEntryCount(root), processWallMs };
}

async function packageVersion(path) {
  return JSON.parse(await readFile(path, "utf8")).version;
}

async function environmentMetadata(nodeBinary, repository) {
  const [config, jiti] = await Promise.all([packageVersion(CONFIG_PACKAGE), packageVersion(JITI_PACKAGE)]);
  const runtime = inspectRuntime(nodeBinary);
  return {
    buildArtifactsSha256: process.env.TEACSS_BENCH_BUILD_SHA256 ?? null,
    dependencyArtifactsSha256: process.env.TEACSS_BENCH_DEPENDENCIES_SHA256 ?? null,
    ...repositoryEnvironment(repository),
    platform: `${platform()} ${release()}`,
    runtime,
    ...(runtime.name === "node" ? { node: runtime.version, nodeBinary: runtime.executable } : { bun: runtime.version, bunBinary: runtime.executable }),
    versions: { config, jiti },
  };
}

export async function runPresetCacheBenchmark({ measuredRuns = 20, nodeBinary = process.execPath, warmupRuns = 2 } = {}) {
  const repositoryStart = captureRepositoryState(REPOSITORY_ROOT);
  const schedule = createPresetCacheRunSchedule({ measuredRuns, warmupRuns });
  const temporaryRoot = await mkdtemp(join(tmpdir(), "teacss-preset-cache-bench-"));
  try {
    const roots = Object.fromEntries(PRESET_CACHE_STATES.map((state) => [state, join(temporaryRoot, state)]));
    const sourceHashes = await Promise.all(PRESET_CACHE_STATES.map((state) => prepareFixture(roots[state])));
    if (new Set(sourceHashes).size !== 1) throw new Error("preset-cache state fixtures are not byte-identical");

    await clearCache(roots["warm-prime"]);
    const prime = await runWorker({ index: 0, nodeBinary, root: roots["warm-prime"], state: "warm-prime" });
    if (prime.transformHookWrites === 0 || prime.cacheEntriesAfter === 0) throw new Error("dedicated warm-prime did not populate an empty disk cache");

    const raw = Object.fromEntries(PRESET_CACHE_STATES.map((state) => [state, { samples: [], warmups: [] }]));
    for (const run of schedule) {
      for (const state of run.order) {
        if (state !== "warm-prime") await clearCache(roots[state]);
        const sample = await runWorker({ index: run.index, nodeBinary, root: roots[state], state });
        raw[state][run.phase === "measured" ? "samples" : "warmups"].push(sample);
      }
    }

    const results = Object.fromEntries(
      PRESET_CACHE_STATES.map((state) => [
        state,
        {
          cacheState: state,
          expectedCacheEntries: state === "disabled" ? 0 : state === "warm-prime" ? prime.cacheEntriesAfter : raw[state].samples[0].cacheEntriesAfter,
          ...(state === "warm-prime" ? { prime } : {}),
          samples: raw[state].samples,
          summary: expectedSummary(raw[state].samples),
          warmups: raw[state].warmups,
        },
      ]),
    );
    const repository = assertRepositoryUnchanged(repositoryStart, captureRepositoryState(REPOSITORY_ROOT), "preset-cache benchmark");
    const environment = await environmentMetadata(nodeBinary, repository);
    const report = {
      benchmark: "teacss-preset-transform-disk-cache",
      environment,
      fixture: { fileCount: 1, presetLoading: "local-preset", sourceSha256: sourceHashes[0] },
      protocol: { aggregation: "per-state-only", measuredRuns, process: `fresh-${environment.runtime.name}-process-per-sample`, states: STATE_PROTOCOLS, warmupRuns },
      results,
      schemaVersion: 1,
      timestamp: new Date().toISOString(),
    };
    assertPresetCacheBenchmarkReport(report);
    return report;
  } finally {
    await rm(temporaryRoot, { force: true, recursive: true });
  }
}

async function workerMain() {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: { index: { type: "string" }, root: { type: "string" }, worker: { type: "boolean" } },
    strict: true,
  });
  const root = values.root;
  const index = Number(values.index);
  if (!root || !Number.isSafeInteger(index) || index < 0) throw new TypeError("worker requires a root and non-negative integer index");
  const { resolvePresets } = await import(pathToFileURL(CONFIG_ENTRY).href);
  const descriptor = Object.getOwnPropertyDescriptor(Error, "prepareStackTrace");
  let current = Error.prepareStackTrace;
  let transformHookWrites = 0;
  Object.defineProperty(Error, "prepareStackTrace", {
    configurable: true,
    get: () => current,
    set(value) {
      transformHookWrites++;
      current = value;
    },
  });
  let preset;
  const started = performance.now();
  try {
    [preset] = await resolvePresets([join(root, "preset.mjs")], root);
  } finally {
    if (descriptor) Object.defineProperty(Error, "prepareStackTrace", descriptor);
    else Reflect.deleteProperty(Error, "prepareStackTrace");
  }
  const resolveMs = performance.now() - started;
  process.stdout.write(`${JSON.stringify({ index, presetName: preset?.name, resolveMs, transformHookWrites })}\n`);
}

async function main() {
  const { values } = parseArgs({
    options: {
      "measured-runs": { type: "string" },
      output: { type: "string" },
      quick: { default: false, type: "boolean" },
      "warmup-runs": { type: "string" },
    },
    strict: true,
  });
  const report = await runPresetCacheBenchmark({
    measuredRuns: values["measured-runs"] === undefined ? (values.quick ? 3 : 20) : Number(values["measured-runs"]),
    warmupRuns: values["warmup-runs"] === undefined ? (values.quick ? 1 : 2) : Number(values["warmup-runs"]),
  });
  const output = `${JSON.stringify(report, null, 2)}\n`;
  if (values.output) {
    const outputPath = resolve(values.output);
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, output);
    process.stderr.write(`[preset-cache-bench] wrote ${outputPath}\n`);
  }
  process.stdout.write(output);
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  (process.argv.includes("--worker") ? workerMain() : main()).catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  });
}
