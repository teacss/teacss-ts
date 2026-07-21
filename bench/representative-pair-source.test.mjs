import { afterEach, beforeAll, describe, expect, it } from "bun:test";
import { existsSync } from "node:fs";
import { copyFile, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DEFAULT_REPRESENTATIVE_CALIBRATION_PATH, loadRepresentativeCalibrationManifest } from "./representative-calibration.mjs";
import {
  assertRepresentativePairSourceManifest,
  buildRepresentativePairSourceManifest,
  DEFAULT_REPRESENTATIVE_PAIR_SOURCE_PATH,
  isEligibleRepresentativeRow,
  loadRepresentativePairSourceManifest,
  loadValidatedRepresentativePairSourceManifest,
  selectRepresentativePairs,
  serializeRepresentativePairSourceManifest,
  syncRepresentativePairSourceManifest,
} from "./representative-pair-source.mjs";
import { hashSemanticPairs, isSingleSemanticDeclaration, tailwindArbitraryProperty } from "./semantic-corpus.mjs";

let manifest;
let observation;
let temporaryRoot;

beforeAll(async () => {
  observation = await loadRepresentativeCalibrationManifest();
  manifest = await buildRepresentativePairSourceManifest({ observation });
});

afterEach(async () => {
  if (temporaryRoot) await rm(temporaryRoot, { force: true, recursive: true });
  temporaryRoot = undefined;
});

describe("representative direct benchmark pair source", () => {
  it("freezes exactly 1,000 unique declaration-equivalent pairs", () => {
    expect(manifest.schemaVersion).toEqual(1);
    expect(manifest.id).toEqual("representative-direct-v1");
    expect(manifest.statistics.pairs).toEqual(1_000);
    expect(manifest.pairs.length).toEqual(1_000);
    expect(new Set(manifest.pairs.map((pair) => pair.tea)).size).toEqual(1_000);
    expect(new Set(manifest.pairs.map((pair) => pair.tailwind)).size).toEqual(1_000);
    expect(new Set(manifest.pairs.map((pair) => pair.declaration)).size).toEqual(1_000);
    expect(manifest.pairs.filter((pair) => !isSingleSemanticDeclaration(`${pair.declaration};`))).toEqual([]);
    expect(manifest.pairs.filter((pair) => tailwindArbitraryProperty(`${pair.declaration};`) !== pair.tailwind)).toEqual([]);
  });

  it("uses one observed-prioritized coverage floor per page before the global remainder", () => {
    const buckets = [
      {
        category: "layouts",
        page: "display",
        rows: [
          { class: "d:block", css: "display:block;" },
          { class: "d:flex", css: "display:flex;" },
        ],
      },
      {
        category: "spacing",
        page: "padding",
        rows: [
          { class: "p:1x", css: "padding:var(--spacing-1x);" },
          { class: "p:0", css: "padding:0;" },
        ],
      },
    ];
    const selected = selectRepresentativePairs(buckets, {
      observedTokenCounts: new Map([
        ["d:flex", 10],
        ["p:0", 8],
        ["d:block", 2],
        ["p:1x", 1],
      ]),
      pairCount: 4,
      seed: "test-selection-v1",
    });

    expect(selected.coverageFloorPairs).toEqual(2);
    expect(
      selected.pairs
        .slice(0, 2)
        .map((pair) => pair.tea)
        .toSorted(),
    ).toEqual(["d:flex", "p:0"]);
    expect(selected.pairs[2].tea).toEqual("d:block");
    expect(selected.pairs.map((pair) => pair.tea).toSorted()).toEqual(["d:block", "d:flex", "p:0", "p:1x"]);
    expect(selected.pairs.some((pair) => Object.hasOwn(pair, "frequency"))).toEqual(false);
  });

  it("uses a seeded hash rank rather than source order for observed-count ties", () => {
    const rows = [
      { class: "d:block", css: "display:block;" },
      { class: "d:flex", css: "display:flex;" },
    ];
    const options = { observedTokenCounts: new Map(), pairCount: 1, seed: "test-selection-v1" };

    const forward = selectRepresentativePairs([{ category: "layouts", page: "display", rows }], options);
    const reversed = selectRepresentativePairs([{ category: "layouts", page: "display", rows: rows.toReversed() }], options);

    expect(forward.pairs).toEqual(reversed.pairs);

    const buckets = [
      { category: "layouts", page: "display", rows },
      { category: "spacing", page: "padding", rows: [{ class: "p:0", css: "padding:0;" }] },
    ];
    const orderedPages = selectRepresentativePairs(buckets, { ...options, pairCount: 2 });
    const reversedPages = selectRepresentativePairs(buckets.toReversed(), { ...options, pairCount: 2 });

    expect(orderedPages.pairs).toEqual(reversedPages.pairs);
  });

  it("allows stable single-declaration shorthand and mixed rows but rejects recipes", () => {
    expect(isEligibleRepresentativeRow("flexbox", { kind: "shorthand", tier: "stable" }, { class: "flex:1", css: "flex:1 1 0%;" })).toEqual(true);
    expect(isEligibleRepresentativeRow("overflows", { kind: "mixed", tier: "stable" }, { class: "text-overflow:ellipsis", css: "text-overflow:ellipsis;" })).toEqual(true);
    expect(isEligibleRepresentativeRow("overflows", { kind: "mixed", tier: "stable" }, { class: "text-overflow:truncate", css: "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;", kind: "recipe" })).toEqual(false);
  });

  it("freezes auditable source, selection, and pair hashes", () => {
    expect(manifest.source.metadata).toEqual("stories/_vocab/metadata.generated.json");
    expect(manifest.source.tables).toEqual("stories/_vocab/tables.generated/*.json");
    expect(manifest.source.tailwindVersion).toEqual("4.3.3");
    expect(manifest.source.selectionVersion).toEqual(1);
    expect(manifest.source.selectionSeed).toEqual("representative-direct-v1-selection-1");
    expect(manifest.source.calibrationId).toEqual("representative-observed-v1");
    expect(manifest.source.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(manifest.source.calibrationSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(manifest.pairsSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(hashSemanticPairs(manifest.pairs)).toEqual(manifest.pairsSha256);
    expect(manifest.statistics.coverageFloorPairs).toEqual(manifest.statistics.pages);
  });

  it("regenerates the committed manifest deterministically", async () => {
    const regenerated = await buildRepresentativePairSourceManifest();
    const frozen = await loadRepresentativePairSourceManifest();

    expect(serializeRepresentativePairSourceManifest(regenerated)).toEqual(await readFile(DEFAULT_REPRESENTATIVE_PAIR_SOURCE_PATH, "utf8"));
    expect(frozen).toEqual(regenerated);
    expect(assertRepresentativePairSourceManifest(regenerated)).toEqual(regenerated);
  });

  it("does not create a missing manifest unless write mode is explicit", async () => {
    temporaryRoot = await mkdtemp(join(tmpdir(), "teacss-representative-pair-source-"));
    const manifestPath = join(temporaryRoot, "representative-direct-v1.json");

    await expect(syncRepresentativePairSourceManifest({ manifestPath, observation })).rejects.toThrow("Run with --write");
    expect(existsSync(manifestPath)).toEqual(false);

    const written = await syncRepresentativePairSourceManifest({ manifestPath, observation, write: true });
    expect(existsSync(manifestPath)).toEqual(true);
    expect(written.manifest.statistics.pairs).toEqual(1_000);

    const validated = await syncRepresentativePairSourceManifest({ manifestPath, observation });
    expect(validated.mode).toEqual("validate");
  });

  it("fails closed on stale calibration or pair evidence before a benchmark run", async () => {
    temporaryRoot = await mkdtemp(join(tmpdir(), "teacss-representative-validation-"));
    const calibrationPath = join(temporaryRoot, "representative-observed-v1.json");
    const manifestPath = join(temporaryRoot, "representative-direct-v1.json");
    await copyFile(DEFAULT_REPRESENTATIVE_CALIBRATION_PATH, calibrationPath);
    await copyFile(DEFAULT_REPRESENTATIVE_PAIR_SOURCE_PATH, manifestPath);

    const validated = await loadValidatedRepresentativePairSourceManifest({ calibrationPath, manifestPath });
    expect(validated.pairsSha256).toEqual(manifest.pairsSha256);

    await writeFile(calibrationPath, "{}\n");
    await expect(loadValidatedRepresentativePairSourceManifest({ calibrationPath, manifestPath })).rejects.toThrow("calibration manifest is stale");

    await copyFile(DEFAULT_REPRESENTATIVE_CALIBRATION_PATH, calibrationPath);
    await writeFile(manifestPath, "{}\n");
    await expect(loadValidatedRepresentativePairSourceManifest({ calibrationPath, manifestPath })).rejects.toThrow("pair source manifest is stale");
  });
});
