import { describe, expect, it } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertBuildOutputMatchesValidation, assertViteBuildSampleIdentity, assertVitePresetTransformTelemetry, compareBuildSummaries, createViteFreshProcessProtocol, DEFAULT_VITE_PRESET_LOADING, loadScenarioCorpus, summarizeBuildSamples } from "./vite-bench.mjs";

function sample({ cssBytes, maxRssKiB, outputSha256 = "stable", systemCpuMs, userCpuMs, wallMs }) {
  return {
    memory: { maxRssKiB },
    output: {
      sha256: outputSha256,
      byType: {
        css: { brotliBytes: cssBytes / 4, gzipBytes: cssBytes / 2, rawBytes: cssBytes },
        js: { rawBytes: 100 },
      },
      css: { classSelectorCount: 2, declarationCount: 2, ruleCount: 2 },
      total: { rawBytes: cssBytes + 100 },
    },
    timing: { systemCpuMs, userCpuMs, wallMs },
  };
}

describe("Vite build benchmark reporting", () => {
  it("uses the bare-package preset as the primary Vite workload", () => {
    expect(DEFAULT_VITE_PRESET_LOADING).toEqual("bare-package-preset");
  });

  it("uses the frozen diverse semantic corpus only for the semantic-direct scenario", async () => {
    const corpus = await loadScenarioCorpus("semantic-direct");

    expect(corpus.manifest.sourceId).toEqual("semantic-direct-v1");
    expect(corpus.manifest.uniqueCount).toEqual(1_000);
    expect(corpus.files.length).toEqual(100);
    expect(corpus.files.flat().length).toEqual(50_000);
  });

  it("uses native utility families for the default application workload", async () => {
    const corpus = await loadScenarioCorpus("native-literal");

    expect(corpus.manifest.sourceId).toEqual(undefined);
    expect(corpus.manifest.uniqueCount).toEqual(1_000);
    expect(corpus.files.flat()[0]).toEqual({ declaration: "padding:1px", tailwind: "p-[1px]", tea: "p:[1px]" });
    expect(corpus.files.flat().length).toEqual(50_000);
  });

  it("loads the representative application workload with its frozen frequency model", async () => {
    const corpus = await loadScenarioCorpus("representative-app");

    expect(corpus.manifest.sourceId).toEqual("representative-direct-v1");
    expect(corpus.manifest.distribution.id).toEqual("observed-repo-direct-v1");
    expect(corpus.manifest.distribution.calibrationId).toEqual("representative-observed-v1");
    expect(corpus.manifest.distribution.calibrationSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(corpus.manifest.distribution.model).toEqual("baseline-one-capped-hamilton-v1");
    expect(corpus.manifest.sourceSha256).toEqual(corpus.manifest.pairsSha256);
    expect(corpus.manifest.distribution.observedSelectedTokens).toEqual(996);
    expect(corpus.manifest.distribution.familyOccurrences.layout).toEqual(7_929);
    expect(corpus.manifest.distribution.familyOccurrences.longTail).toEqual(12_468);
    expect(corpus.files.length).toEqual(100);
    expect(corpus.files.flat().length).toEqual(50_000);
  });

  it("validates frozen representative evidence before materializing the timed workload", async () => {
    const directory = await mkdtemp(join(tmpdir(), "teacss-vite-representative-validation-"));
    try {
      await expect(
        loadScenarioCorpus("representative-app", {
          calibrationPath: join(directory, "missing-calibration.json"),
          manifestPath: join(directory, "missing-pairs.json"),
        }),
      ).rejects.toThrow("calibration manifest is missing");
    } finally {
      await rm(directory, { force: true, recursive: true });
    }
  });

  it("summarizes timing, memory, and emitted output from raw samples", () => {
    const summary = summarizeBuildSamples([sample({ cssBytes: 200, maxRssKiB: 1_000, systemCpuMs: 2, userCpuMs: 8, wallMs: 10 }), sample({ cssBytes: 220, maxRssKiB: 1_200, systemCpuMs: 4, userCpuMs: 16, wallMs: 20 })]);

    expect(summary.buildWallMs.median).toEqual(15);
    expect(summary.cpuMs.median).toEqual(15);
    expect(summary.maxRssKiB.median).toEqual(1_100);
    expect(summary.cssRawBytes.median).toEqual(210);
    expect(summary.cssGzipBytes.median).toEqual(105);
    expect(summary.cssBrotliBytes.median).toEqual(52.5);
    expect(summary.jsRawBytes.median).toEqual(100);
    expect(summary.totalRawBytes.median).toEqual(310);
  });

  it("requires exact index, side, and mode identity on every scheduled raw sample", () => {
    const measured = { ...sample({ cssBytes: 200, maxRssKiB: 1_000, systemCpuMs: 2, userCpuMs: 8, wallMs: 10 }), index: 1, mode: "normalized", side: "teacss" };

    expect(assertViteBuildSampleIdentity(measured, { index: 1, mode: "normalized", side: "teacss" })).toEqual(measured);
    expect(() => assertViteBuildSampleIdentity({ ...measured, index: 0 }, { index: 1, mode: "normalized", side: "teacss" })).toThrow("index");
    expect(() => assertViteBuildSampleIdentity({ ...measured, side: "tailwind" }, { index: 1, mode: "normalized", side: "teacss" })).toThrow("side");
    expect(() => assertViteBuildSampleIdentity({ ...measured, mode: "defaults" }, { index: 1, mode: "normalized", side: "teacss" })).toThrow("mode");
  });

  it("derives the fresh-process protocol from the actual executable runtime", () => {
    expect(createViteFreshProcessProtocol({ executable: "/bin/node", name: "node", version: "v24.9.0" })).toEqual("fresh-node-process-per-sample");
    expect(createViteFreshProcessProtocol({ executable: "/bin/bun", name: "bun", nodeCompatibilityVersion: "v24.3.0", version: "1.3.14" })).toEqual("fresh-bun-process-per-sample");
    expect(() => createViteFreshProcessProtocol({ executable: "/bin/deno", name: "deno", version: "2.0.0" })).toThrow("runtime");
  });

  it("rejects non-deterministic output across measured build samples", () => {
    const first = sample({ cssBytes: 200, maxRssKiB: 1_000, outputSha256: "first", systemCpuMs: 2, userCpuMs: 8, wallMs: 10 });
    const second = sample({ cssBytes: 200, maxRssKiB: 1_000, outputSha256: "second", systemCpuMs: 2, userCpuMs: 8, wallMs: 10 });

    expect(() => summarizeBuildSamples([first, second])).toThrow("non-deterministic");
  });

  it("rejects stable timing output that differs from the correctness build", () => {
    const measured = sample({ cssBytes: 200, maxRssKiB: 1_000, outputSha256: "stable-but-wrong", systemCpuMs: 2, userCpuMs: 8, wallMs: 10 });

    expect(() => assertBuildOutputMatchesValidation(measured, { output: { sha256: "validated" } }, "teacss measured 1")).toThrow("correctness build");
    expect(assertBuildOutputMatchesValidation(measured, { output: { sha256: "stable-but-wrong" } }, "teacss measured 1")).toEqual(measured);
  });

  it("reports TeaCSS-to-Tailwind median ratios", () => {
    const tailwind = summarizeBuildSamples([sample({ cssBytes: 200, maxRssKiB: 1_000, systemCpuMs: 2, userCpuMs: 8, wallMs: 10 })]);
    const teacss = summarizeBuildSamples([sample({ cssBytes: 100, maxRssKiB: 2_000, systemCpuMs: 4, userCpuMs: 16, wallMs: 20 })]);

    expect(compareBuildSummaries({ tailwind, teacss })).toEqual({
      buildWallMs: 2,
      cpuMs: 2,
      cssBrotliBytes: 0.5,
      cssGzipBytes: 0.5,
      cssRawBytes: 0.5,
      maxRssKiB: 2,
    });
  });

  it("accepts only an observed cold prime followed by a cardinality-stable transform hit", () => {
    const cold = assertVitePresetTransformTelemetry({
      cacheEntriesAfter: 1,
      cacheEntriesBefore: 0,
      expectedCacheEntries: 1,
      label: "validation prime",
      result: { presetTransformTelemetry: { mechanism: "error-prepare-stack-trace-write-observer", scope: "timed-vite-build", setupAndTeardown: "outside-build-timing", transformHookWrites: 2 } },
      state: "empty-cold",
    });
    const warm = assertVitePresetTransformTelemetry({
      cacheEntriesAfter: 1,
      cacheEntriesBefore: 1,
      expectedCacheEntries: 1,
      label: "measured 1",
      result: { presetTransformTelemetry: { mechanism: "error-prepare-stack-trace-write-observer", scope: "timed-vite-build", setupAndTeardown: "outside-build-timing", transformHookWrites: 0 } },
      state: "warm-prime",
    });

    expect(cold.cacheAccess).toEqual("transform-miss-populated-disk-cache");
    expect(warm.cacheAccess).toEqual("disk-cache-transform-hit");
  });

  it("rejects a transform miss or cache-cardinality change in a warm-prime Vite child", () => {
    const input = {
      cacheEntriesAfter: 1,
      cacheEntriesBefore: 1,
      expectedCacheEntries: 1,
      label: "measured 1",
      result: { presetTransformTelemetry: { mechanism: "error-prepare-stack-trace-write-observer", scope: "timed-vite-build", setupAndTeardown: "outside-build-timing", transformHookWrites: 0 } },
      state: "warm-prime",
    };

    expect(() => assertVitePresetTransformTelemetry({ ...input, result: { presetTransformTelemetry: { ...input.result.presetTransformTelemetry, transformHookWrites: 2 } } })).toThrow("must not transform");
    expect(() => assertVitePresetTransformTelemetry({ ...input, cacheEntriesAfter: 2 })).toThrow("cache entry count changed");
    expect(() => assertVitePresetTransformTelemetry({ ...input, result: {} })).toThrow("missing preset-transform telemetry");
  });
});
