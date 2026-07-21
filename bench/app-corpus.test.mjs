import { describe, expect, it } from "bun:test";
import { APP_BENCHMARK_SCENARIOS, createAppCorpus, createAppCorpusFromOccurrences, createAppCorpusFromPairs } from "./app-corpus.mjs";

describe("application benchmark corpus", () => {
  it("builds a deterministic semantic pair corpus with balanced files", () => {
    const corpus = createAppCorpus({ fileCount: 3, occurrenceCount: 10, uniqueCount: 4 });

    expect(corpus.pairs.length).toEqual(4);
    expect(corpus.files.map((file) => file.length)).toEqual([4, 3, 3]);
    expect(corpus.files.flat().map((pair) => pair.tailwind)).toEqual(["p-[1px]", "px-[1px]", "py-[1px]", "pt-[1px]", "p-[1px]", "px-[1px]", "py-[1px]", "pt-[1px]", "p-[1px]", "px-[1px]"]);
    expect(corpus.manifest).toEqual({
      distribution: { id: "uniform-round-robin", version: 1 },
      fileCount: 3,
      layoutSha256: "b6f8d5d4ba0d7fd00dc848b032de24fdee2751186b336b7db0e2d41195aea113",
      occurrenceCount: 10,
      pairsSha256: "1f7487f2913965c8926c4d4e8b7ae98395414e5cf122b11ad976915a2e05642c",
      schemaVersion: 2,
      sha256: "85fb25613914389829efc3f84191cf94e171680538105855bfeacd7057829eb3",
      uniqueCount: 4,
    });
    expect(corpus.manifest.sha256.length).toEqual(64);
  });

  it("separates native-literal, representative, semantic-direct, file-scale, and unique stress scenarios", () => {
    expect(APP_BENCHMARK_SCENARIOS["native-literal"]).toEqual({ fileCount: 100, occurrenceCount: 50_000, uniqueCount: 1_000 });
    expect(APP_BENCHMARK_SCENARIOS["representative-app"]).toEqual({ fileCount: 100, occurrenceCount: 50_000, uniqueCount: 1_000 });
    expect(APP_BENCHMARK_SCENARIOS["semantic-direct"]).toEqual({ fileCount: 100, occurrenceCount: 50_000, uniqueCount: 1_000 });
    expect(APP_BENCHMARK_SCENARIOS["unique-50k"]).toEqual({ fileCount: 100, occurrenceCount: 50_000, uniqueCount: 50_000 });
    expect(APP_BENCHMARK_SCENARIOS["files-1000"]).toEqual({ fileCount: 1_000, occurrenceCount: 50_000, uniqueCount: 1_000 });
  });

  it("repeats a frozen semantic corpus without changing its pair identities", () => {
    const pairs = [
      { declaration: "display:block", tea: "d:block", tailwind: "[display:block]" },
      { declaration: "position:relative", tea: "position:relative", tailwind: "[position:relative]" },
    ];
    const corpus = createAppCorpusFromPairs({ fileCount: 2, occurrenceCount: 5, pairs, sourceId: "semantic-direct-v1", sourceSha256: "abc" });

    expect(corpus.pairs).toEqual(pairs);
    expect(corpus.files.flat().map((pair) => pair.tea)).toEqual(["d:block", "position:relative", "d:block", "position:relative", "d:block"]);
    expect(corpus.manifest.sourceId).toEqual("semantic-direct-v1");
    expect(corpus.manifest.sourceSha256).toEqual("abc");
    expect(corpus.manifest.uniqueCount).toEqual(2);
  });

  it("binds the manifest identity to occurrence order and file topology", () => {
    const pairs = [
      { declaration: "display:block", tea: "d:block", tailwind: "[display:block]" },
      { declaration: "position:relative", tea: "position:relative", tailwind: "[position:relative]" },
    ];
    const distribution = { id: "weighted-test", seed: 7, version: 1 };
    const grouped = createAppCorpusFromOccurrences({ distribution, fileCount: 2, occurrencePairIndexes: [0, 0, 1, 1], pairs });
    const interleaved = createAppCorpusFromOccurrences({ distribution, fileCount: 2, occurrencePairIndexes: [0, 1, 0, 1], pairs });

    expect(grouped.files.flat().map((pair) => pair.tea)).toEqual(["d:block", "d:block", "position:relative", "position:relative"]);
    expect(interleaved.files.flat().map((pair) => pair.tea)).toEqual(["d:block", "position:relative", "d:block", "position:relative"]);
    expect(grouped.manifest.pairsSha256).toEqual(interleaved.manifest.pairsSha256);
    expect(grouped.manifest.layoutSha256 === interleaved.manifest.layoutSha256).toEqual(false);
    expect(grouped.manifest.sha256 === interleaved.manifest.sha256).toEqual(false);
    expect(grouped.manifest.distribution).toEqual(distribution);
  });

  it("rejects occurrence layouts that omit or reference undeclared pairs", () => {
    const pairs = [
      { declaration: "display:block", tea: "d:block", tailwind: "[display:block]" },
      { declaration: "position:relative", tea: "position:relative", tailwind: "[position:relative]" },
    ];
    const distribution = { id: "weighted-test", version: 1 };

    expect(() => createAppCorpusFromOccurrences({ distribution, fileCount: 1, occurrencePairIndexes: [0, 0], pairs })).toThrow("every pair");
    expect(() => createAppCorpusFromOccurrences({ distribution, fileCount: 1, occurrencePairIndexes: [0, 2], pairs })).toThrow("pair index");
  });

  it("rejects corpus shapes that cannot preserve their declared counts", () => {
    expect(() => createAppCorpus({ fileCount: 0, occurrenceCount: 10, uniqueCount: 4 })).toThrow();
    expect(() => createAppCorpus({ fileCount: 11, occurrenceCount: 10, uniqueCount: 4 })).toThrow();
    expect(() => createAppCorpus({ fileCount: 3, occurrenceCount: 3, uniqueCount: 4 })).toThrow();
  });
});
