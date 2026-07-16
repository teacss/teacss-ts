import { describe, expect, it } from "bun:test";
import { APP_BENCHMARK_SCENARIOS, createAppCorpus } from "./app-corpus.mjs";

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

  it("defines realistic, file-scale, and 50k unique stress scenarios", () => {
    expect(APP_BENCHMARK_SCENARIOS.real).toEqual({ fileCount: 100, occurrenceCount: 50_000, uniqueCount: 1_000 });
    expect(APP_BENCHMARK_SCENARIOS["unique-50k"]).toEqual({ fileCount: 100, occurrenceCount: 50_000, uniqueCount: 50_000 });
    expect(APP_BENCHMARK_SCENARIOS["files-1000"]).toEqual({ fileCount: 1_000, occurrenceCount: 50_000, uniqueCount: 1_000 });
  });

  it("rejects corpus shapes that cannot preserve their declared counts", () => {
    expect(() => createAppCorpus({ fileCount: 0, occurrenceCount: 10, uniqueCount: 4 })).toThrow();
    expect(() => createAppCorpus({ fileCount: 11, occurrenceCount: 10, uniqueCount: 4 })).toThrow();
    expect(() => createAppCorpus({ fileCount: 3, occurrenceCount: 3, uniqueCount: 4 })).toThrow();
  });
});
