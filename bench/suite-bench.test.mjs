import { describe, expect, it } from "bun:test";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BROWSER_METRICS, BROWSER_VIEWPORT, createBrowserComparison, summarizeBrowserSamples } from "./browser-bench.mjs";
import { compareHmrSummaries, summarizeHmrSamples } from "./hmr-bench.mjs";
import { createRepositoryState } from "./repository-state.mjs";
import { currentRuntimeMetadata } from "./runtime-metadata.mjs";
import { assertSuitePresetTransformDiskCache, assertSuiteRepositoryContract, createSuitePlan, defaultSuiteOutputPath, executeSuitePlan } from "./suite-bench.mjs";
import { compareBuildSummaries, loadScenarioCorpus, summarizeBuildSamples } from "./vite-bench.mjs";

const BENCH_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = dirname(BENCH_DIRECTORY);
const HMR_PRESET_SHA256 = "c".repeat(64);
const VITE_PRESET_SHA256 = "d".repeat(64);
const CLASS_SELECTOR_SHA256 = "e".repeat(64);
const CSS_SHA256 = "f".repeat(64);
const OUTPUT_SHA256 = "a".repeat(64);
const HMR_SCENARIOS = ["noop", "existing-token", "new-token", "delete-token", "config"];
const NATIVE_CORPUS = Object.freeze({
  distribution: { id: "uniform-round-robin", version: 1 },
  fileCount: 100,
  layoutSha256: "b75efb2321043a2f3a0f89f1ffdd19fbd74606dc71cc0c4779a0647c0b9653c2",
  occurrenceCount: 50_000,
  pairsSha256: "75ed636d67c3db56d47a4e2aa93470a825d3905f3107aef88ee201d8a1335d3c",
  schemaVersion: 2,
  sha256: "1f387c385dcdf09bcdd86bdb9f312605410b957c71e23c630603d2c48f5ab0ee",
  uniqueCount: 1_000,
});
const SEMANTIC_CORPUS = Object.freeze({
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
const CLASS_TARGET_COUNT = 5_000;
const NATIVE_FIXTURE_SOURCE_AUDITS = Object.freeze({
  tailwind: { classTargetCount: CLASS_TARGET_COUNT, fileCount: 100, occurrenceCount: 50_000, sha256: "5ecc53621a3becd69233b16073aa757dc12329c8ba156a0959e3d60c8d768844", uniqueCount: 1_000 },
  teacss: { classTargetCount: CLASS_TARGET_COUNT, fileCount: 100, occurrenceCount: 50_000, sha256: "0f6eccbad24959e2c86965c2705dd6ab8a846ace557348901c721ee57650ec06", uniqueCount: 1_000 },
});
const SEMANTIC_FIXTURE_SOURCE_AUDITS = Object.freeze({
  tailwind: { classTargetCount: CLASS_TARGET_COUNT, fileCount: 100, occurrenceCount: 50_000, sha256: "d6b2cd21468d924f6c945bba4f32cc1cf38a6481172b03eb79681d6f55787f19", uniqueCount: 1_000 },
  teacss: { classTargetCount: CLASS_TARGET_COUNT, fileCount: 100, occurrenceCount: 50_000, sha256: "78dcf83f1c3d3073060632b4b64bac6166c5c6aaf6939eb00999afc3aaa08628", uniqueCount: 1_000 },
});

function cacheNotApplicable(extra = {}) {
  return { applicable: false, controlled: true, measurement: "not-applicable", scope: "local-preset-transform-disk-cache", state: "not-applicable", ...extra };
}

function cacheWarmPrime(preparation, extra = {}) {
  return {
    applicable: true,
    cacheEntriesAfterPreparation: 2,
    cacheEntriesBeforePreparation: 0,
    controlled: true,
    environment: "TEACSS_PRESET_TRANSFORM_CACHE=true",
    fixtureCache: "isolated",
    measurement: "warm-prime",
    preparation,
    scope: "local-preset-transform-disk-cache",
    state: "warm-prime",
    ...extra,
  };
}

function cacheMap(value) {
  return { defaults: structuredClone(value), normalized: structuredClone(value) };
}

function fixtureValidation() {
  return { classTargetCount: CLASS_TARGET_COUNT, declarations: NATIVE_CORPUS.uniqueCount, fileCount: NATIVE_CORPUS.fileCount, occurrenceCount: NATIVE_CORPUS.occurrenceCount, uniqueCount: NATIVE_CORPUS.uniqueCount };
}

function hmrSample({ index, mode, name, side, totalMs }) {
  const deletePolicy = name === "delete-token" ? side === "teacss" : null;
  return {
    browserSettleMs: totalMs + index + 0.25,
    cssCompacted: deletePolicy,
    cssCompactionExpected: deletePolicy,
    finalValidation: fixtureValidation(),
    generatedRulePresent: name === "config" ? true : null,
    initialValidation: fixtureValidation(),
    mode,
    runIndex: index,
    scenario: name,
    side,
    totalMs: totalMs + index,
    writeMs: totalMs + index + 0.5,
  };
}

function hmrResult({ measuredRuns, mode, name, totalMs }) {
  const samples = {
    tailwind: Array.from({ length: measuredRuns }, (_, index) => hmrSample({ index, mode, name, side: "tailwind", totalMs })),
    teacss: Array.from({ length: measuredRuns }, (_, index) => hmrSample({ index, mode, name, side: "teacss", totalMs: totalMs + 1 })),
  };
  const summary = {
    tailwind: summarizeHmrSamples(samples.tailwind),
    teacss: summarizeHmrSamples(samples.teacss),
  };
  if (name === "delete-token") {
    summary.tailwind.cssCompacted = samples.tailwind.map((sample) => sample.cssCompacted);
    summary.teacss.cssCompacted = samples.teacss.map((sample) => sample.cssCompacted);
  }
  return { comparison: compareHmrSummaries(summary, name), samples, summary };
}

function hmrReport({ loading, measuredRuns = 20, mode, runtimeName = "node", scenarios = loading === "local-preset" ? ["config"] : HMR_SCENARIOS, totalMs, warmupRuns = 2 }) {
  const processState = `shared-${runtimeName}-process-across-fresh-servers`;
  const cacheState = loading === "local-preset" ? cacheWarmPrime("first-scenario-warmup", { access: "disk-or-process-local-transform-cache", process: processState }) : cacheNotApplicable({ access: "not-applicable", process: processState });
  return {
    benchmark: "mirrored-vite-hmr",
    corpus: { ...NATIVE_CORPUS },
    environment: { runtime: runtimeMetadata(runtimeName) },
    mode,
    protocol: { measuredRuns, order: "alternating", presetTransformDiskCache: cacheState, server: "fresh-and-warmed-per-sample", warmupRuns },
    results: Object.fromEntries(scenarios.map((name) => [name, hmrResult({ measuredRuns, mode, name, totalMs })])),
    schemaVersion: 1,
    teacssPreset: { loading, sourceSha256: HMR_PRESET_SHA256 },
  };
}

function viteOutput() {
  return {
    byType: {
      css: { brotliBytes: 8, fileCount: 1, gzipBytes: 10, rawBytes: 20 },
      js: { brotliBytes: 40, fileCount: 2, gzipBytes: 50, rawBytes: 100 },
    },
    css: { classSelectorCount: 1_000, classSelectorSha256: CLASS_SELECTOR_SHA256, declarationCount: 1_000, ruleCount: 1_000, sha256: CSS_SHA256 },
    sha256: OUTPUT_SHA256,
    total: { brotliBytes: 48, fileCount: 3, gzipBytes: 60, rawBytes: 120 },
  };
}

function viteValidation() {
  return {
    coverage: { actualCount: 1_000, complete: true, expectedCount: 1_000, extra: [], missing: [] },
    declarations: { declarations: 1_000 },
    output: viteOutput(),
  };
}

function viteSample({ index, mode, side, timing }) {
  return {
    index,
    memory: { maxRssKiB: 1_000 + timing },
    mode,
    output: viteOutput(),
    side,
    timing: { systemCpuMs: 2, userCpuMs: 8, wallMs: timing },
  };
}

function viteTransformEvidence({ state, transformHookWrites }) {
  return {
    cacheAccess: state === "empty-cold" ? "transform-miss-populated-disk-cache" : "disk-cache-transform-hit",
    cacheEntriesAfter: 2,
    cacheEntriesBefore: state === "empty-cold" ? 0 : 2,
    mechanism: "error-prepare-stack-trace-write-observer",
    scope: "timed-vite-build",
    setupAndTeardown: "outside-build-timing",
    state,
    transformHookWrites,
  };
}

function viteCacheProtocol({ loading, measuredRuns, warmupRuns }) {
  const protocol = loading === "local-preset" ? cacheWarmPrime("correctness-validation") : cacheNotApplicable();
  protocol.transformTelemetry =
    loading === "local-preset"
      ? {
          applicable: true,
          measured: Array.from({ length: measuredRuns }, () => viteTransformEvidence({ state: "warm-prime", transformHookWrites: 0 })),
          validationPrime: viteTransformEvidence({ state: "empty-cold", transformHookWrites: 2 }),
          warmups: Array.from({ length: warmupRuns }, () => viteTransformEvidence({ state: "warm-prime", transformHookWrites: 0 })),
        }
      : { applicable: false, reason: "bare-package preset does not transform a fixture-local preset" };
  return protocol;
}

function viteReport({ includeDefaults = false, loading, measuredRuns = 20, runtimeName = "node", scenario = "native-literal", timing, warmupRuns = 2 }) {
  const fixtureSourceAudits = scenario === "semantic-direct" ? SEMANTIC_FIXTURE_SOURCE_AUDITS : NATIVE_FIXTURE_SOURCE_AUDITS;
  const modeReport = (mode) => {
    const presetTransformDiskCache = viteCacheProtocol({ loading, measuredRuns, warmupRuns });
    const samples = {
      tailwind: Array.from({ length: measuredRuns }, (_, index) => viteSample({ index, mode, side: "tailwind", timing: timing + index })),
      teacss: Array.from({ length: measuredRuns }, (_, index) => ({
        ...viteSample({ index, mode, side: "teacss", timing: timing + index + 1 }),
        ...(loading === "local-preset" ? { presetTransformTelemetry: structuredClone(presetTransformDiskCache.transformTelemetry.measured[index]) } : {}),
      })),
    };
    const summary = { tailwind: summarizeBuildSamples(samples.tailwind), teacss: summarizeBuildSamples(samples.teacss) };
    const validation = { tailwind: viteValidation(), teacss: viteValidation() };
    if (loading === "local-preset") {
      const prime = presetTransformDiskCache.transformTelemetry.validationPrime;
      validation.teacss.presetTransformTelemetry = { mechanism: prime.mechanism, scope: prime.scope, setupAndTeardown: prime.setupAndTeardown, transformHookWrites: prime.transformHookWrites };
    }
    const result = { comparison: compareBuildSummaries(summary), samples, summary, validation };
    return { presetTransformDiskCache, result };
  };
  const normalized = modeReport("normalized");
  const report = {
    benchmark: "mirrored-react-vite",
    corpus: { ...(scenario === "semantic-direct" ? SEMANTIC_CORPUS : NATIVE_CORPUS) },
    fixtureSources: { normalized: structuredClone(fixtureSourceAudits) },
    protocol: { measuredRuns, order: "alternating", presetTransformDiskCache: { normalized: normalized.presetTransformDiskCache }, process: `fresh-${runtimeName}-process-per-sample`, warmupRuns },
    results: { normalized: normalized.result },
    scenario,
    schemaVersion: 1,
    teacssPresets: { normalized: { loading, sourceSha256: VITE_PRESET_SHA256 } },
  };
  if (includeDefaults) {
    const defaults = modeReport("defaults");
    report.fixtureSources.defaults = structuredClone(fixtureSourceAudits);
    report.protocol.presetTransformDiskCache.defaults = defaults.presetTransformDiskCache;
    report.results.defaults = defaults.result;
    report.teacssPresets.defaults = { loading, sourceSha256: VITE_PRESET_SHA256 };
  }
  return report;
}

function browserMetrics(timing) {
  return Object.fromEntries(BROWSER_METRICS.map((name, index) => [name, timing + index]));
}

function browserIdentity() {
  return {
    classEffectObserved: true,
    classesRestored: true,
    classTargetCount: CLASS_TARGET_COUNT,
    devicePixelRatio: BROWSER_VIEWPORT.deviceScaleFactor,
    geometryFingerprint: "styled-geometry",
    geometryRestored: true,
    height: BROWSER_VIEWPORT.height,
    layoutChecksum: 900,
    layoutRestored: true,
    lcpMarkerObserved: true,
    liveDeclarations: NATIVE_CORPUS.uniqueCount,
    moduleCount: NATIVE_CORPUS.fileCount,
    nodeCount: 5_105,
    occurrenceCount: NATIVE_CORPUS.occurrenceCount,
    signature: NATIVE_CORPUS.sha256,
    unclassedGeometryFingerprint: "unclassed-geometry",
    width: BROWSER_VIEWPORT.width,
  };
}

function browserSample({ index, mode, side, timing }) {
  return { failures: [], identity: browserIdentity(), index, metrics: browserMetrics(timing + index), mode, side };
}

function browserResult({ measuredRuns, mode, timing }) {
  const samples = {
    tailwind: Array.from({ length: measuredRuns }, (_, index) => browserSample({ index, mode, side: "tailwind", timing })),
    teacss: Array.from({ length: measuredRuns }, (_, index) => browserSample({ index, mode, side: "teacss", timing: timing + 1 })),
  };
  const geometryFingerprints = { tailwind: "styled-geometry", teacss: "styled-geometry" };
  const summary = { tailwind: summarizeBrowserSamples(samples.tailwind), teacss: summarizeBrowserSamples(samples.teacss) };
  const unclassedGeometryFingerprints = { tailwind: "unclassed-geometry", teacss: "unclassed-geometry" };
  return {
    comparison: createBrowserComparison({ geometryFingerprints, summary, unclassedGeometryFingerprints }),
    corpusShape: { classTargetCount: CLASS_TARGET_COUNT, fileCount: NATIVE_CORPUS.fileCount, occurrenceCount: NATIVE_CORPUS.occurrenceCount, uniqueCount: NATIVE_CORPUS.uniqueCount },
    expectedClassTargetCount: CLASS_TARGET_COUNT,
    expectedNodeCount: 5_105,
    geometryEquivalent: true,
    geometryFingerprints,
    layoutChecksums: { tailwind: 900, teacss: 900 },
    samples,
    summary,
    unclassedGeometryEquivalent: true,
    unclassedGeometryFingerprints,
    validation: { tailwind: viteValidation(), teacss: viteValidation() },
  };
}

function browserReport({ measuredRuns = 20, warmupRuns = 2, ...extra } = {}) {
  return {
    benchmark: "mirrored-react-vite-browser-runtime",
    corpus: { ...NATIVE_CORPUS },
    protocol: {
      context: "fresh context per sample",
      measuredRuns,
      order: "alternating",
      presetTransformDiskCache: cacheMap(cacheNotApplicable({ runtimeImpact: "untimed-production-build-only" })),
      runtime: "production build + Vite preview",
      viewport: BROWSER_VIEWPORT,
      warmupRuns,
    },
    results: { defaults: browserResult({ measuredRuns, mode: "defaults", timing: 1 }), normalized: browserResult({ measuredRuns, mode: "normalized", timing: 3 }) },
    scenario: "native-literal",
    schemaVersion: 1,
    teacssPresets: barePresetMap(),
    ...extra,
  };
}

function barePresetMap() {
  return {
    defaults: { loading: "bare-package-preset", sourceSha256: VITE_PRESET_SHA256 },
    normalized: { loading: "bare-package-preset", sourceSha256: VITE_PRESET_SHA256 },
  };
}

function runtimeMetadata(name = "node") {
  return name === "node" ? { executable: "/bin/node", name, version: "v22.0.0" } : { executable: "/bin/bun", name, nodeCompatibilityVersion: "v24.3.0", version: "1.3.14" };
}

function createAggregateReport({ childRuntimeName = "node", quick = false, measuredRuns = quick ? 3 : 20, runnerRuntimeName = "node", start, warmupRuns = quick ? 1 : 2 }) {
  const buildSha256 = "a".repeat(64);
  const dependencySha256 = "b".repeat(64);
  const runtime = runtimeMetadata(childRuntimeName);
  const environment = {
    buildArtifactsSha256: buildSha256,
    dependencyArtifactsSha256: dependencySha256,
    gitClean: true,
    gitCommit: start.commit,
    gitDirty: start.dirty,
    gitFingerprint: start.fingerprint,
    gitUnchangedThroughout: true,
    runtime,
    ...(runtime.name === "node" ? { node: runtime.version, nodeBinary: runtime.executable } : { bun: runtime.version, bunBinary: runtime.executable }),
  };
  const hmrDefaults = { ...hmrReport({ loading: "bare-package-preset", measuredRuns, mode: "defaults", runtimeName: childRuntimeName, totalMs: 1, warmupRuns }), environment };
  const hmrLocalPresetDefaults = { ...hmrReport({ loading: "local-preset", measuredRuns, mode: "defaults", runtimeName: childRuntimeName, totalMs: 1, warmupRuns }), environment };
  const hmrLocalPresetNormalized = { ...hmrReport({ loading: "local-preset", measuredRuns, mode: "normalized", runtimeName: childRuntimeName, totalMs: 3, warmupRuns }), environment };
  const hmrNormalized = { ...hmrReport({ loading: "bare-package-preset", measuredRuns, mode: "normalized", runtimeName: childRuntimeName, totalMs: 3, warmupRuns }), environment };
  const viteLocalPresetNativeLiteral = { ...viteReport({ includeDefaults: true, loading: "local-preset", measuredRuns, runtimeName: childRuntimeName, timing: 5, warmupRuns }), environment };
  const viteNativeLiteral = { ...viteReport({ includeDefaults: true, loading: "bare-package-preset", measuredRuns, runtimeName: childRuntimeName, timing: 1, warmupRuns }), environment };
  const viteSemanticDirect = { ...viteReport({ includeDefaults: true, loading: "bare-package-preset", measuredRuns, runtimeName: childRuntimeName, scenario: "semantic-direct", timing: 3, warmupRuns }), environment };
  const browser = browserReport({ environment, measuredRuns, warmupRuns });
  return {
    benchmark: "teacss-tailwind-benchmark-suite",
    measurements: {
      browser,
      hmr: {
        defaults: hmrDefaults,
        localPreset: { defaults: hmrLocalPresetDefaults, normalized: hmrLocalPresetNormalized },
        normalized: hmrNormalized,
      },
      vite: {
        localPreset: { nativeLiteral: viteLocalPresetNativeLiteral },
        nativeLiteral: viteNativeLiteral,
        semanticDirect: viteSemanticDirect,
      },
    },
    protocol: {
      build: { completedBeforeMeasurements: true, fileCount: 3, sha256: buildSha256, unchangedThroughout: true },
      correctnessFirst: true,
      dependencies: {
        benchmark: {
          artifacts: { entryCount: 20, fileCount: 19, unchangedThroughout: true },
          lockfile: { bytes: 10, path: "bench/bun.lock", sha256: "d".repeat(64), unchangedThroughout: true },
        },
        installedBeforeMeasurements: true,
        sha256: dependencySha256,
        unchangedThroughout: true,
        workspace: { lockfile: { bytes: 10, path: "bun.lockb", sha256: "e".repeat(64), unchangedThroughout: true } },
      },
      presetLoadingParity: {
        hmr: {
          defaults: { mode: "defaults", sourceSha256: HMR_PRESET_SHA256 },
          normalized: { mode: "normalized", sourceSha256: HMR_PRESET_SHA256 },
        },
        vite: { nativeLiteral: { modes: ["defaults", "normalized"], sourceSha256ByMode: { defaults: VITE_PRESET_SHA256, normalized: VITE_PRESET_SHA256 } } },
      },
      presetTransformDiskCache: {
        browser: { defaults: "not-applicable", normalized: "not-applicable" },
        hmr: { defaults: { bare: "not-applicable", local: "warm-prime" }, normalized: { bare: "not-applicable", local: "warm-prime" } },
        vite: {
          nativeLiteral: { bare: { defaults: "not-applicable", normalized: "not-applicable" }, local: { defaults: "warm-prime", normalized: "warm-prime" } },
          semanticDirect: { defaults: "not-applicable", normalized: "not-applicable" },
        },
      },
      quick,
      runtime: runtimeMetadata(runnerRuntimeName),
    },
    schemaVersion: 1,
    validation: { status: "passed", stdout: "correctness-validation output\n" },
  };
}

it("recomputes aggregate preset-transform cache provenance from child reports", () => {
  const hmrEnvironment = { runtime: runtimeMetadata("node") };
  const reports = {
    browser: { protocol: { presetTransformDiskCache: cacheMap(cacheNotApplicable({ runtimeImpact: "untimed-production-build-only" })) } },
    hmrDefaults: { environment: hmrEnvironment, protocol: { presetTransformDiskCache: cacheNotApplicable({ access: "not-applicable", process: "shared-node-process-across-fresh-servers" }) } },
    hmrLocalPresetDefaults: { environment: hmrEnvironment, protocol: { presetTransformDiskCache: cacheWarmPrime("first-scenario-warmup", { access: "disk-or-process-local-transform-cache", process: "shared-node-process-across-fresh-servers" }) } },
    hmrLocalPresetNormalized: { environment: hmrEnvironment, protocol: { presetTransformDiskCache: cacheWarmPrime("first-scenario-warmup", { access: "disk-or-process-local-transform-cache", process: "shared-node-process-across-fresh-servers" }) } },
    hmrNormalized: { environment: hmrEnvironment, protocol: { presetTransformDiskCache: cacheNotApplicable({ access: "not-applicable", process: "shared-node-process-across-fresh-servers" }) } },
    viteLocalPresetNativeLiteral: { protocol: { presetTransformDiskCache: cacheMap(cacheWarmPrime("correctness-validation")) } },
    viteNativeLiteral: { protocol: { presetTransformDiskCache: cacheMap(cacheNotApplicable()) } },
    viteSemanticDirect: { protocol: { presetTransformDiskCache: cacheMap(cacheNotApplicable()) } },
  };

  expect(assertSuitePresetTransformDiskCache(reports)).toEqual({
    browser: { defaults: "not-applicable", normalized: "not-applicable" },
    hmr: { defaults: { bare: "not-applicable", local: "warm-prime" }, normalized: { bare: "not-applicable", local: "warm-prime" } },
    vite: {
      nativeLiteral: { bare: { defaults: "not-applicable", normalized: "not-applicable" }, local: { defaults: "warm-prime", normalized: "warm-prime" } },
      semanticDirect: { defaults: "not-applicable", normalized: "not-applicable" },
    },
  });
  const bunReports = structuredClone(reports);
  for (const name of ["hmrDefaults", "hmrLocalPresetDefaults", "hmrLocalPresetNormalized", "hmrNormalized"]) {
    bunReports[name].environment.runtime = runtimeMetadata("bun");
    bunReports[name].protocol.presetTransformDiskCache.process = "shared-bun-process-across-fresh-servers";
  }
  expect(assertSuitePresetTransformDiskCache(bunReports)).toEqual(assertSuitePresetTransformDiskCache(reports));
  reports.viteLocalPresetNativeLiteral.protocol.presetTransformDiskCache.defaults.cacheEntriesBeforePreparation = 1;
  expect(() => assertSuitePresetTransformDiskCache(reports)).toThrow("must start empty");
  reports.viteLocalPresetNativeLiteral.protocol.presetTransformDiskCache.defaults.cacheEntriesBeforePreparation = 0;
  reports.hmrLocalPresetDefaults.protocol.presetTransformDiskCache.dedicatedPrime = {};
  expect(() => assertSuitePresetTransformDiskCache(reports)).toThrow("must not contain a zero-warmup dedicated prime");
});

describe("aggregate benchmark suite", () => {
  it("pins the semantic benchmark contract to the committed corpus", async () => {
    expect((await loadScenarioCorpus("semantic-direct")).manifest).toEqual(SEMANTIC_CORPUS);
  });

  it("runs correctness first and gives every measurement a private JSON output", () => {
    const plan = createSuitePlan({
      artifactsDirectory: "/tmp/teacss-suite-run",
      bunBinary: "/bin/bun",
      nodeBinary: "/bin/node",
      quick: true,
    });

    expect(plan.map((step) => step.id)).toEqual([
      "install-workspace-dependencies",
      "install-benchmark-dependencies",
      "build-local-teacss",
      "correctness-validation",
      "direct-legacy",
      "vite-native-literal",
      "vite-semantic-direct",
      "vite-native-literal-local-preset",
      "hmr-defaults",
      "hmr-normalized",
      "hmr-defaults-local-preset",
      "hmr-normalized-local-preset",
      "browser",
    ]);
    expect(plan[0]).toEqual({
      args: ["install", "--frozen-lockfile"],
      command: "/bin/bun",
      cwd: plan[0].cwd,
      id: "install-workspace-dependencies",
      stdout: "ignore",
      type: "dependency-install",
    });
    expect(plan[0].cwd).toEqual(REPOSITORY_ROOT);
    expect(plan[1].id).toEqual("install-benchmark-dependencies");
    expect(plan[1].cwd).toEqual(BENCH_DIRECTORY);
    expect(plan[2].args[0]).toEqual(join(REPOSITORY_ROOT, "scripts", "build.mjs"));
    expect(plan[2].cwd).toEqual(REPOSITORY_ROOT);
    expect(plan[2].type).toEqual("preparation");
    expect(plan[3]).toEqual({
      args: ["run", "bench:validate"],
      command: "/bin/bun",
      id: "correctness-validation",
      stdout: "capture",
      type: "validation",
    });
    expect(plan[4].stdout).toEqual("capture");
    expect(plan.slice(5).map((step) => step.stdout)).toEqual(["ignore", "ignore", "ignore", "ignore", "ignore", "ignore", "ignore", "ignore"]);
    expect(plan.slice(5).every((step) => step.args.includes("--quick"))).toEqual(true);
    expect(plan.slice(5).map((step) => step.reportId)).toEqual(["viteNativeLiteral", "viteSemanticDirect", "viteLocalPresetNativeLiteral", "hmrDefaults", "hmrNormalized", "hmrLocalPresetDefaults", "hmrLocalPresetNormalized", "browser"]);
    expect(plan.slice(5).map((step) => step.args.at(-1))).toEqual([
      "/tmp/teacss-suite-run/vite-native-literal.json",
      "/tmp/teacss-suite-run/vite-semantic-direct.json",
      "/tmp/teacss-suite-run/vite-native-literal-local-preset.json",
      "/tmp/teacss-suite-run/hmr-defaults.json",
      "/tmp/teacss-suite-run/hmr-normalized.json",
      "/tmp/teacss-suite-run/hmr-defaults-local-preset.json",
      "/tmp/teacss-suite-run/hmr-normalized-local-preset.json",
      "/tmp/teacss-suite-run/browser.json",
    ]);
    expect(plan.find((step) => step.id === "vite-native-literal")?.args).toContain("bare-package-preset");
    expect(plan.find((step) => step.id === "vite-native-literal-local-preset")?.args).toContain("local-preset");
    expect(plan.find((step) => step.id === "vite-native-literal")?.env).toEqual(undefined);
    expect(plan.find((step) => step.id === "vite-native-literal-local-preset")?.env).toEqual({ TEACSS_PRESET_TRANSFORM_CACHE: "true" });
    expect(plan.find((step) => step.id === "hmr-defaults-local-preset")?.env).toEqual({ TEACSS_PRESET_TRANSFORM_CACHE: "true" });
    expect(plan.find((step) => step.id === "hmr-defaults-local-preset")?.args).toContain("config");
    expect(plan.find((step) => step.id === "browser")?.args).toContain("bare-package-preset");
  });

  it("preserves complete child reports and labels direct output as a text diagnostic", async () => {
    const plan = createSuitePlan({
      artifactsDirectory: "/tmp/teacss-suite-run",
      bunBinary: "bun",
      nodeBinary: "node",
      quick: false,
    });
    const calls = [];
    const childReports = {
      browser: browserReport(),
      hmrDefaults: hmrReport({ loading: "bare-package-preset", mode: "defaults", totalMs: 1 }),
      hmrLocalPresetDefaults: hmrReport({ loading: "local-preset", mode: "defaults", totalMs: 1 }),
      hmrLocalPresetNormalized: hmrReport({ loading: "local-preset", mode: "normalized", totalMs: 3 }),
      hmrNormalized: hmrReport({ loading: "bare-package-preset", mode: "normalized", totalMs: 3 }),
      viteLocalPresetNativeLiteral: viteReport({ includeDefaults: true, loading: "local-preset", timing: 5 }),
      viteNativeLiteral: viteReport({ includeDefaults: true, loading: "bare-package-preset", timing: 1 }),
      viteSemanticDirect: viteReport({ includeDefaults: true, loading: "bare-package-preset", scenario: "semantic-direct", timing: 3 }),
    };

    const execution = await executeSuitePlan(plan, {
      readReport: async (_path, reportId) => childReports[reportId],
      runCommand: async (step) => {
        calls.push(step.id);
        return { durationMs: calls.length, stdout: step.stdout === "capture" ? `${step.id} output\n` : undefined };
      },
      timestamp: "2026-07-17T00:00:00.000Z",
    });

    expect(calls).toEqual(plan.map((step) => step.id));
    expect(execution).toEqual({
      benchmark: "teacss-tailwind-benchmark-suite",
      diagnostics: {
        directLegacy: {
          format: "text",
          scope: "legacy direct generation diagnostic",
          stdout: "direct-legacy output\n",
        },
      },
      executions: plan.map((step, index) => ({ args: step.args, command: step.command, ...(step.cwd ? { cwd: step.cwd } : {}), durationMs: index + 1, id: step.id })),
      measurements: {
        browser: childReports.browser,
        hmr: {
          defaults: childReports.hmrDefaults,
          localPreset: {
            defaults: childReports.hmrLocalPresetDefaults,
            normalized: childReports.hmrLocalPresetNormalized,
          },
          normalized: childReports.hmrNormalized,
        },
        vite: {
          localPreset: {
            nativeLiteral: childReports.viteLocalPresetNativeLiteral,
          },
          nativeLiteral: childReports.viteNativeLiteral,
          semanticDirect: childReports.viteSemanticDirect,
        },
      },
      protocol: {
        correctnessFirst: true,
        presetLoadingParity: {
          hmr: {
            defaults: { mode: "defaults", sourceSha256: HMR_PRESET_SHA256 },
            normalized: { mode: "normalized", sourceSha256: HMR_PRESET_SHA256 },
          },
          vite: {
            nativeLiteral: { modes: ["defaults", "normalized"], sourceSha256ByMode: { defaults: VITE_PRESET_SHA256, normalized: VITE_PRESET_SHA256 } },
          },
        },
        presetTransformDiskCache: {
          browser: { defaults: "not-applicable", normalized: "not-applicable" },
          hmr: { defaults: { bare: "not-applicable", local: "warm-prime" }, normalized: { bare: "not-applicable", local: "warm-prime" } },
          vite: {
            nativeLiteral: { bare: { defaults: "not-applicable", normalized: "not-applicable" }, local: { defaults: "warm-prime", normalized: "warm-prime" } },
            semanticDirect: { defaults: "not-applicable", normalized: "not-applicable" },
          },
        },
        quick: false,
        runtime: currentRuntimeMetadata(),
      },
      schemaVersion: 1,
      timestamp: "2026-07-17T00:00:00.000Z",
      validation: {
        status: "passed",
        stdout: "correctness-validation output\n",
      },
    });
  });

  it("stops before measurements when correctness validation fails", async () => {
    const plan = createSuitePlan({ artifactsDirectory: "/tmp/teacss-suite-run", bunBinary: "bun", nodeBinary: "node", quick: false });
    const calls = [];

    await expect(
      executeSuitePlan(plan, {
        readReport: async () => ({}),
        runCommand: async (step) => {
          calls.push(step.id);
          if (step.type === "dependency-install" || step.type === "preparation") return { durationMs: 1 };
          throw new Error("validation failed");
        },
      }),
    ).rejects.toThrow("validation failed");
    expect(calls).toEqual(["install-workspace-dependencies", "install-benchmark-dependencies", "build-local-teacss", "correctness-validation"]);
  });

  it("defaults aggregate artifacts to the operating-system temporary directory", () => {
    expect(defaultSuiteOutputPath({ pid: 42, timestamp: new Date("2026-07-17T01:02:03.456Z") })).toEqual(join(tmpdir(), "teacss-benchmark-suite-2026-07-17T01-02-03-456Z-42.json"));
  });

  it("requires every child to use the unchanged aggregate repository state", () => {
    const start = createRepositoryState({ commit: "abc123" });
    const report = createAggregateReport({ start });
    const environment = report.measurements.browser.environment;

    expect(assertSuiteRepositoryContract(report, start, start)).toEqual({
      citable: true,
      clean: true,
      commit: "abc123",
      dirty: false,
      fingerprint: start.fingerprint,
      unchangedThroughout: true,
    });

    const oneRun = createAggregateReport({ measuredRuns: 1, quick: false, start, warmupRuns: 1 });
    expect(() => assertSuiteRepositoryContract(oneRun, start, start)).toThrow("standard benchmark suite must use 20 measured runs and 2 warmup runs");

    const incompleteHmr = structuredClone(report);
    delete incompleteHmr.measurements.hmr.defaults.results.noop;
    expect(() => assertSuiteRepositoryContract(incompleteHmr, start, start)).toThrow("must contain exactly HMR scenarios");

    const incompleteBrowser = structuredClone(report);
    incompleteBrowser.measurements.browser.results.defaults.samples.tailwind.pop();
    expect(() => assertSuiteRepositoryContract(incompleteBrowser, start, start)).toThrow("sample count must equal measuredRuns");

    const invalidSummary = structuredClone(report);
    invalidSummary.measurements.vite.semanticDirect.results.normalized.summary.teacss.buildWallMs.median += 1;
    expect(() => assertSuiteRepositoryContract(invalidSummary, start, start)).toThrow("summary does not match raw samples");

    const invalidViteComparison = structuredClone(report);
    invalidViteComparison.measurements.vite.nativeLiteral.results.defaults.comparison.buildWallMs += 1;
    expect(() => assertSuiteRepositoryContract(invalidViteComparison, start, start)).toThrow("Vite native report/defaults comparison does not match raw samples");

    const invalidHmrComparison = structuredClone(report);
    invalidHmrComparison.measurements.hmr.normalized.results.noop.comparison.totalMedianRatio += 1;
    expect(() => assertSuiteRepositoryContract(invalidHmrComparison, start, start)).toThrow("HMR/normalized/bare/noop comparison does not match raw samples");

    const invalidBrowserComparison = structuredClone(report);
    invalidBrowserComparison.measurements.browser.results.normalized.comparison.comparable = false;
    expect(() => assertSuiteRepositoryContract(invalidBrowserComparison, start, start)).toThrow("browser/normalized comparison does not match raw samples");

    const invalidBrowserGeometry = structuredClone(report);
    invalidBrowserGeometry.measurements.browser.results.defaults.geometryFingerprints.teacss = "tampered";
    expect(() => assertSuiteRepositoryContract(invalidBrowserGeometry, start, start)).toThrow("reported geometry evidence does not match raw samples");

    const incompleteTelemetry = structuredClone(report);
    incompleteTelemetry.measurements.vite.localPreset.nativeLiteral.protocol.presetTransformDiskCache.defaults.transformTelemetry.warmups.pop();
    expect(() => assertSuiteRepositoryContract(incompleteTelemetry, start, start)).toThrow("telemetry counts must match warmupRuns and measuredRuns");

    const mismatchedSampleTelemetry = structuredClone(report);
    mismatchedSampleTelemetry.measurements.vite.localPreset.nativeLiteral.results.normalized.samples.teacss[0].presetTransformTelemetry.cacheAccess = "different";
    expect(() => assertSuiteRepositoryContract(mismatchedSampleTelemetry, start, start)).toThrow("raw TeaCSS sample telemetry does not match measured cache evidence");

    const mismatchedValidationTelemetry = structuredClone(report);
    mismatchedValidationTelemetry.measurements.vite.localPreset.nativeLiteral.results.defaults.validation.teacss.presetTransformTelemetry.transformHookWrites = 0;
    expect(() => assertSuiteRepositoryContract(mismatchedValidationTelemetry, start, start)).toThrow("validation telemetry does not match the cache prime evidence");

    const quickReport = createAggregateReport({ quick: true, start });
    expect(assertSuiteRepositoryContract(quickReport, start, start).citable).toEqual(false);

    const bunRunnerReport = createAggregateReport({ runnerRuntimeName: "bun", start });
    expect(assertSuiteRepositoryContract(bunRunnerReport, start, start).citable).toEqual(false);

    const bunChildReport = createAggregateReport({ childRuntimeName: "bun", start });
    expect(assertSuiteRepositoryContract(bunChildReport, start, start).citable).toEqual(false);

    const mismatchedNodeAlias = createAggregateReport({ start });
    mismatchedNodeAlias.measurements.browser.environment.nodeBinary = "/bin/different-node";
    expect(assertSuiteRepositoryContract(mismatchedNodeAlias, start, start).citable).toEqual(false);

    report.benchmark = "wrong-suite";
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("aggregate benchmark identity");
    report.benchmark = "teacss-tailwind-benchmark-suite";

    report.validation.status = "failed";
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("correctness validation");
    report.validation.status = "passed";

    report.protocol.presetLoadingParity.vite.nativeLiteral.sourceSha256ByMode.defaults = "9".repeat(64);
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("does not match child reports");
    report.protocol.presetLoadingParity.vite.nativeLiteral.sourceSha256ByMode.defaults = VITE_PRESET_SHA256;

    report.measurements.vite.localPreset.nativeLiteral.teacssPresets.defaults.sourceSha256 = "9".repeat(64);
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("preset-loading parity validation failed");
    report.measurements.vite.localPreset.nativeLiteral.teacssPresets.defaults.sourceSha256 = VITE_PRESET_SHA256;

    report.measurements.vite.localPreset.nativeLiteral.protocol.presetTransformDiskCache.defaults.cacheEntriesBeforePreparation = 1;
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("preset-transform disk-cache validation failed");
    report.measurements.vite.localPreset.nativeLiteral.protocol.presetTransformDiskCache.defaults.cacheEntriesBeforePreparation = 0;

    report.measurements.hmr.localPreset.normalized.results.config.samples.teacss[0].finalValidation = {};
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("final validation");
    report.measurements.hmr.localPreset.normalized.results.config.samples.teacss[0].finalValidation = fixtureValidation();

    report.measurements.vite.semanticDirect.teacssPresets.defaults.loading = "local-preset";
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("Vite semantic report/defaults must use bare-package-preset");
    report.measurements.vite.semanticDirect.teacssPresets.defaults.loading = "bare-package-preset";

    report.measurements.browser.teacssPresets.normalized.sourceSha256 = "invalid";
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("browser/normalized is missing a preset source hash");
    report.measurements.browser.teacssPresets.normalized.sourceSha256 = VITE_PRESET_SHA256;

    report.measurements.vite.semanticDirect.teacssPresets.normalized.sourceSha256 = "8".repeat(64);
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("semantic-direct preset metadata does not match native-literal");
    report.measurements.vite.semanticDirect.teacssPresets.normalized.sourceSha256 = VITE_PRESET_SHA256;

    report.measurements.browser.teacssPresets.defaults.sourceSha256 = "8".repeat(64);
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("browser preset metadata does not match native-literal");
    report.measurements.browser.teacssPresets.defaults.sourceSha256 = VITE_PRESET_SHA256;

    report.measurements.vite.nativeLiteral.scenario = "semantic-direct";
    report.measurements.vite.localPreset.nativeLiteral.scenario = "semantic-direct";
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("Vite native report must use scenario native-literal");
    report.measurements.vite.nativeLiteral.scenario = "native-literal";
    report.measurements.vite.localPreset.nativeLiteral.scenario = "native-literal";

    report.measurements.vite.semanticDirect.scenario = "native-literal";
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("Vite semantic report must use scenario semantic-direct");
    report.measurements.vite.semanticDirect.scenario = "semantic-direct";

    report.measurements.browser.scenario = "semantic-direct";
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("browser report must use scenario native-literal");
    report.measurements.browser.scenario = "native-literal";

    report.protocol.build.completedBeforeMeasurements = false;
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("build provenance");
    report.protocol.build.completedBeforeMeasurements = true;

    const presetLoadingParity = report.protocol.presetLoadingParity;
    delete report.protocol.presetLoadingParity;
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("preset-loading parity");
    report.protocol.presetLoadingParity = presetLoadingParity;

    report.measurements.browser.environment = { ...environment, dependencyArtifactsSha256: "c".repeat(64) };
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("dependency provenance");
    report.measurements.browser.environment = environment;

    report.measurements.hmr.normalized.environment = { ...environment, gitCommit: "different" };
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("does not match");
    report.measurements.hmr.normalized.environment = environment;

    report.measurements.vite.localPreset.nativeLiteral.environment = { ...environment, gitCommit: "different-local" };
    expect(() => assertSuiteRepositoryContract(report, start, start)).toThrow("does not match");
  });

  it("rejects small or non-frozen citable corpora even when their manifests are internally consistent", () => {
    const start = createRepositoryState({ commit: "abc123" });
    const smallSemantic = createAggregateReport({ start });
    smallSemantic.measurements.vite.semanticDirect.corpus = { fileCount: 1, occurrenceCount: 2, sha256: "1".repeat(64), uniqueCount: 2 };
    expect(() => assertSuiteRepositoryContract(smallSemantic, start, start)).toThrow("semantic-direct corpus");

    const wrongNativeHash = createAggregateReport({ start });
    wrongNativeHash.measurements.browser.corpus.sha256 = "2".repeat(64);
    expect(() => assertSuiteRepositoryContract(wrongNativeHash, start, start)).toThrow("native-literal corpus");

    const missingSemanticSource = createAggregateReport({ start });
    delete missingSemanticSource.measurements.vite.semanticDirect.corpus.sourceSha256;
    expect(() => assertSuiteRepositoryContract(missingSemanticSource, start, start)).toThrow("semantic-direct corpus");
  });

  it("rejects stable but incorrect Vite output and swapped raw sample identities", () => {
    const start = createRepositoryState({ commit: "abc123" });
    const wrongOutput = createAggregateReport({ start });
    const wrongResult = wrongOutput.measurements.vite.semanticDirect.results.defaults;
    wrongResult.samples.tailwind = wrongResult.samples.tailwind.map((sample) => ({ ...sample, output: { ...sample.output, sha256: "3".repeat(64) } }));
    wrongResult.summary.tailwind = summarizeBuildSamples(wrongResult.samples.tailwind);
    wrongResult.comparison = compareBuildSummaries(wrongResult.summary);
    expect(() => assertSuiteRepositoryContract(wrongOutput, start, start)).toThrow("does not match correctness validation");

    const swappedSide = createAggregateReport({ start });
    swappedSide.measurements.vite.nativeLiteral.results.normalized.samples.tailwind[0].side = "teacss";
    expect(() => assertSuiteRepositoryContract(swappedSide, start, start)).toThrow("raw sample identity");

    const swappedMode = createAggregateReport({ start });
    swappedMode.measurements.vite.nativeLiteral.results.defaults.samples.teacss[0].mode = "normalized";
    expect(() => assertSuiteRepositoryContract(swappedMode, start, start)).toThrow("raw sample identity");
  });

  it("rejects missing or tampered generated fixture source evidence", () => {
    const start = createRepositoryState({ commit: "abc123" });
    const missingFixtureSources = createAggregateReport({ start });
    delete missingFixtureSources.measurements.vite.nativeLiteral.fixtureSources;
    expect(() => assertSuiteRepositoryContract(missingFixtureSources, start, start)).toThrow("fixture source audits");

    const tamperedFixtureSources = createAggregateReport({ start });
    tamperedFixtureSources.measurements.vite.semanticDirect.fixtureSources.defaults.teacss.sha256 = "9".repeat(64);
    expect(() => assertSuiteRepositoryContract(tamperedFixtureSources, start, start)).toThrow("fixture source audits");
  });

  it("rejects missing browser metrics, page identity, and correctness validation", () => {
    const start = createRepositoryState({ commit: "abc123" });
    const missingMetrics = createAggregateReport({ start });
    const metricsResult = missingMetrics.measurements.browser.results.defaults;
    metricsResult.samples.tailwind = metricsResult.samples.tailwind.map((sample) => ({ ...sample, metrics: Object.fromEntries(Object.entries(sample.metrics).filter(([name]) => name !== "nodes")) }));
    metricsResult.samples.teacss = metricsResult.samples.teacss.map((sample) => ({ ...sample, metrics: Object.fromEntries(Object.entries(sample.metrics).filter(([name]) => name !== "nodes")) }));
    metricsResult.summary = { tailwind: summarizeBrowserSamples(metricsResult.samples.tailwind), teacss: summarizeBrowserSamples(metricsResult.samples.teacss) };
    metricsResult.comparison = createBrowserComparison({ geometryFingerprints: metricsResult.geometryFingerprints, summary: metricsResult.summary, unclassedGeometryFingerprints: metricsResult.unclassedGeometryFingerprints });
    expect(() => assertSuiteRepositoryContract(missingMetrics, start, start)).toThrow("browser metrics");

    const missingIdentity = createAggregateReport({ start });
    delete missingIdentity.measurements.browser.results.defaults.samples.teacss[0].identity.nodeCount;
    expect(() => assertSuiteRepositoryContract(missingIdentity, start, start)).toThrow("page contract");

    const missingValidation = createAggregateReport({ start });
    delete missingValidation.measurements.browser.results.normalized.validation;
    expect(() => assertSuiteRepositoryContract(missingValidation, start, start)).toThrow("validation");
  });

  it("rejects missing HMR validation, update policy evidence, and raw identity", () => {
    const start = createRepositoryState({ commit: "abc123" });
    const missingValidation = createAggregateReport({ start });
    delete missingValidation.measurements.hmr.defaults.results.noop.samples.tailwind[0].initialValidation;
    expect(() => assertSuiteRepositoryContract(missingValidation, start, start)).toThrow("initial validation");

    const missingPolicy = createAggregateReport({ start });
    delete missingPolicy.measurements.hmr.normalized.results["delete-token"].samples.teacss[0].cssCompactionExpected;
    expect(() => assertSuiteRepositoryContract(missingPolicy, start, start)).toThrow("CSS compaction policy");

    const swappedScenario = createAggregateReport({ start });
    swappedScenario.measurements.hmr.defaults.results.noop.samples.teacss[0].scenario = "new-token";
    expect(() => assertSuiteRepositoryContract(swappedScenario, start, start)).toThrow("raw sample identity");
  });

  it("rejects deleted fresh-process, fresh-server, and fresh-browser-context protocols", () => {
    const start = createRepositoryState({ commit: "abc123" });
    const missingViteProcess = createAggregateReport({ start });
    delete missingViteProcess.measurements.vite.nativeLiteral.protocol.process;
    expect(() => assertSuiteRepositoryContract(missingViteProcess, start, start)).toThrow("fresh process protocol");

    const missingHmrServer = createAggregateReport({ start });
    delete missingHmrServer.measurements.hmr.defaults.protocol.server;
    expect(() => assertSuiteRepositoryContract(missingHmrServer, start, start)).toThrow("fresh server protocol");

    const missingBrowserContext = createAggregateReport({ start });
    delete missingBrowserContext.measurements.browser.protocol.context;
    expect(() => assertSuiteRepositoryContract(missingBrowserContext, start, start)).toThrow("browser timing protocol");
  });
});
