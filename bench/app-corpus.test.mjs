import { describe, expect, it } from "bun:test";
import { APP_BENCHMARK_SCENARIOS, createAppCorpus, createAppCorpusFromPairs } from "./app-corpus.mjs";

describe("application benchmark corpus", () => {
  it("builds a deterministic semantic pair corpus with balanced files", () => {
    const corpus = createAppCorpus({ fileCount: 3, occurrenceCount: 10, uniqueCount: 4 });

    expect(corpus.pairs.length).toEqual(4);
    expect(corpus.files.map((file) => file.length)).toEqual([4, 3, 3]);
    expect(corpus.files.flat().map((pair) => pair.tailwind)).toEqual(["p-[1px]", "px-[1px]", "py-[1px]", "pt-[1px]", "p-[1px]", "px-[1px]", "py-[1px]", "pt-[1px]", "p-[1px]", "px-[1px]"]);
    expect(corpus.manifest).toEqual({
      fileCount: 3,
      occurrenceCount: 10,
      sha256: corpus.manifest.sha256,
      uniqueCount: 4,
    });
    expect(corpus.manifest.sha256.length).toEqual(64);
  });

  it("separates native-literal, semantic-direct, file-scale, and unique stress scenarios", () => {
    expect(APP_BENCHMARK_SCENARIOS["native-literal"]).toEqual({ fileCount: 100, occurrenceCount: 50_000, uniqueCount: 1_000 });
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

  it("rejects corpus shapes that cannot preserve their declared counts", () => {
    expect(() => createAppCorpus({ fileCount: 0, occurrenceCount: 10, uniqueCount: 4 })).toThrow();
    expect(() => createAppCorpus({ fileCount: 11, occurrenceCount: 10, uniqueCount: 4 })).toThrow();
    expect(() => createAppCorpus({ fileCount: 3, occurrenceCount: 3, uniqueCount: 4 })).toThrow();
  });
});
