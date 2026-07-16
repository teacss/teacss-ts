import { describe, expect, it } from "bun:test";
import { assertBuildOutputMatchesValidation, compareBuildSummaries, loadScenarioCorpus, summarizeBuildSamples } from "./vite-bench.mjs";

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
});
