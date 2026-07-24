import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { assertPageContract, BROWSER_METRICS, BROWSER_VIEWPORT, createBrowserComparison, summarizeBrowserSamples } from "./browser-bench.mjs";
import { assertBuildArtifactsUnchanged, assertDependencyArtifactsUnchanged, assertDependencyLocksUnchanged, captureBuildArtifactAttestation, captureDependencyArtifactAttestation, captureDependencyLockAttestation, createDependencySetAttestation } from "./build-provenance.mjs";
import { compareHmrSummaries, summarizeHmrSamples } from "./hmr-bench.mjs";
import { assertHmrPresetLoadingParity, assertVitePresetLoadingParity, requireHmrValidation, requireViteValidation } from "./preset-loading-parity.mjs";
import { assertRepositoryUnchanged, captureRepositoryState } from "./repository-state.mjs";
import { currentRuntimeMetadata } from "./runtime-metadata.mjs";
import { compareBuildSummaries, summarizeBuildSamples } from "./vite-bench.mjs";

const BENCH_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = dirname(BENCH_DIRECTORY);
const BENCH_DEPENDENCY_ROOT = join(BENCH_DIRECTORY, "node_modules");
const BENCH_LOCKFILE = join(BENCH_DIRECTORY, "bun.lock");
const WORKSPACE_LOCKFILE = join(REPOSITORY_ROOT, "bun.lockb");
const MODES = ["defaults", "normalized"];
const SIDES = ["tailwind", "teacss"];
const PRIMARY_HMR_SCENARIOS = ["noop", "existing-token", "new-token", "delete-token", "config"];
const NATIVE_LITERAL_CORPUS = Object.freeze({
  distribution: { id: "uniform-round-robin", version: 1 },
  fileCount: 100,
  layoutSha256: "b75efb2321043a2f3a0f89f1ffdd19fbd74606dc71cc0c4779a0647c0b9653c2",
  occurrenceCount: 50_000,
  pairsSha256: "75ed636d67c3db56d47a4e2aa93470a825d3905f3107aef88ee201d8a1335d3c",
  schemaVersion: 2,
  sha256: "1f387c385dcdf09bcdd86bdb9f312605410b957c71e23c630603d2c48f5ab0ee",
  uniqueCount: 1_000,
});
const SEMANTIC_DIRECT_CORPUS = Object.freeze({
  distribution: { id: "uniform-round-robin", version: 1 },
  fileCount: 100,
  layoutSha256: "b75efb2321043a2f3a0f89f1ffdd19fbd74606dc71cc0c4779a0647c0b9653c2",
  occurrenceCount: 50_000,
  pairsSha256: "6a0f1e60fd2c40ba510dd79e8828524de2821d97580edcbe3a5a9e08e9c76f7c",
  schemaVersion: 2,
  sha256: "12c9be2268d78133f5cd40ad3273a41f06434827be0eee3de075d167ad9254c3",
  sourceId: "semantic-direct-v1",
  sourceSha256: "6a0f1e60fd2c40ba510dd79e8828524de2821d97580edcbe3a5a9e08e9c76f7c",
  uniqueCount: 1_000,
});
const NATIVE_LITERAL_CLASS_TARGET_COUNT = 5_000;

function createFixtureSourceAudits(corpus, { tailwind, teacss }) {
  const audit = (sha256) =>
    Object.freeze({
      classTargetCount: NATIVE_LITERAL_CLASS_TARGET_COUNT,
      fileCount: corpus.fileCount,
      occurrenceCount: corpus.occurrenceCount,
      sha256,
      uniqueCount: corpus.uniqueCount,
    });
  return Object.freeze({ tailwind: audit(tailwind), teacss: audit(teacss) });
}

const NATIVE_LITERAL_FIXTURE_SOURCE_AUDITS = createFixtureSourceAudits(NATIVE_LITERAL_CORPUS, {
  tailwind: "5ecc53621a3becd69233b16073aa757dc12329c8ba156a0959e3d60c8d768844",
  teacss: "0f6eccbad24959e2c86965c2705dd6ab8a846ace557348901c721ee57650ec06",
});
const SEMANTIC_DIRECT_FIXTURE_SOURCE_AUDITS = createFixtureSourceAudits(SEMANTIC_DIRECT_CORPUS, {
  tailwind: "d6b2cd21468d924f6c945bba4f32cc1cf38a6481172b03eb79681d6f55787f19",
  teacss: "78dcf83f1c3d3073060632b4b64bac6166c5c6aaf6939eb00999afc3aaa08628",
});

function reportStep({ args, artifactsDirectory, command, env, filename, id, quick, reportId }) {
  const reportPath = join(artifactsDirectory, filename);
  return {
    args: [...args, ...(quick ? ["--quick"] : []), "--output", reportPath],
    command,
    ...(env ? { env } : {}),
    id,
    reportId,
    reportPath,
    stdout: "ignore",
    type: "measurement",
  };
}

export function createSuitePlan({ artifactsDirectory, bunBinary = "bun", nodeBinary = process.execPath, quick = false }) {
  if (!artifactsDirectory) throw new TypeError("artifactsDirectory is required");
  return [
    {
      args: ["install", "--frozen-lockfile"],
      command: bunBinary,
      cwd: REPOSITORY_ROOT,
      id: "install-workspace-dependencies",
      stdout: "ignore",
      type: "dependency-install",
    },
    {
      args: ["install", "--frozen-lockfile"],
      command: bunBinary,
      cwd: BENCH_DIRECTORY,
      id: "install-benchmark-dependencies",
      stdout: "ignore",
      type: "dependency-install",
    },
    {
      args: [join(REPOSITORY_ROOT, "scripts", "build.mjs")],
      command: nodeBinary,
      cwd: REPOSITORY_ROOT,
      id: "build-local-teacss",
      stdout: "ignore",
      type: "preparation",
    },
    {
      args: ["run", "bench:validate"],
      command: bunBinary,
      id: "correctness-validation",
      stdout: "capture",
      type: "validation",
    },
    {
      args: ["run", "bench.mjs"],
      command: bunBinary,
      id: "direct-legacy",
      stdout: "capture",
      type: "diagnostic",
    },
    reportStep({
      args: [join(BENCH_DIRECTORY, "vite-bench.mjs"), "--mode", "both", "--scenario", "native-literal", "--preset-loading", "bare-package-preset"],
      artifactsDirectory,
      command: nodeBinary,
      filename: "vite-native-literal.json",
      id: "vite-native-literal",
      quick,
      reportId: "viteNativeLiteral",
    }),
    reportStep({
      args: [join(BENCH_DIRECTORY, "vite-bench.mjs"), "--mode", "both", "--scenario", "semantic-direct", "--preset-loading", "bare-package-preset"],
      artifactsDirectory,
      command: nodeBinary,
      filename: "vite-semantic-direct.json",
      id: "vite-semantic-direct",
      quick,
      reportId: "viteSemanticDirect",
    }),
    reportStep({
      args: [join(BENCH_DIRECTORY, "vite-bench.mjs"), "--mode", "both", "--scenario", "native-literal", "--preset-loading", "local-preset"],
      artifactsDirectory,
      command: nodeBinary,
      env: { TEACSS_PRESET_TRANSFORM_CACHE: "true" },
      filename: "vite-native-literal-local-preset.json",
      id: "vite-native-literal-local-preset",
      quick,
      reportId: "viteLocalPresetNativeLiteral",
    }),
    reportStep({
      args: [join(BENCH_DIRECTORY, "hmr-bench.mjs"), "--mode", "defaults", "--scenario", "all", "--preset-loading", "bare-package-preset"],
      artifactsDirectory,
      command: nodeBinary,
      filename: "hmr-defaults.json",
      id: "hmr-defaults",
      quick,
      reportId: "hmrDefaults",
    }),
    reportStep({
      args: [join(BENCH_DIRECTORY, "hmr-bench.mjs"), "--mode", "normalized", "--scenario", "all", "--preset-loading", "bare-package-preset"],
      artifactsDirectory,
      command: nodeBinary,
      filename: "hmr-normalized.json",
      id: "hmr-normalized",
      quick,
      reportId: "hmrNormalized",
    }),
    reportStep({
      args: [join(BENCH_DIRECTORY, "hmr-bench.mjs"), "--mode", "defaults", "--scenario", "config", "--preset-loading", "local-preset"],
      artifactsDirectory,
      command: nodeBinary,
      env: { TEACSS_PRESET_TRANSFORM_CACHE: "true" },
      filename: "hmr-defaults-local-preset.json",
      id: "hmr-defaults-local-preset",
      quick,
      reportId: "hmrLocalPresetDefaults",
    }),
    reportStep({
      args: [join(BENCH_DIRECTORY, "hmr-bench.mjs"), "--mode", "normalized", "--scenario", "config", "--preset-loading", "local-preset"],
      artifactsDirectory,
      command: nodeBinary,
      env: { TEACSS_PRESET_TRANSFORM_CACHE: "true" },
      filename: "hmr-normalized-local-preset.json",
      id: "hmr-normalized-local-preset",
      quick,
      reportId: "hmrLocalPresetNormalized",
    }),
    reportStep({
      args: [join(BENCH_DIRECTORY, "browser-bench.mjs"), "--mode", "both", "--scenario", "native-literal", "--preset-loading", "bare-package-preset"],
      artifactsDirectory,
      command: nodeBinary,
      filename: "browser.json",
      id: "browser",
      quick,
      reportId: "browser",
    }),
  ];
}

function commandMetadata(step, durationMs) {
  return { args: step.args, command: step.command, ...(step.cwd ? { cwd: step.cwd } : {}), durationMs, id: step.id };
}

async function readJsonReport(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

export function assertSuitePresetLoadingParity(reports) {
  return {
    hmr: {
      defaults: assertHmrPresetLoadingParity({ bare: reports.hmrDefaults, label: "HMR/defaults", local: reports.hmrLocalPresetDefaults }),
      normalized: assertHmrPresetLoadingParity({ bare: reports.hmrNormalized, label: "HMR/normalized", local: reports.hmrLocalPresetNormalized }),
    },
    vite: {
      nativeLiteral: assertVitePresetLoadingParity({ bare: reports.viteNativeLiteral, label: "Vite/native-literal", local: reports.viteLocalPresetNativeLiteral }),
    },
  };
}

function assertPresetTransformCacheState(value, { access, label, preparation, processState, runtimeImpact, state }) {
  if (value?.scope !== "local-preset-transform-disk-cache" || value.state !== state || value.controlled !== true) {
    throw new Error(`${label} has invalid preset-transform disk-cache state`);
  }
  if (state === "not-applicable") {
    if (value.applicable !== false || value.measurement !== "not-applicable") throw new Error(`${label} must report the preset-transform disk cache as not-applicable`);
  } else {
    if (value.applicable !== true || value.fixtureCache !== "isolated" || value.measurement !== "warm-prime" || value.preparation !== preparation) {
      throw new Error(`${label} must report an isolated ${preparation} warm-prime`);
    }
    if (value.cacheEntriesBeforePreparation !== 0) throw new Error(`${label} fixture-local preset-transform disk cache must start empty`);
    if (!Number.isSafeInteger(value.cacheEntriesAfterPreparation) || value.cacheEntriesAfterPreparation < 1) throw new Error(`${label} did not prime its fixture-local preset-transform disk cache`);
    if (value.environment !== "TEACSS_PRESET_TRANSFORM_CACHE=true") throw new Error(`${label} did not lock the enabled preset-transform disk-cache environment`);
    if (preparation === "first-scenario-warmup" && Object.hasOwn(value, "dedicatedPrime")) throw new Error(`${label} standard/quick report must not contain a zero-warmup dedicated prime`);
  }
  if (access !== undefined && value.access !== access) throw new Error(`${label} has invalid preset-transform cache access provenance`);
  if (processState !== undefined && value.process !== processState) throw new Error(`${label} has invalid preset-transform cache process provenance`);
  if (runtimeImpact !== undefined && value.runtimeImpact !== runtimeImpact) throw new Error(`${label} has invalid preset-transform cache runtime provenance`);
  return state;
}

function assertPresetTransformCacheMap(report, { label, preparation, runtimeImpact, state }) {
  const protocol = report?.protocol?.presetTransformDiskCache;
  return Object.fromEntries(["defaults", "normalized"].map((mode) => [mode, assertPresetTransformCacheState(protocol?.[mode], { label: `${label}/${mode}`, preparation, runtimeImpact, state })]));
}

function expectedSharedHmrProcess(report, label) {
  const runtimeName = report?.environment?.runtime?.name;
  if (runtimeName !== "node" && runtimeName !== "bun") throw new Error(`${label} is missing a valid HMR child runtime`);
  return `shared-${runtimeName}-process-across-fresh-servers`;
}

export function assertSuitePresetTransformDiskCache(reports) {
  return {
    browser: assertPresetTransformCacheMap(reports.browser, { label: "browser", runtimeImpact: "untimed-production-build-only", state: "not-applicable" }),
    hmr: {
      defaults: {
        bare: assertPresetTransformCacheState(reports.hmrDefaults?.protocol?.presetTransformDiskCache, { access: "not-applicable", label: "HMR/defaults/bare", processState: expectedSharedHmrProcess(reports.hmrDefaults, "HMR/defaults/bare"), state: "not-applicable" }),
        local: assertPresetTransformCacheState(reports.hmrLocalPresetDefaults?.protocol?.presetTransformDiskCache, {
          access: "disk-or-process-local-transform-cache",
          label: "HMR/defaults/local",
          preparation: "first-scenario-warmup",
          processState: expectedSharedHmrProcess(reports.hmrLocalPresetDefaults, "HMR/defaults/local"),
          state: "warm-prime",
        }),
      },
      normalized: {
        bare: assertPresetTransformCacheState(reports.hmrNormalized?.protocol?.presetTransformDiskCache, { access: "not-applicable", label: "HMR/normalized/bare", processState: expectedSharedHmrProcess(reports.hmrNormalized, "HMR/normalized/bare"), state: "not-applicable" }),
        local: assertPresetTransformCacheState(reports.hmrLocalPresetNormalized?.protocol?.presetTransformDiskCache, {
          access: "disk-or-process-local-transform-cache",
          label: "HMR/normalized/local",
          preparation: "first-scenario-warmup",
          processState: expectedSharedHmrProcess(reports.hmrLocalPresetNormalized, "HMR/normalized/local"),
          state: "warm-prime",
        }),
      },
    },
    vite: {
      nativeLiteral: {
        bare: assertPresetTransformCacheMap(reports.viteNativeLiteral, { label: "Vite/native-literal/bare", state: "not-applicable" }),
        local: assertPresetTransformCacheMap(reports.viteLocalPresetNativeLiteral, { label: "Vite/native-literal/local", preparation: "correctness-validation", state: "warm-prime" }),
      },
      semanticDirect: assertPresetTransformCacheMap(reports.viteSemanticDirect, { label: "Vite/semantic-direct/bare", state: "not-applicable" }),
    },
  };
}

function assertBarePresetMap(report, label) {
  for (const mode of ["defaults", "normalized"]) {
    const preset = report?.teacssPresets?.[mode];
    if (preset?.loading !== "bare-package-preset") {
      throw new Error(`${label}/${mode} must use bare-package-preset; received ${preset?.loading ?? "missing"}`);
    }
    if (!/^[a-f0-9]{64}$/.test(preset.sourceSha256 ?? "")) {
      throw new Error(`${label}/${mode} is missing a preset source hash`);
    }
  }
  return report.teacssPresets;
}

function assertScenario(report, expected, label) {
  if (report?.scenario !== expected) {
    throw new Error(`${label} must use scenario ${expected}; received ${report?.scenario ?? "missing"}`);
  }
}

function assertExactKeys(value, expected, label) {
  const actual = Object.keys(value ?? {}).toSorted();
  const locked = expected.toSorted();
  if (!isDeepStrictEqual(actual, locked)) {
    throw new Error(`${label} must contain exactly ${locked.join(", ")}; received ${actual.length > 0 ? actual.join(", ") : "none"}`);
  }
}

function assertCitableCorpus(corpus, expected, label) {
  if (!isDeepStrictEqual(corpus, expected)) {
    throw new Error(`${label} does not match the frozen citable corpus manifest`);
  }
  return corpus;
}

function assertFixtureSourceAudits(actual, expected, label) {
  const expectedByMode = Object.fromEntries(MODES.map((mode) => [mode, expected]));
  if (!isDeepStrictEqual(actual, expectedByMode)) {
    throw new Error(`${label} fixture source audits do not match the frozen generated fixture corpus`);
  }
}

function assertRawSampleIdentity(sample, { index, indexKey = "index", label, mode, side, scenario }) {
  const actualIndex = sample?.[indexKey];
  if (actualIndex !== index || sample?.side !== side || sample?.mode !== mode || (scenario !== undefined && sample?.scenario !== scenario)) {
    throw new Error(`${label} raw sample identity must be index ${index}, side ${side}, mode ${mode}${scenario === undefined ? "" : `, scenario ${scenario}`}`);
  }
}

function expectedSuiteRunCounts(quick) {
  if (quick === false) return { label: "standard", measuredRuns: 20, warmupRuns: 2 };
  if (quick === true) return { label: "quick", measuredRuns: 3, warmupRuns: 1 };
  throw new Error("benchmark suite protocol.quick must be a boolean");
}

function assertChildProtocol(report, benchmark, counts, label) {
  if (report?.benchmark !== benchmark || report.schemaVersion !== 1) {
    throw new Error(`${label} has invalid benchmark identity or schema`);
  }
  if (report.protocol?.measuredRuns !== counts.measuredRuns || report.protocol?.warmupRuns !== counts.warmupRuns) {
    throw new Error(`${label} ${counts.label} benchmark suite must use ${counts.measuredRuns} measured runs and ${counts.warmupRuns} warmup runs`);
  }
  if (report.protocol.order !== "alternating") throw new Error(`${label} must use alternating engine order`);
}

function assertPresetLoading(report, mode, expected, label) {
  const loading = report?.teacssPresets?.[mode]?.loading;
  if (loading !== expected) throw new Error(`${label}/${mode} must use ${expected}; received ${loading ?? "missing"}`);
}

function assertRawSamples(result, measuredRuns, summarize, label) {
  assertExactKeys(result?.samples, SIDES, `${label} sample sides`);
  assertExactKeys(result?.summary, SIDES, `${label} summary sides`);
  const summary = {};
  for (const side of SIDES) {
    const samples = result?.samples?.[side];
    if (!Array.isArray(samples) || samples.length !== measuredRuns) {
      throw new Error(`${label}/${side} sample count must equal measuredRuns (${measuredRuns}); received ${Array.isArray(samples) ? samples.length : "missing"}`);
    }
    let recomputed;
    try {
      recomputed = summarize(samples);
    } catch (error) {
      throw new Error(`${label}/${side} raw samples cannot be summarized: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
    }
    if (!isDeepStrictEqual(result?.summary?.[side], recomputed)) {
      throw new Error(`${label}/${side} summary does not match raw samples`);
    }
    summary[side] = recomputed;
  }
  return summary;
}

function assertViteTransformEvidence(evidence, { expectedCacheEntries, label, state }) {
  if (evidence?.mechanism !== "error-prepare-stack-trace-write-observer" || evidence.scope !== "timed-vite-build" || evidence.setupAndTeardown !== "outside-build-timing") {
    throw new Error(`${label} has invalid preset-transform telemetry identity`);
  }
  if (!Number.isSafeInteger(evidence.transformHookWrites) || evidence.transformHookWrites < 0) throw new Error(`${label} has invalid preset-transform write count`);
  if (state === "empty-cold") {
    if (evidence.state !== state || evidence.cacheAccess !== "transform-miss-populated-disk-cache" || evidence.cacheEntriesBefore !== 0 || evidence.cacheEntriesAfter !== expectedCacheEntries || evidence.transformHookWrites === 0) {
      throw new Error(`${label} must prove an empty-cold transform miss that populated the fixture-local cache`);
    }
    return;
  }
  if (evidence.state !== "warm-prime" || evidence.cacheAccess !== "disk-cache-transform-hit" || evidence.cacheEntriesBefore !== expectedCacheEntries || evidence.cacheEntriesAfter !== expectedCacheEntries || evidence.transformHookWrites !== 0) {
    throw new Error(`${label} must prove a cardinality-stable warm-prime transform hit`);
  }
}

function assertViteTransformTelemetry(report, mode, loading, counts, label) {
  const cache = report.protocol.presetTransformDiskCache?.[mode];
  const telemetry = cache?.transformTelemetry;
  const result = report.results[mode];
  const samples = result.samples.teacss;
  if (loading === "bare-package-preset") {
    if (telemetry?.applicable !== false || telemetry.reason !== "bare-package preset does not transform a fixture-local preset") {
      throw new Error(`${label}/${mode} must report preset-transform telemetry as not applicable`);
    }
    if (samples.some((sample) => Object.hasOwn(sample, "presetTransformTelemetry"))) {
      throw new Error(`${label}/${mode} bare-package samples must not report local preset-transform telemetry`);
    }
    if (Object.hasOwn(result.validation?.teacss ?? {}, "presetTransformTelemetry")) {
      throw new Error(`${label}/${mode} bare-package validation must not report local preset-transform telemetry`);
    }
    return;
  }
  if (telemetry?.applicable !== true || !Array.isArray(telemetry.warmups) || telemetry.warmups.length !== counts.warmupRuns || !Array.isArray(telemetry.measured) || telemetry.measured.length !== counts.measuredRuns) {
    throw new Error(`${label}/${mode} preset-transform telemetry counts must match warmupRuns and measuredRuns`);
  }
  const expectedCacheEntries = cache.cacheEntriesAfterPreparation;
  if (!Number.isSafeInteger(expectedCacheEntries) || expectedCacheEntries < 1) throw new Error(`${label}/${mode} has invalid prepared cache cardinality`);
  assertViteTransformEvidence(telemetry.validationPrime, { expectedCacheEntries, label: `${label}/${mode} validation prime`, state: "empty-cold" });
  const rawValidationPrime = {
    mechanism: telemetry.validationPrime.mechanism,
    scope: telemetry.validationPrime.scope,
    setupAndTeardown: telemetry.validationPrime.setupAndTeardown,
    transformHookWrites: telemetry.validationPrime.transformHookWrites,
  };
  if (!isDeepStrictEqual(result.validation?.teacss?.presetTransformTelemetry, rawValidationPrime)) {
    throw new Error(`${label}/${mode} validation telemetry does not match the cache prime evidence`);
  }
  for (const [index, evidence] of telemetry.warmups.entries()) {
    assertViteTransformEvidence(evidence, { expectedCacheEntries, label: `${label}/${mode} warmup ${index + 1}`, state: "warm-prime" });
  }
  for (const [index, evidence] of telemetry.measured.entries()) {
    assertViteTransformEvidence(evidence, { expectedCacheEntries, label: `${label}/${mode} measured ${index + 1}`, state: "warm-prime" });
  }
  if (
    !isDeepStrictEqual(
      samples.map((sample) => sample.presetTransformTelemetry),
      telemetry.measured,
    )
  ) {
    throw new Error(`${label}/${mode} raw TeaCSS sample telemetry does not match measured cache evidence`);
  }
}

function assertViteChild(report, { corpus, counts, fixtureSourceAudits, label, loading, scenario }) {
  assertChildProtocol(report, "mirrored-react-vite", counts, label);
  assertScenario(report, scenario, label);
  assertCitableCorpus(report.corpus, corpus, `${scenario} corpus`);
  assertFixtureSourceAudits(report.fixtureSources, fixtureSourceAudits, label);
  const runtimeName = report.environment?.runtime?.name;
  if ((runtimeName !== "node" && runtimeName !== "bun") || report.protocol.process !== `fresh-${runtimeName}-process-per-sample`) {
    throw new Error(`${label} is missing the runtime-bound fresh process protocol`);
  }
  assertExactKeys(report?.results, MODES, `${label} modes`);
  assertExactKeys(report?.teacssPresets, MODES, `${label} preset modes`);
  for (const mode of MODES) {
    assertPresetLoading(report, mode, loading, label);
    const result = report.results[mode];
    const summary = assertRawSamples(result, counts.measuredRuns, summarizeBuildSamples, `${label}/${mode}`);
    assertExactKeys(result.validation, SIDES, `${label}/${mode} validation sides`);
    for (const side of SIDES) {
      const validation = requireViteValidation(result.validation[side], corpus, `${label}/${mode}/${side}`, "correctness");
      for (const [index, sample] of result.samples[side].entries()) {
        assertRawSampleIdentity(sample, { index, label: `${label}/${mode}/${side}`, mode, side });
        if (!isDeepStrictEqual(sample.output, validation.output)) {
          throw new Error(`${label}/${mode}/${side} sample ${index + 1} output does not match correctness validation`);
        }
      }
    }
    if (!isDeepStrictEqual(report.results[mode].comparison, compareBuildSummaries(summary))) {
      throw new Error(`${label}/${mode} comparison does not match raw samples`);
    }
    assertViteTransformTelemetry(report, mode, loading, counts, label);
  }
}

function summarizeHmrScenario(samples, scenario) {
  const summary = summarizeHmrSamples(samples);
  if (scenario === "delete-token") summary.cssCompacted = samples.map((sample) => sample.cssCompacted);
  return summary;
}

function assertHmrChild(report, { counts, label, loading, mode, scenarios }) {
  assertChildProtocol(report, "mirrored-vite-hmr", counts, label);
  assertCitableCorpus(report.corpus, NATIVE_LITERAL_CORPUS, "native-literal corpus");
  if (report.mode !== mode) throw new Error(`${label} must use mode ${mode}; received ${report.mode ?? "missing"}`);
  if (report.teacssPreset?.loading !== loading) throw new Error(`${label} must use ${loading}; received ${report.teacssPreset?.loading ?? "missing"}`);
  if (report.protocol.server !== "fresh-and-warmed-per-sample") throw new Error(`${label} is missing the fresh server protocol`);
  const actualScenarios = Object.keys(report.results ?? {}).toSorted();
  const expectedScenarios = scenarios.toSorted();
  if (!isDeepStrictEqual(actualScenarios, expectedScenarios)) {
    throw new Error(`${label} must contain exactly HMR scenarios ${expectedScenarios.join(", ")}; received ${actualScenarios.length > 0 ? actualScenarios.join(", ") : "none"}`);
  }
  for (const scenario of scenarios) {
    const result = report.results[scenario];
    const summary = assertRawSamples(result, counts.measuredRuns, (samples) => summarizeHmrScenario(samples, scenario), `${label}/${scenario}`);
    for (const side of SIDES) {
      const expectedCssCompaction = scenario === "delete-token" ? side === "teacss" : null;
      const expectedGeneratedRule = scenario === "config" ? true : null;
      for (const [index, sample] of result.samples[side].entries()) {
        assertRawSampleIdentity(sample, { index, indexKey: "runIndex", label: `${label}/${scenario}/${side}`, mode, scenario, side });
        const initialValidation = requireHmrValidation(sample.initialValidation, NATIVE_LITERAL_CORPUS, `${label}/${scenario}/${side} sample ${index + 1} initial validation`);
        const finalValidation = requireHmrValidation(sample.finalValidation, NATIVE_LITERAL_CORPUS, `${label}/${scenario}/${side} sample ${index + 1} final validation`);
        if (initialValidation.classTargetCount !== NATIVE_LITERAL_CLASS_TARGET_COUNT || finalValidation.classTargetCount !== NATIVE_LITERAL_CLASS_TARGET_COUNT) {
          throw new Error(`${label}/${scenario}/${side} sample ${index + 1} validation classTargetCount does not match native-literal corpus`);
        }
        if (sample.generatedRulePresent !== expectedGeneratedRule) {
          throw new Error(`${label}/${scenario}/${side} sample ${index + 1} generated-rule policy mismatch`);
        }
        if (sample.cssCompacted !== expectedCssCompaction || sample.cssCompactionExpected !== expectedCssCompaction) {
          throw new Error(`${label}/${scenario}/${side} sample ${index + 1} CSS compaction policy mismatch`);
        }
      }
    }
    if (!isDeepStrictEqual(report.results[scenario].comparison, compareHmrSummaries(summary, scenario))) {
      throw new Error(`${label}/${scenario} comparison does not match raw samples`);
    }
  }
}

function recomputeBrowserGeometry(result, label) {
  const geometryFingerprints = {};
  const unclassedGeometryFingerprints = {};
  for (const side of SIDES) {
    const geometry = new Set(result.samples[side].map((sample) => sample.identity?.geometryFingerprint));
    const unclassedGeometry = new Set(result.samples[side].map((sample) => sample.identity?.unclassedGeometryFingerprint));
    if (geometry.size !== 1 || typeof geometry.values().next().value !== "string" || unclassedGeometry.size !== 1 || typeof unclassedGeometry.values().next().value !== "string") {
      throw new Error(`${label}/${side} raw samples have unstable or missing geometry fingerprints`);
    }
    geometryFingerprints[side] = geometry.values().next().value;
    unclassedGeometryFingerprints[side] = unclassedGeometry.values().next().value;
  }
  const geometryEquivalent = geometryFingerprints.teacss === geometryFingerprints.tailwind;
  const unclassedGeometryEquivalent = unclassedGeometryFingerprints.teacss === unclassedGeometryFingerprints.tailwind;
  if (!isDeepStrictEqual(result.geometryFingerprints, geometryFingerprints) || result.geometryEquivalent !== geometryEquivalent || !isDeepStrictEqual(result.unclassedGeometryFingerprints, unclassedGeometryFingerprints) || result.unclassedGeometryEquivalent !== unclassedGeometryEquivalent) {
    throw new Error(`${label} reported geometry evidence does not match raw samples`);
  }
  return { geometryFingerprints, unclassedGeometryFingerprints };
}

function assertBrowserEvidence(report, result, mode, label) {
  assertExactKeys(result.validation, SIDES, `${label} validation sides`);
  assertExactKeys(result.layoutChecksums, SIDES, `${label} layout checksum sides`);
  const expectedCorpusShape = {
    classTargetCount: NATIVE_LITERAL_CLASS_TARGET_COUNT,
    fileCount: NATIVE_LITERAL_CORPUS.fileCount,
    occurrenceCount: NATIVE_LITERAL_CORPUS.occurrenceCount,
    uniqueCount: NATIVE_LITERAL_CORPUS.uniqueCount,
  };
  if (!isDeepStrictEqual(result.corpusShape, expectedCorpusShape) || result.expectedClassTargetCount !== NATIVE_LITERAL_CLASS_TARGET_COUNT) {
    throw new Error(`${label} corpus shape does not match native-literal corpus`);
  }
  if (!Number.isSafeInteger(result.expectedNodeCount) || result.expectedNodeCount < 1) throw new Error(`${label} has invalid expected DOM node count`);

  for (const side of SIDES) {
    const validation = requireViteValidation(result.validation[side], NATIVE_LITERAL_CORPUS, `${label}/${side}`, "browser");
    const layoutChecksums = new Set();
    for (const [index, sample] of result.samples[side].entries()) {
      assertRawSampleIdentity(sample, { index, label: `${label}/${side}`, mode, side });
      if (!isDeepStrictEqual(sample.failures, [])) throw new Error(`${label}/${side} sample ${index + 1} contains browser runtime failures`);
      assertExactKeys(sample.metrics, BROWSER_METRICS, `${label}/${side} sample ${index + 1} browser metrics`);
      if (BROWSER_METRICS.some((name) => !Number.isFinite(sample.metrics[name]) || sample.metrics[name] < 0)) {
        throw new Error(`${label}/${side} sample ${index + 1} has missing or invalid browser metrics`);
      }
      try {
        assertPageContract({ expectedNodeCount: result.expectedNodeCount, expectedSignature: report.corpus.sha256, identity: sample.identity, viewport: report.protocol.viewport });
      } catch (error) {
        throw new Error(`${label}/${side} sample ${index + 1} page contract failed: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
      }
      if (sample.identity.moduleCount !== NATIVE_LITERAL_CORPUS.fileCount || sample.identity.occurrenceCount !== NATIVE_LITERAL_CORPUS.occurrenceCount || sample.identity.classTargetCount !== result.expectedClassTargetCount || sample.identity.liveDeclarations !== validation.declarations.declarations) {
        throw new Error(`${label}/${side} sample ${index + 1} identity does not match corpus and correctness validation`);
      }
      layoutChecksums.add(sample.identity.layoutChecksum);
    }
    if (layoutChecksums.size !== 1 || layoutChecksums.values().next().value !== result.layoutChecksums[side]) {
      throw new Error(`${label}/${side} layout checksum evidence does not match raw samples`);
    }
  }
}

function assertBrowserChild(report, counts) {
  const label = "browser report";
  assertChildProtocol(report, "mirrored-react-vite-browser-runtime", counts, label);
  assertScenario(report, "native-literal", label);
  assertCitableCorpus(report.corpus, NATIVE_LITERAL_CORPUS, "native-literal corpus");
  if (report.protocol.context !== "fresh context per sample" || report.protocol.runtime !== "production build + Vite preview" || !isDeepStrictEqual(report.protocol.viewport, BROWSER_VIEWPORT)) {
    throw new Error("browser report is missing the locked browser timing protocol");
  }
  assertExactKeys(report?.results, MODES, "browser modes");
  assertExactKeys(report?.teacssPresets, MODES, "browser preset modes");
  for (const mode of MODES) {
    assertPresetLoading(report, mode, "bare-package-preset", "browser");
    const result = report.results[mode];
    const summary = assertRawSamples(result, counts.measuredRuns, summarizeBrowserSamples, `browser/${mode}`);
    assertBrowserEvidence(report, result, mode, `browser/${mode}`);
    const geometry = recomputeBrowserGeometry(result, `browser/${mode}`);
    const comparison = createBrowserComparison({ ...geometry, summary });
    if (!isDeepStrictEqual(result.comparison, comparison)) throw new Error(`browser/${mode} comparison does not match raw samples`);
  }
}

function isNodeRuntime(runtime) {
  return runtime?.name === "node" && typeof runtime.executable === "string" && runtime.executable.length > 0 && typeof runtime.version === "string" && runtime.version.length > 0;
}

function isNodeChildEnvironment(environment) {
  return isNodeRuntime(environment?.runtime) && environment.node === environment.runtime.version && environment.nodeBinary === environment.runtime.executable && !Object.hasOwn(environment, "bun") && !Object.hasOwn(environment, "bunBinary");
}

function assertSuiteMeasurementContract(report) {
  if (report?.benchmark !== "teacss-tailwind-benchmark-suite" || report.schemaVersion !== 1) {
    throw new Error("benchmark suite has invalid aggregate benchmark identity or schema");
  }
  if (report.protocol?.correctnessFirst !== true || report.validation?.status !== "passed" || typeof report.validation.stdout !== "string") {
    throw new Error("benchmark suite is missing passed correctness validation");
  }
  const counts = expectedSuiteRunCounts(report.protocol.quick);
  const reports = {
    browser: report.measurements?.browser,
    hmrDefaults: report.measurements?.hmr?.defaults,
    hmrLocalPresetDefaults: report.measurements?.hmr?.localPreset?.defaults,
    hmrLocalPresetNormalized: report.measurements?.hmr?.localPreset?.normalized,
    hmrNormalized: report.measurements?.hmr?.normalized,
    viteLocalPresetNativeLiteral: report.measurements?.vite?.localPreset?.nativeLiteral,
    viteNativeLiteral: report.measurements?.vite?.nativeLiteral,
    viteSemanticDirect: report.measurements?.vite?.semanticDirect,
  };
  assertViteChild(reports.viteNativeLiteral, { corpus: NATIVE_LITERAL_CORPUS, counts, fixtureSourceAudits: NATIVE_LITERAL_FIXTURE_SOURCE_AUDITS, label: "Vite native report", loading: "bare-package-preset", scenario: "native-literal" });
  assertViteChild(reports.viteSemanticDirect, { corpus: SEMANTIC_DIRECT_CORPUS, counts, fixtureSourceAudits: SEMANTIC_DIRECT_FIXTURE_SOURCE_AUDITS, label: "Vite semantic report", loading: "bare-package-preset", scenario: "semantic-direct" });
  assertViteChild(reports.viteLocalPresetNativeLiteral, { corpus: NATIVE_LITERAL_CORPUS, counts, fixtureSourceAudits: NATIVE_LITERAL_FIXTURE_SOURCE_AUDITS, label: "Vite local report", loading: "local-preset", scenario: "native-literal" });
  assertHmrChild(reports.hmrDefaults, { counts, label: "HMR/defaults/bare", loading: "bare-package-preset", mode: "defaults", scenarios: PRIMARY_HMR_SCENARIOS });
  assertHmrChild(reports.hmrNormalized, { counts, label: "HMR/normalized/bare", loading: "bare-package-preset", mode: "normalized", scenarios: PRIMARY_HMR_SCENARIOS });
  assertHmrChild(reports.hmrLocalPresetDefaults, { counts, label: "HMR/defaults/local", loading: "local-preset", mode: "defaults", scenarios: ["config"] });
  assertHmrChild(reports.hmrLocalPresetNormalized, { counts, label: "HMR/normalized/local", loading: "local-preset", mode: "normalized", scenarios: ["config"] });
  assertBrowserChild(reports.browser, counts);
  return { counts, nodeOnly: isNodeRuntime(report.protocol.runtime) && Object.values(reports).every((child) => isNodeChildEnvironment(child?.environment)), reports };
}

export async function executeSuitePlan(plan, { onStepCompleted = async () => {}, readReport = readJsonReport, runCommand = runChildCommand, timestamp = new Date().toISOString() } = {}) {
  const executions = [];
  const reports = {};
  let directStdout;
  let validationStdout;

  for (const step of plan) {
    logProgress(`starting ${step.id}`);
    const result = await runCommand(step);
    executions.push(commandMetadata(step, result.durationMs));
    if (step.type === "validation") validationStdout = result.stdout;
    if (step.type === "diagnostic") directStdout = result.stdout;
    if (step.reportId) reports[step.reportId] = await readReport(step.reportPath, step.reportId);
    await onStepCompleted(step, result);
    logProgress(`completed ${step.id}`);
  }

  const presetLoadingParity = assertSuitePresetLoadingParity(reports);
  const presetTransformDiskCache = assertSuitePresetTransformDiskCache(reports);

  return {
    benchmark: "teacss-tailwind-benchmark-suite",
    diagnostics: {
      directLegacy: {
        format: "text",
        scope: "legacy direct generation diagnostic",
        stdout: directStdout,
      },
    },
    executions,
    measurements: {
      browser: reports.browser,
      hmr: {
        defaults: reports.hmrDefaults,
        localPreset: {
          defaults: reports.hmrLocalPresetDefaults,
          normalized: reports.hmrLocalPresetNormalized,
        },
        normalized: reports.hmrNormalized,
      },
      vite: {
        localPreset: {
          nativeLiteral: reports.viteLocalPresetNativeLiteral,
        },
        nativeLiteral: reports.viteNativeLiteral,
        semanticDirect: reports.viteSemanticDirect,
      },
    },
    protocol: {
      correctnessFirst: true,
      presetLoadingParity,
      presetTransformDiskCache,
      quick: plan.some((step) => step.type === "measurement" && step.args.includes("--quick")),
      runtime: currentRuntimeMetadata(),
    },
    schemaVersion: 1,
    timestamp,
    validation: {
      status: "passed",
      stdout: validationStdout,
    },
  };
}

function assertSuiteBuildProvenance(report) {
  const build = report.protocol?.build;
  if (build?.completedBeforeMeasurements !== true || build.unchangedThroughout !== true || !Number.isSafeInteger(build.fileCount) || build.fileCount < 1 || !/^[a-f0-9]{64}$/.test(build.sha256 ?? "")) {
    throw new Error("benchmark suite is missing unchanged local build provenance");
  }
  return build;
}

function assertSuiteDependencyProvenance(report) {
  const dependencies = report.protocol?.dependencies;
  const benchmarkArtifacts = dependencies?.benchmark?.artifacts;
  const benchmarkLock = dependencies?.benchmark?.lockfile;
  const workspaceLock = dependencies?.workspace?.lockfile;
  if (
    dependencies?.installedBeforeMeasurements !== true ||
    dependencies.unchangedThroughout !== true ||
    !/^[a-f0-9]{64}$/.test(dependencies.sha256 ?? "") ||
    benchmarkArtifacts?.unchangedThroughout !== true ||
    !Number.isSafeInteger(benchmarkArtifacts.entryCount) ||
    benchmarkArtifacts.entryCount < 1 ||
    !Number.isSafeInteger(benchmarkArtifacts.fileCount) ||
    benchmarkArtifacts.fileCount < 1 ||
    benchmarkLock?.unchangedThroughout !== true ||
    !Number.isSafeInteger(benchmarkLock.bytes) ||
    benchmarkLock.bytes < 1 ||
    !/^[a-f0-9]{64}$/.test(benchmarkLock.sha256 ?? "") ||
    workspaceLock?.unchangedThroughout !== true ||
    !Number.isSafeInteger(workspaceLock.bytes) ||
    workspaceLock.bytes < 1 ||
    !/^[a-f0-9]{64}$/.test(workspaceLock.sha256 ?? "")
  ) {
    throw new Error("benchmark suite is missing unchanged dependency provenance");
  }
  return dependencies;
}

function assertSuitePresetEvidence(report, childReports) {
  let recomputedPresetParity;
  try {
    recomputedPresetParity = assertSuitePresetLoadingParity(childReports);
  } catch (error) {
    throw new Error(`benchmark suite preset-loading parity validation failed: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
  const presetParity = report.protocol?.presetLoadingParity;
  if (!isDeepStrictEqual(presetParity, recomputedPresetParity)) {
    throw new Error("benchmark suite preset-loading parity provenance does not match child reports");
  }
  let recomputedPresetTransformDiskCache;
  try {
    recomputedPresetTransformDiskCache = assertSuitePresetTransformDiskCache(childReports);
  } catch (error) {
    throw new Error(`benchmark suite preset-transform disk-cache validation failed: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
  if (!isDeepStrictEqual(report.protocol?.presetTransformDiskCache, recomputedPresetTransformDiskCache)) {
    throw new Error("benchmark suite preset-transform disk-cache provenance does not match child reports");
  }
  const viteParity = presetParity?.vite?.nativeLiteral;
  const hmrDefaultsParity = presetParity?.hmr?.defaults;
  const hmrNormalizedParity = presetParity?.hmr?.normalized;
  if (
    !Array.isArray(viteParity?.modes) ||
    viteParity.modes.length !== 2 ||
    viteParity.modes[0] !== "defaults" ||
    viteParity.modes[1] !== "normalized" ||
    !/^[a-f0-9]{64}$/.test(viteParity.sourceSha256ByMode?.defaults ?? "") ||
    !/^[a-f0-9]{64}$/.test(viteParity.sourceSha256ByMode?.normalized ?? "") ||
    hmrDefaultsParity?.mode !== "defaults" ||
    !/^[a-f0-9]{64}$/.test(hmrDefaultsParity.sourceSha256 ?? "") ||
    hmrNormalizedParity?.mode !== "normalized" ||
    !/^[a-f0-9]{64}$/.test(hmrNormalizedParity.sourceSha256 ?? "")
  ) {
    throw new Error("benchmark suite is missing preset-loading parity provenance");
  }
}

function assertSuitePresetMetadata(report) {
  const nativePresetMap = report.measurements?.vite?.nativeLiteral?.teacssPresets;
  const semanticPresetMap = assertBarePresetMap(report.measurements?.vite?.semanticDirect, "semantic-direct");
  const browserPresetMap = assertBarePresetMap(report.measurements?.browser, "browser");
  if (!isDeepStrictEqual(semanticPresetMap, nativePresetMap)) {
    throw new Error("semantic-direct preset metadata does not match native-literal");
  }
  if (!isDeepStrictEqual(browserPresetMap, nativePresetMap)) {
    throw new Error("browser preset metadata does not match native-literal");
  }
  assertScenario(report.measurements?.vite?.nativeLiteral, "native-literal", "Vite native report");
  assertScenario(report.measurements?.vite?.localPreset?.nativeLiteral, "native-literal", "Vite local report");
  assertScenario(report.measurements?.vite?.semanticDirect, "semantic-direct", "Vite semantic report");
  assertScenario(report.measurements?.browser, "native-literal", "browser report");
}

function assertSuiteChildEnvironments(report, repository, build, dependencies) {
  const environments = [
    report.measurements.vite.nativeLiteral?.environment,
    report.measurements.vite.semanticDirect?.environment,
    report.measurements.vite.localPreset?.nativeLiteral?.environment,
    report.measurements.hmr.defaults?.environment,
    report.measurements.hmr.normalized?.environment,
    report.measurements.hmr.localPreset?.defaults?.environment,
    report.measurements.hmr.localPreset?.normalized?.environment,
    report.measurements.browser?.environment,
  ];
  for (const environment of environments) {
    if (environment?.gitUnchangedThroughout !== true) throw new Error("benchmark child did not prove an unchanged repository state");
    if (environment.buildArtifactsSha256 !== build.sha256) throw new Error("benchmark child build provenance does not match the aggregate suite");
    if (environment.dependencyArtifactsSha256 !== dependencies.sha256) throw new Error("benchmark child dependency provenance does not match the aggregate suite");
    if (environment.gitCommit !== repository.commit || environment.gitFingerprint !== repository.fingerprint || environment.gitDirty !== repository.dirty) {
      throw new Error("benchmark child repository state does not match the aggregate suite");
    }
  }
}

export function assertSuiteRepositoryContract(report, repositoryStart, repositoryEnd) {
  const measurementContract = assertSuiteMeasurementContract(report);
  const repository = assertRepositoryUnchanged(repositoryStart, repositoryEnd, "benchmark suite");
  const build = assertSuiteBuildProvenance(report);
  const dependencies = assertSuiteDependencyProvenance(report);
  assertSuitePresetEvidence(report, measurementContract.reports);
  assertSuitePresetMetadata(report);
  assertSuiteChildEnvironments(report, repository, build, dependencies);
  return {
    citable: report.protocol.quick === false && measurementContract.counts.measuredRuns === 20 && measurementContract.counts.warmupRuns === 2 && measurementContract.nodeOnly && !repository.dirty,
    clean: !repository.dirty,
    commit: repository.commit,
    dirty: repository.dirty,
    fingerprint: repository.fingerprint,
    unchangedThroughout: true,
  };
}

async function runChildCommand(step) {
  const started = performance.now();
  return await new Promise((resolvePromise, reject) => {
    const child = spawn(step.command, step.args, {
      cwd: step.cwd ?? BENCH_DIRECTORY,
      env: { ...process.env, ...step.env },
      stdio: ["ignore", step.stdout === "capture" ? "pipe" : "ignore", "pipe"],
    });
    let stdout = "";
    child.stdout?.setEncoding("utf8");
    child.stdout?.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr?.on("data", (chunk) => {
      process.stderr.write(chunk);
    });
    child.once("error", reject);
    child.once("close", (code, signal) => {
      if (code !== 0) {
        reject(new Error(`${step.id} failed (${code ?? signal ?? "unknown"})${stdout ? `:\n${stdout}` : ""}`));
        return;
      }
      resolvePromise({ durationMs: performance.now() - started, stdout: step.stdout === "capture" ? stdout : undefined });
    });
  });
}

function logProgress(message) {
  process.stderr.write(`[suite-bench] ${message}\n`);
}

export function defaultSuiteOutputPath({ pid = process.pid, timestamp = new Date() } = {}) {
  const filenameTimestamp = timestamp.toISOString().replaceAll(":", "-").replace(".", "-");
  return join(tmpdir(), `teacss-benchmark-suite-${filenameTimestamp}-${pid}.json`);
}

export async function runBenchmarkSuite({ bunBinary = process.env.TEACSS_BENCH_BUN ?? "bun", nodeBinary = process.execPath, output, quick = false } = {}) {
  const repositoryStart = captureRepositoryState(REPOSITORY_ROOT);
  const timestamp = new Date();
  const outputPath = output ? resolve(output) : defaultSuiteOutputPath({ timestamp });
  const artifactsDirectory = await mkdtemp(join(tmpdir(), "teacss-benchmark-suite-run-"));
  try {
    const plan = createSuitePlan({ artifactsDirectory, bunBinary, nodeBinary, quick });
    let buildArtifactsStart;
    let benchmarkDependencyArtifactsStart;
    let benchmarkLockStart;
    let dependencySetStart;
    let workspaceLockStart;
    const report = await executeSuitePlan(plan, {
      onStepCompleted: async (step) => {
        if (step.id === "install-workspace-dependencies") {
          workspaceLockStart = await captureDependencyLockAttestation(WORKSPACE_LOCKFILE, "bun.lockb");
        }
        if (step.id === "install-benchmark-dependencies") {
          if (!workspaceLockStart) throw new Error("benchmark suite did not attest the workspace lockfile before the benchmark install");
          benchmarkLockStart = await captureDependencyLockAttestation(BENCH_LOCKFILE, "bench/bun.lock");
          benchmarkDependencyArtifactsStart = await captureDependencyArtifactAttestation(BENCH_DEPENDENCY_ROOT);
          dependencySetStart = createDependencySetAttestation({ benchmarkArtifacts: benchmarkDependencyArtifactsStart, benchmarkLock: benchmarkLockStart, workspaceLock: workspaceLockStart });
          for (const childStep of plan) childStep.env = { ...childStep.env, TEACSS_BENCH_DEPENDENCIES_SHA256: dependencySetStart.sha256 };
        }
        if (step.id === "build-local-teacss") {
          buildArtifactsStart = await captureBuildArtifactAttestation(REPOSITORY_ROOT);
          for (const childStep of plan) childStep.env = { ...childStep.env, TEACSS_BENCH_BUILD_SHA256: buildArtifactsStart.sha256 };
        }
      },
      timestamp: timestamp.toISOString(),
    });
    if (!workspaceLockStart || !benchmarkLockStart || !benchmarkDependencyArtifactsStart || !dependencySetStart) throw new Error("benchmark suite did not complete its frozen dependency installs");
    if (!buildArtifactsStart) throw new Error("benchmark suite did not complete its local TeaCSS build");
    const workspaceDependencyStep = plan.find((step) => step.id === "install-workspace-dependencies");
    const benchmarkDependencyStep = plan.find((step) => step.id === "install-benchmark-dependencies");
    const buildStep = plan.find((step) => step.type === "preparation");
    const workspaceLock = assertDependencyLocksUnchanged(workspaceLockStart, await captureDependencyLockAttestation(WORKSPACE_LOCKFILE, "bun.lockb"));
    const benchmarkLock = assertDependencyLocksUnchanged(benchmarkLockStart, await captureDependencyLockAttestation(BENCH_LOCKFILE, "bench/bun.lock"));
    const benchmarkArtifacts = assertDependencyArtifactsUnchanged(benchmarkDependencyArtifactsStart, await captureDependencyArtifactAttestation(BENCH_DEPENDENCY_ROOT));
    const dependencySetEnd = createDependencySetAttestation({ benchmarkArtifacts, benchmarkLock, workspaceLock });
    if (dependencySetStart.sha256 !== dependencySetEnd.sha256) {
      throw new Error(`aggregate dependency provenance changed during measurement: ${dependencySetStart.sha256} -> ${dependencySetEnd.sha256}`);
    }
    report.protocol.dependencies = {
      benchmark: {
        artifacts: benchmarkArtifacts,
        command: { args: benchmarkDependencyStep.args, command: benchmarkDependencyStep.command, cwd: benchmarkDependencyStep.cwd },
        lockfile: benchmarkLock,
        root: "bench/node_modules",
      },
      installedBeforeMeasurements: true,
      sha256: dependencySetStart.sha256,
      unchangedThroughout: true,
      workspace: {
        command: { args: workspaceDependencyStep.args, command: workspaceDependencyStep.command, cwd: workspaceDependencyStep.cwd },
        lockfile: workspaceLock,
      },
    };
    report.protocol.build = {
      ...assertBuildArtifactsUnchanged(buildArtifactsStart, await captureBuildArtifactAttestation(REPOSITORY_ROOT)),
      command: { args: buildStep.args, command: buildStep.command, cwd: buildStep.cwd },
      completedBeforeMeasurements: true,
    };
    report.protocol.repository = assertSuiteRepositoryContract(report, repositoryStart, captureRepositoryState(REPOSITORY_ROOT));
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, `${JSON.stringify(report, null, 2)}\n`);
    return { outputPath, report };
  } finally {
    await rm(artifactsDirectory, { force: true, recursive: true });
  }
}

async function main() {
  const { values } = parseArgs({
    options: {
      output: { type: "string" },
      quick: { default: false, type: "boolean" },
    },
    strict: true,
  });
  const { outputPath } = await runBenchmarkSuite({ output: values.output, quick: values.quick });
  process.stdout.write(`${outputPath}\n`);
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  });
}
