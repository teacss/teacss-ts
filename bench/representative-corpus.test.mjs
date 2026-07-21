import { describe, expect, it } from "bun:test";
import { allocateObservedFrequencies, createRepresentativeAppCorpus, REPRESENTATIVE_APP_CORPUS_CONTRACT, REPRESENTATIVE_APP_DISTRIBUTION } from "./representative-corpus.mjs";
import { loadRepresentativePairSourceManifest } from "./representative-pair-source.mjs";

function frequencyMap(corpus) {
  const frequencies = new Map();
  for (const pair of corpus.files.flat()) frequencies.set(pair.tea, (frequencies.get(pair.tea) ?? 0) + 1);
  return frequencies;
}

describe("representative application corpus", () => {
  it("apportions observed weights deterministically with a per-token bundle cap", () => {
    expect(allocateObservedFrequencies([100, 10, 1, 0], 16, 5)).toEqual([5, 5, 5, 1]);
    expect(allocateObservedFrequencies([1, 1, 1], 11, 11)).toEqual([4, 4, 3]);
    expect(() => allocateObservedFrequencies([0, 0], 2, 2)).toThrow("observed token weight");
    expect(() => allocateObservedFrequencies([0, 0], 3, 3)).toThrow("observed token weight");
  });

  it("derives frequencies from observed source counts while retaining breadth", async () => {
    const pairSource = await loadRepresentativePairSourceManifest();
    const corpus = createRepresentativeAppCorpus({ fileCount: 100, occurrenceCount: 50_000, pairs: pairSource.pairs, sourceSha256: pairSource.pairsSha256 });
    const frequencies = frequencyMap(corpus);

    expect(corpus.manifest.fileCount).toEqual(100);
    expect(corpus.manifest.occurrenceCount).toEqual(50_000);
    expect(corpus.manifest.uniqueCount).toEqual(1_000);
    expect(corpus.manifest.sourceId).toEqual("representative-direct-v1");
    expect(corpus.manifest.distribution.id).toEqual("observed-repo-direct-v1");
    expect(corpus.manifest.distribution.calibrationSha256).toEqual(pairSource.source.calibrationSha256);
    expect(corpus.manifest.sourceSha256).toEqual(pairSource.pairsSha256);
    expect(corpus.manifest.layoutSha256).toEqual(REPRESENTATIVE_APP_CORPUS_CONTRACT.layoutSha256);
    expect(corpus.manifest.sha256).toEqual(REPRESENTATIVE_APP_CORPUS_CONTRACT.sha256);
    expect(corpus.manifest.distribution.observedSelectedOccurrences).toEqual(6_222);
    expect(corpus.manifest.distribution.observedSelectedTokens).toEqual(996);
    expect(corpus.manifest.distribution.familyOccurrences).toEqual({ alignment: 3_092, backgrounds: 1_886, borders: 4_336, flexbox: 2_319, grid: 1_598, gutters: 2_630, layout: 7_929, longTail: 12_468, sizing: 3_263, spacing: 1_758, typography: 8_721 });
    expect(frequencies.get("d:grid")).toEqual(2_891);
    expect(frequencies.get("gap:2x")).toEqual(1_954);
    expect(Math.min(...frequencies.values())).toEqual(1);

    expect(() =>
      createRepresentativeAppCorpus({
        fileCount: 100,
        occurrenceCount: 50_000,
        pairs: pairSource.pairs.toReversed(),
        sourceSha256: pairSource.pairsSha256,
      }),
    ).toThrow("representative application corpus pairsSha256");
  });

  it("produces deterministic diverse class bundles without duplicate tokens", async () => {
    const pairSource = await loadRepresentativePairSourceManifest();
    const first = createRepresentativeAppCorpus({ fileCount: 100, occurrenceCount: 50_000, pairs: pairSource.pairs, sourceSha256: pairSource.pairsSha256 });
    const second = createRepresentativeAppCorpus({ fileCount: 100, occurrenceCount: 50_000, pairs: pairSource.pairs, sourceSha256: pairSource.pairsSha256 });
    const bundles = first.files.flatMap((file) => Array.from({ length: file.length / 10 }, (_, index) => file.slice(index * 10, index * 10 + 10).map((pair) => pair.tea)));

    expect(first.manifest).toEqual(second.manifest);
    expect(bundles.every((bundle) => new Set(bundle).size === bundle.length)).toEqual(true);
    expect(new Set(bundles.map((bundle) => bundle.join(" "))).size > 4_900).toEqual(true);
  });

  it("rejects caller-supplied metadata instead of describing a distribution the algorithm did not use", async () => {
    const pairSource = await loadRepresentativePairSourceManifest();

    expect(() =>
      createRepresentativeAppCorpus({
        distribution: { ...REPRESENTATIVE_APP_DISTRIBUTION, seed: 1 },
        fileCount: 100,
        occurrenceCount: 50_000,
        pairs: pairSource.pairs,
        sourceSha256: pairSource.pairsSha256,
      }),
    ).toThrow("representative application distribution is fixed");
  });
});
