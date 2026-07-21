import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { cpus, machine, platform, release, tmpdir, totalmem } from "node:os";
import { dirname, join, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { APP_BENCHMARK_SCENARIOS, createAppCorpus, createAppCorpusFromPairs } from "./app-corpus.mjs";
import { createPresetTransformDiskCacheMeasurementProtocol, prepareAppFixtures, presetTransformDiskCacheEntryCount, TEACSS_PRESET_LOADINGS } from "./app-fixtures.mjs";
import { createRunSchedule, summarizeSamples } from "./benchmark-statistics.mjs";
import { validateBuiltCssDeclarations } from "./built-css-parity.mjs";
import { assertRepositoryUnchanged, captureRepositoryState, repositoryEnvironment } from "./repository-state.mjs";
import { createRepresentativeAppCorpus } from "./representative-corpus.mjs";
import { loadValidatedRepresentativePairSourceManifest } from "./representative-pair-source.mjs";
import { inspectRuntime } from "./runtime-metadata.mjs";
import { auditSelectorCoverage } from "./selector-coverage.mjs";
import { loadSemanticCorpusManifest } from "./semantic-corpus.mjs";

const BENCH_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = dirname(BENCH_DIRECTORY);
const BUILD_CHILD = join(BENCH_DIRECTORY, "vite-build-once.mjs");
const SIDES = ["teacss", "tailwind"];
export const DEFAULT_VITE_PRESET_LOADING = "bare-package-preset";

function assertPresetLoading(presetLoading) {
  if (!TEACSS_PRESET_LOADINGS.includes(presetLoading)) {
    throw new TypeError(`presetLoading must be ${TEACSS_PRESET_LOADINGS.join(" or ")}; received ${presetLoading}`);
  }
}

function metric(samples, select) {
  return summarizeSamples(samples.map(select));
}

export function summarizeBuildSamples(samples) {
  if (samples.length === 0) throw new TypeError("build samples cannot be empty");
  if (new Set(samples.map((sample) => sample.output.sha256)).size !== 1) {
    throw new Error("Vite produced non-deterministic output across measured samples");
  }
  return {
    buildWallMs: metric(samples, (sample) => sample.timing.wallMs),
    cpuMs: metric(samples, (sample) => sample.timing.userCpuMs + sample.timing.systemCpuMs),
    cssBrotliBytes: metric(samples, (sample) => sample.output.byType.css.brotliBytes),
    cssGzipBytes: metric(samples, (sample) => sample.output.byType.css.gzipBytes),
    cssRawBytes: metric(samples, (sample) => sample.output.byType.css.rawBytes),
    jsRawBytes: metric(samples, (sample) => sample.output.byType.js.rawBytes),
    maxRssKiB: metric(samples, (sample) => sample.memory.maxRssKiB),
    totalRawBytes: metric(samples, (sample) => sample.output.total.rawBytes),
  };
}

function medianRatio(teacss, tailwind, key) {
  const denominator = tailwind[key].median;
  return denominator === 0 ? null : teacss[key].median / denominator;
}

export function compareBuildSummaries({ tailwind, teacss }) {
  return {
    buildWallMs: medianRatio(teacss, tailwind, "buildWallMs"),
    cpuMs: medianRatio(teacss, tailwind, "cpuMs"),
    cssBrotliBytes: medianRatio(teacss, tailwind, "cssBrotliBytes"),
    cssGzipBytes: medianRatio(teacss, tailwind, "cssGzipBytes"),
    cssRawBytes: medianRatio(teacss, tailwind, "cssRawBytes"),
    maxRssKiB: medianRatio(teacss, tailwind, "maxRssKiB"),
  };
}

export function assertViteBuildSampleIdentity(sample, { index, mode, side }) {
  if (sample?.index !== index) throw new Error(`Vite build sample index mismatch: expected ${index}, received ${sample?.index ?? "missing"}`);
  if (sample.side !== side) throw new Error(`Vite build sample side mismatch: expected ${side}, received ${sample.side ?? "missing"}`);
  if (sample.mode !== mode) throw new Error(`Vite build sample mode mismatch: expected ${mode}, received ${sample.mode ?? "missing"}`);
  return sample;
}

export function createViteFreshProcessProtocol(runtime) {
  if (
    !runtime ||
    (runtime.name !== "node" && runtime.name !== "bun") ||
    typeof runtime.executable !== "string" ||
    runtime.executable.length === 0 ||
    typeof runtime.version !== "string" ||
    runtime.version.length === 0 ||
    (runtime.name === "bun" && (typeof runtime.nodeCompatibilityVersion !== "string" || runtime.nodeCompatibilityVersion.length === 0))
  ) {
    throw new Error("invalid Vite benchmark runtime metadata");
  }
  return `fresh-${runtime.name}-process-per-sample`;
}

function commandOutput(command, args, cwd = REPOSITORY_ROOT) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : undefined;
}

async function packageVersion(path) {
  return JSON.parse(await readFile(path, "utf8")).version;
}

async function environmentMetadata(nodeBinary, repository) {
  const [tailwind, vite, react, playwrightCore, teacss] = await Promise.all([
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "tailwindcss", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "vite", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "react", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "playwright-core", "package.json")),
    packageVersion(join(REPOSITORY_ROOT, "packages-integrations", "teacss", "package.json")),
  ]);
  const runtime = inspectRuntime(nodeBinary);
  return {
    buildArtifactsSha256: process.env.TEACSS_BENCH_BUILD_SHA256 ?? null,
    cpu: cpus()[0]?.model ?? "unknown",
    dependencyArtifactsSha256: process.env.TEACSS_BENCH_DEPENDENCIES_SHA256 ?? null,
    ...repositoryEnvironment(repository),
    machine: machine(),
    memoryBytes: totalmem(),
    platform: `${platform()} ${release()}`,
    runtime,
    ...(runtime.name === "node" ? { node: runtime.version, nodeBinary: runtime.executable } : { bun: runtime.version, bunBinary: runtime.executable }),
    versions: { playwrightCore, react, tailwind, teacss, vite },
  };
}

async function runBuildChild({ includeCssSources = false, includeSelectors = false, index, mode, nodeBinary, observePresetTransforms = false, root, side }) {
  const temporaryRoot = await mkdtemp(join(tmpdir(), `teacss-vite-${side}-`));
  const outDir = join(temporaryRoot, "dist");
  const args = [BUILD_CHILD, "--side", side, "--mode", mode, "--root", root, "--out-dir", outDir];
  if (index !== undefined) args.push("--index", String(index));
  if (includeCssSources) args.push("--include-css-sources");
  if (includeSelectors) args.push("--include-selectors");
  if (observePresetTransforms) args.push("--observe-preset-transforms");
  const started = performance.now();
  try {
    const child = spawnSync(nodeBinary, args, {
      cwd: BENCH_DIRECTORY,
      encoding: "utf8",
      env: { ...process.env, NODE_ENV: "production" },
      maxBuffer: 64 * 1024 * 1024,
    });
    const processWallMs = performance.now() - started;
    if (child.status !== 0) {
      throw new Error(`Vite ${side} child failed (${child.status ?? "signal"}):\n${child.stderr || child.stdout}`);
    }
    const line = child.stdout.trim().split("\n").at(-1);
    if (!line) throw new Error(`Vite ${side} child returned no result`);
    const result = JSON.parse(line);
    result.timing.processWallMs = processWallMs;
    if (index !== undefined) assertViteBuildSampleIdentity(result, { index, mode, side });
    return result;
  } finally {
    await rm(temporaryRoot, { force: true, recursive: true });
  }
}

function expectedSelectors(corpus, side) {
  return corpus.pairs.map((pair) => (side === "teacss" ? pair.tea : pair.tailwind));
}

export function assertBuildOutputMatchesValidation(result, validation, label) {
  const expected = validation?.output?.sha256;
  const received = result?.output?.sha256;
  if (typeof expected !== "string" || typeof received !== "string" || received !== expected) {
    throw new Error(`${label} output does not match the correctness build: expected ${expected ?? "missing"}, received ${received ?? "missing"}`);
  }
  return result;
}

const VITE_PRESET_TRANSFORM_TELEMETRY = Object.freeze({
  mechanism: "error-prepare-stack-trace-write-observer",
  scope: "timed-vite-build",
  setupAndTeardown: "outside-build-timing",
});

function assertCacheEntryCount(value, label) {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(`${label} cache entry count is invalid`);
}

export function assertVitePresetTransformTelemetry({ cacheEntriesAfter, cacheEntriesBefore, expectedCacheEntries, label, result, state }) {
  assertCacheEntryCount(cacheEntriesBefore, `${label} before`);
  assertCacheEntryCount(cacheEntriesAfter, `${label} after`);
  assertCacheEntryCount(expectedCacheEntries, `${label} expected`);
  const telemetry = result?.presetTransformTelemetry;
  if (!telemetry || typeof telemetry !== "object") throw new Error(`${label} is missing preset-transform telemetry`);
  for (const [key, value] of Object.entries(VITE_PRESET_TRANSFORM_TELEMETRY)) {
    if (telemetry[key] !== value) throw new Error(`${label} has invalid preset-transform telemetry ${key}`);
  }
  if (!Number.isSafeInteger(telemetry.transformHookWrites) || telemetry.transformHookWrites < 0) {
    throw new Error(`${label} has an invalid preset-transform write count`);
  }

  if (state === "empty-cold") {
    if (cacheEntriesBefore !== 0) throw new Error(`${label} fixture-local cache must start empty`);
    if (expectedCacheEntries === 0 || cacheEntriesAfter !== expectedCacheEntries) throw new Error(`${label} did not populate the expected disk-cache entries`);
    if (telemetry.transformHookWrites === 0) throw new Error(`${label} empty-cold child must transform`);
    return { ...telemetry, cacheAccess: "transform-miss-populated-disk-cache", cacheEntriesAfter, cacheEntriesBefore, state };
  }
  if (state !== "warm-prime") throw new TypeError(`${label} has unknown preset-transform cache state ${state}`);
  if (cacheEntriesBefore !== expectedCacheEntries || cacheEntriesAfter !== expectedCacheEntries) {
    throw new Error(`${label} warm-prime cache entry count changed: expected ${expectedCacheEntries}, received ${cacheEntriesBefore} before and ${cacheEntriesAfter} after`);
  }
  if (telemetry.transformHookWrites !== 0) throw new Error(`${label} warm-prime child must not transform`);
  return { ...telemetry, cacheAccess: "disk-cache-transform-hit", cacheEntriesAfter, cacheEntriesBefore, state };
}

function compactValidation(result, coverage, declarations) {
  const { classSelectors: _classSelectors, sources: _sources, ...css } = result.output.css;
  return {
    coverage: {
      actualCount: coverage.actualCount,
      complete: coverage.complete,
      expectedCount: coverage.expectedCount,
      extra: coverage.extra,
      missing: coverage.missing,
    },
    declarations,
    output: { ...result.output, css },
    ...(result.presetTransformTelemetry ? { presetTransformTelemetry: result.presetTransformTelemetry } : {}),
    timing: result.timing,
  };
}

async function validateFixture({ corpus, fixture, mode, nodeBinary, observePresetTransforms = false, side }) {
  const result = await runBuildChild({ includeCssSources: true, includeSelectors: true, mode, nodeBinary, observePresetTransforms, root: fixture.root, side });
  const coverage = auditSelectorCoverage({ actual: result.output.css.classSelectors, expected: expectedSelectors(corpus, side) });
  coverage.assertComplete();
  if (mode === "normalized" && coverage.extra.length > 0) {
    throw new Error(`${side} normalized CSS emitted ${coverage.extra.length} unexpected utility selectors: ${coverage.extra.slice(0, 10).join(", ")}`);
  }
  const declarations = validateBuiltCssDeclarations({ cssSources: result.output.css.sources, pairs: corpus.pairs, side });
  return compactValidation(result, coverage, declarations);
}

function logProgress(message) {
  process.stderr.write(`[vite-bench] ${message}\n`);
}

export async function loadScenarioCorpus(scenario, representativeValidation = {}) {
  const shape = APP_BENCHMARK_SCENARIOS[scenario];
  if (!shape) throw new TypeError(`unknown scenario ${scenario}; choose ${Object.keys(APP_BENCHMARK_SCENARIOS).join(", ")}`);
  if (scenario === "native-literal" || scenario.startsWith("unique-") || scenario.startsWith("files-")) return createAppCorpus(shape);
  if (scenario === "representative-app") {
    const representative = await loadValidatedRepresentativePairSourceManifest(representativeValidation);
    return createRepresentativeAppCorpus({ fileCount: shape.fileCount, occurrenceCount: shape.occurrenceCount, pairs: representative.pairs, sourceSha256: representative.pairsSha256 });
  }
  const semantic = await loadSemanticCorpusManifest();
  return createAppCorpusFromPairs({
    fileCount: shape.fileCount,
    occurrenceCount: shape.occurrenceCount,
    pairs: semantic.pairs,
    sourceId: semantic.id,
    sourceSha256: semantic.pairsSha256,
  });
}

async function runMode({ corpus, measuredRuns, mode, nodeBinary, presetLoading, scenario, validateOnly, warmupRuns }) {
  const fixtureRoot = join(BENCH_DIRECTORY, "fixtures", ".generated", `${scenario}-${mode}-${presetLoading}`);
  const fixtures = await prepareAppFixtures({ corpus, fixtureRoot, mode, presetLoading });
  const fixtureSources = Object.fromEntries(SIDES.map((side) => [side, fixtures[side].sourceAudit]));
  const cacheEntriesBeforeValidation = await presetTransformDiskCacheEntryCount(fixtures.teacss.root);
  logProgress(`${scenario}/${mode}/${presetLoading}: validating emitted selectors`);
  const validation = {};
  let validationPrime;
  for (const side of SIDES) {
    const observePresetTransforms = presetLoading === "local-preset" && side === "teacss";
    const cacheEntriesBefore = observePresetTransforms ? await presetTransformDiskCacheEntryCount(fixtures.teacss.root) : undefined;
    const validationResult = await validateFixture({ corpus, fixture: fixtures[side], mode, nodeBinary, observePresetTransforms, side });
    if (observePresetTransforms) {
      const cacheEntriesAfter = await presetTransformDiskCacheEntryCount(fixtures.teacss.root);
      validationPrime = assertVitePresetTransformTelemetry({
        cacheEntriesAfter,
        cacheEntriesBefore,
        expectedCacheEntries: cacheEntriesAfter,
        label: `${scenario}/${mode}/${presetLoading} validation prime`,
        result: validationResult,
        state: "empty-cold",
      });
    }
    validation[side] = validationResult;
    logProgress(`${side}: ${validation[side].coverage.expectedCount}/${validation[side].coverage.expectedCount} expected selectors present (${validation[side].coverage.actualCount} total)`);
  }
  const basePresetTransformDiskCache = createPresetTransformDiskCacheMeasurementProtocol({
    cacheEntriesAfterPreparation: await presetTransformDiskCacheEntryCount(fixtures.teacss.root),
    cacheEntriesBeforePreparation: cacheEntriesBeforeValidation,
    measurementsRun: !validateOnly,
    preparation: "correctness-validation",
    presetLoading,
  });
  const presetTransformDiskCache = {
    ...basePresetTransformDiskCache,
    transformTelemetry: presetLoading === "local-preset" ? { applicable: true, measured: [], validationPrime, warmups: [] } : { applicable: false, reason: "bare-package preset does not transform a fixture-local preset" },
  };

  if (validateOnly) {
    return {
      presetTransformDiskCache,
      fixtureSources,
      result: { comparison: null, samples: { tailwind: [], teacss: [] }, summary: null, validation },
      teacssPreset: fixtures.manifest.teacssPreset,
    };
  }

  const samples = { tailwind: [], teacss: [] };
  for (const run of createRunSchedule({ measuredRuns, warmupRuns })) {
    for (const side of run.order) {
      logProgress(`${scenario}/${mode}/${presetLoading}: ${run.phase} ${run.index + 1} — ${side}`);
      const observePresetTransforms = presetLoading === "local-preset" && side === "teacss";
      const cacheEntriesBefore = observePresetTransforms ? await presetTransformDiskCacheEntryCount(fixtures.teacss.root) : undefined;
      const result = await runBuildChild({ index: run.index, mode, nodeBinary, observePresetTransforms, root: fixtures[side].root, side });
      if (observePresetTransforms) {
        const cacheEntriesAfter = await presetTransformDiskCacheEntryCount(fixtures.teacss.root);
        result.presetTransformTelemetry = assertVitePresetTransformTelemetry({
          cacheEntriesAfter,
          cacheEntriesBefore,
          expectedCacheEntries: basePresetTransformDiskCache.cacheEntriesAfterPreparation,
          label: `${scenario}/${mode}/${presetLoading} ${run.phase} ${run.index + 1}`,
          result,
          state: "warm-prime",
        });
        presetTransformDiskCache.transformTelemetry[run.phase === "warmup" ? "warmups" : "measured"].push(result.presetTransformTelemetry);
      }
      assertBuildOutputMatchesValidation(result, validation[side], `${side} ${run.phase} ${run.index + 1}`);
      if (run.phase === "measured") samples[side].push(result);
    }
  }

  const summary = {
    tailwind: summarizeBuildSamples(samples.tailwind),
    teacss: summarizeBuildSamples(samples.teacss),
  };
  return {
    fixtureSources,
    presetTransformDiskCache,
    result: { comparison: compareBuildSummaries(summary), samples, summary, validation },
    teacssPreset: fixtures.manifest.teacssPreset,
  };
}

export async function runViteBenchmark({ measuredRuns = 20, mode = "normalized", nodeBinary, presetLoading = DEFAULT_VITE_PRESET_LOADING, scenario = "native-literal", validateOnly = false, warmupRuns = 2 } = {}) {
  const repositoryStart = captureRepositoryState(REPOSITORY_ROOT);
  const modes = mode === "both" ? ["defaults", "normalized"] : [mode];
  if (modes.some((entry) => entry !== "defaults" && entry !== "normalized")) {
    throw new TypeError(`mode must be defaults, normalized, or both; received ${mode}`);
  }
  assertPresetLoading(presetLoading);
  const resolvedNodeBinary = nodeBinary ?? process.env.TEACSS_BENCH_NODE ?? commandOutput("which", ["node"], BENCH_DIRECTORY) ?? "node";
  const corpus = await loadScenarioCorpus(scenario);
  const results = {};
  const presetTransformDiskCache = {};
  const fixtureSources = {};
  const teacssPresets = {};
  for (const currentMode of modes) {
    const modeReport = await runMode({ corpus, measuredRuns, mode: currentMode, nodeBinary: resolvedNodeBinary, presetLoading, scenario, validateOnly, warmupRuns });
    results[currentMode] = modeReport.result;
    fixtureSources[currentMode] = modeReport.fixtureSources;
    presetTransformDiskCache[currentMode] = modeReport.presetTransformDiskCache;
    teacssPresets[currentMode] = modeReport.teacssPreset;
  }
  const repository = assertRepositoryUnchanged(repositoryStart, captureRepositoryState(REPOSITORY_ROOT), "Vite benchmark");
  const environment = await environmentMetadata(resolvedNodeBinary, repository);
  return {
    benchmark: "mirrored-react-vite",
    corpus: corpus.manifest,
    environment,
    fixtureSources,
    protocol: {
      measuredRuns: validateOnly ? 0 : measuredRuns,
      order: "alternating",
      presetTransformDiskCache,
      process: createViteFreshProcessProtocol(environment.runtime),
      warmupRuns: validateOnly ? 0 : warmupRuns,
    },
    results,
    scenario,
    schemaVersion: 1,
    teacssPresets,
    timestamp: new Date().toISOString(),
  };
}

function conciseReport(report) {
  return {
    benchmark: report.benchmark,
    environment: report.environment,
    fixtureSources: report.fixtureSources,
    protocol: report.protocol,
    results: Object.fromEntries(
      Object.entries(report.results).map(([mode, result]) => [
        mode,
        {
          comparison: result.comparison,
          summary: result.summary,
          validation: Object.fromEntries(SIDES.map((side) => [side, { coverage: result.validation[side].coverage, declarations: result.validation[side].declarations }])),
        },
      ]),
    ),
    scenario: report.scenario,
    teacssPresets: report.teacssPresets,
    timestamp: report.timestamp,
  };
}

async function main() {
  const { values } = parseArgs({
    options: {
      mode: { default: "normalized", type: "string" },
      output: { type: "string" },
      "preset-loading": { default: DEFAULT_VITE_PRESET_LOADING, type: "string" },
      quick: { default: false, type: "boolean" },
      scenario: { default: "native-literal", type: "string" },
      "validate-only": { default: false, type: "boolean" },
    },
    strict: true,
  });
  const report = await runViteBenchmark({
    measuredRuns: values.quick ? 3 : 20,
    mode: values.mode,
    presetLoading: values["preset-loading"],
    scenario: values.scenario,
    validateOnly: values["validate-only"],
    warmupRuns: values.quick ? 1 : 2,
  });
  if (values.output) {
    const output = resolve(values.output);
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, `${JSON.stringify(report, null, 2)}\n`);
    logProgress(`wrote ${output}`);
  }
  process.stdout.write(`${JSON.stringify(conciseReport(report), null, 2)}\n`);
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  });
}
