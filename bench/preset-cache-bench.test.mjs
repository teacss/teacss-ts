import { describe, expect, it } from "bun:test";
import { assertPresetCacheBenchmarkReport, createPresetCacheRunSchedule, PRESET_CACHE_STATES } from "./preset-cache-bench.mjs";

function summary(values) {
  const sorted = values.toSorted((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return {
    count: sorted.length,
    max: sorted.at(-1),
    median: sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle],
    min: sorted[0],
    p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
    spread: sorted.at(-1) - sorted[0],
  };
}

function sample({ cacheEntriesAfter, index, processWallMs, resolveMs, transformHookWrites }) {
  return { cacheEntriesAfter, index, presetName: "preset-cache-benchmark", processWallMs, resolveMs, transformHookWrites };
}

function validReport() {
  const disabled = [sample({ cacheEntriesAfter: 0, index: 0, processWallMs: 30, resolveMs: 10, transformHookWrites: 2 }), sample({ cacheEntriesAfter: 0, index: 1, processWallMs: 40, resolveMs: 20, transformHookWrites: 2 })];
  const cold = [sample({ cacheEntriesAfter: 2, index: 0, processWallMs: 25, resolveMs: 8, transformHookWrites: 2 }), sample({ cacheEntriesAfter: 2, index: 1, processWallMs: 35, resolveMs: 12, transformHookWrites: 2 })];
  const warm = [sample({ cacheEntriesAfter: 2, index: 0, processWallMs: 20, resolveMs: 4, transformHookWrites: 0 }), sample({ cacheEntriesAfter: 2, index: 1, processWallMs: 22, resolveMs: 6, transformHookWrites: 0 })];
  const summarize = (samples) => ({ processWallMs: summary(samples.map((entry) => entry.processWallMs)), resolveMs: summary(samples.map((entry) => entry.resolveMs)) });
  return {
    benchmark: "teacss-preset-transform-disk-cache",
    environment: {
      node: "v22.17.0",
      nodeBinary: "/usr/local/bin/node",
      runtime: { executable: "/usr/local/bin/node", name: "node", version: "v22.17.0" },
    },
    fixture: { fileCount: 2, presetLoading: "local-preset", sourceSha256: "a".repeat(64) },
    protocol: {
      aggregation: "per-state-only",
      measuredRuns: 2,
      process: "fresh-node-process-per-sample",
      states: {
        disabled: { cache: "disabled", preparation: "clear-before-every-sample" },
        "empty-cold": { cache: "enabled", preparation: "clear-before-every-sample" },
        "warm-prime": { cache: "enabled", preparation: "dedicated-prime-before-warmups" },
      },
      warmupRuns: 1,
    },
    results: {
      disabled: { cacheState: "disabled", expectedCacheEntries: 0, samples: disabled, summary: summarize(disabled), warmups: [sample({ cacheEntriesAfter: 0, index: 0, processWallMs: 31, resolveMs: 11, transformHookWrites: 2 })] },
      "empty-cold": { cacheState: "empty-cold", expectedCacheEntries: 2, samples: cold, summary: summarize(cold), warmups: [sample({ cacheEntriesAfter: 2, index: 0, processWallMs: 26, resolveMs: 9, transformHookWrites: 2 })] },
      "warm-prime": {
        cacheState: "warm-prime",
        expectedCacheEntries: 2,
        prime: sample({ cacheEntriesAfter: 2, index: 0, processWallMs: 28, resolveMs: 9, transformHookWrites: 2 }),
        samples: warm,
        summary: summarize(warm),
        warmups: [sample({ cacheEntriesAfter: 2, index: 0, processWallMs: 21, resolveMs: 5, transformHookWrites: 0 })],
      },
    },
    schemaVersion: 1,
    timestamp: "2026-07-17T00:00:00.000Z",
  };
}

describe("preset transform disk-cache benchmark protocol", () => {
  it("rotates all cache states without combining them", () => {
    expect(PRESET_CACHE_STATES).toEqual(["disabled", "empty-cold", "warm-prime"]);
    expect(createPresetCacheRunSchedule({ measuredRuns: 2, warmupRuns: 2 })).toEqual([
      { index: 0, order: ["disabled", "empty-cold", "warm-prime"], phase: "warmup" },
      { index: 1, order: ["empty-cold", "warm-prime", "disabled"], phase: "warmup" },
      { index: 0, order: ["warm-prime", "disabled", "empty-cold"], phase: "measured" },
      { index: 1, order: ["disabled", "empty-cold", "warm-prime"], phase: "measured" },
    ]);
  });

  it("accepts separate disabled, empty-cold, and warm-prime raw reports", () => {
    expect(assertPresetCacheBenchmarkReport(validReport())).toEqual(true);
  });

  it("accepts Bun only when the environment and process protocol say Bun", () => {
    const report = validReport();
    report.environment = {
      bun: "1.3.0",
      bunBinary: "/usr/local/bin/bun",
      runtime: { executable: "/usr/local/bin/bun", name: "bun", nodeCompatibilityVersion: "v24.3.0", version: "1.3.0" },
    };
    report.protocol.process = "fresh-bun-process-per-sample";

    expect(assertPresetCacheBenchmarkReport(report)).toEqual(true);
  });

  it("rejects runtime labels that disagree with the executable protocol", () => {
    const report = validReport();
    report.protocol.process = "fresh-bun-process-per-sample";
    expect(() => assertPresetCacheBenchmarkReport(report)).toThrow("runtime process protocol");

    const disguisedBun = validReport();
    disguisedBun.environment.bun = "1.3.0";
    expect(() => assertPresetCacheBenchmarkReport(disguisedBun)).toThrow("Node environment");
  });

  it("rejects every undeclared top-level aggregate or extension field", () => {
    const report = validReport();
    report.speedup = 1.5;
    expect(() => assertPresetCacheBenchmarkReport(report)).toThrow("top-level schema");
  });

  it("rejects undeclared fields nested inside a cache-state result", () => {
    const report = validReport();
    report.results.disabled.speedup = 1.5;
    expect(() => assertPresetCacheBenchmarkReport(report)).toThrow("disabled result schema");
  });

  it("rejects an implicit warm hit labelled as empty-cold", () => {
    const report = validReport();
    report.results["empty-cold"].samples[0].transformHookWrites = 0;
    expect(() => assertPresetCacheBenchmarkReport(report)).toThrow("empty-cold sample must transform");
  });

  it("rejects a transform miss labelled as warm-prime", () => {
    const report = validReport();
    report.results["warm-prime"].samples[0].transformHookWrites = 2;
    expect(() => assertPresetCacheBenchmarkReport(report)).toThrow("warm-prime sample must hit");
  });

  it("rejects missing raw samples and cross-state aggregates", () => {
    const truncated = validReport();
    truncated.results.disabled.samples.pop();
    expect(() => assertPresetCacheBenchmarkReport(truncated)).toThrow("measured sample count");

    const combined = validReport();
    combined.summary = { resolveMs: summary([1, 2, 3]) };
    expect(() => assertPresetCacheBenchmarkReport(combined)).toThrow("cross-state aggregate");
  });

  it("recomputes every per-state summary from raw samples", () => {
    const report = validReport();
    report.results.disabled.summary.resolveMs.median = 999;
    expect(() => assertPresetCacheBenchmarkReport(report)).toThrow("summary does not match raw samples");
  });

  it("fully validates the dedicated prime and cache cardinality", () => {
    const invalidPrime = validReport();
    invalidPrime.results["warm-prime"].prime.processWallMs = 1;
    expect(() => assertPresetCacheBenchmarkReport(invalidPrime)).toThrow("shorter than resolve time");

    const collided = validReport();
    collided.results["empty-cold"].samples[0].cacheEntriesAfter = 1;
    expect(() => assertPresetCacheBenchmarkReport(collided)).toThrow("cache entry count does not match state");
  });
});
