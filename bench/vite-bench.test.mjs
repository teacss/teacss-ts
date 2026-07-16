import { describe, expect, it } from "bun:test";
import { compareBuildSummaries, loadScenarioCorpus, summarizeBuildSamples } from "./vite-bench.mjs";

function sample({ cssBytes, maxRssKiB, systemCpuMs, userCpuMs, wallMs }) {
  return {
    memory: { maxRssKiB },
    output: {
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
  it("uses the frozen diverse semantic corpus for the real-app scenario", async () => {
    const corpus = await loadScenarioCorpus("real");

    expect(corpus.manifest.sourceId).toEqual("semantic-direct-v1");
    expect(corpus.manifest.uniqueCount).toEqual(1_000);
    expect(corpus.files.length).toEqual(100);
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
