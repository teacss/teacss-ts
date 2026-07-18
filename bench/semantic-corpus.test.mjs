import { afterEach, beforeAll, describe, expect, it } from "bun:test";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertSemanticCorpusManifest, buildSemanticCorpusManifest, DEFAULT_SEMANTIC_CORPUS_PATH, hashSemanticPairs, loadSemanticCorpusManifest, serializeSemanticCorpusManifest, syncSemanticCorpusManifest } from "./semantic-corpus.mjs";

let manifest;
let temporaryRoot;

beforeAll(async () => {
  manifest = await loadSemanticCorpusManifest();
});

afterEach(async () => {
  if (temporaryRoot) await rm(temporaryRoot, { force: true, recursive: true });
  temporaryRoot = undefined;
});

describe("semantic direct benchmark corpus", () => {
  it("freezes the expected coverage counts", () => {
    expect(manifest.schemaVersion).toEqual(1);
    expect(manifest.id).toEqual("semantic-direct-v1");
    expect(manifest.statistics).toEqual({ categories: 34, eligible: 8_653, pages: 333, pairs: 1_000 });
    expect(manifest.pairs.length).toEqual(1_000);
    expect(new Set(manifest.pairs.map((pair) => pair.category)).size).toEqual(34);
    expect(new Set(manifest.pairs.map((pair) => `${pair.category}/${pair.page}`)).size).toEqual(333);
  });

  it("freezes auditable source and pair hashes", () => {
    expect(manifest.source.metadata).toEqual("stories/_vocab/metadata.generated.json");
    expect(manifest.source.tables).toEqual("stories/_vocab/tables.generated/*.json");
    expect(manifest.source.tailwindVersion).toEqual("4.3.2");
    expect(manifest.source.selectionVersion).toEqual(1);
    expect(manifest.source.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(manifest.pairsSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(hashSemanticPairs(manifest.pairs)).toEqual(manifest.pairsSha256);
  });

  it("keeps every TeaCSS token, Tailwind candidate, and declaration unique", () => {
    expect(new Set(manifest.pairs.map((pair) => pair.tea)).size).toEqual(1_000);
    expect(new Set(manifest.pairs.map((pair) => pair.tailwind)).size).toEqual(1_000);
    expect(new Set(manifest.pairs.map((pair) => pair.declaration)).size).toEqual(1_000);
  });

  it("preserves a static single-quoted declaration without unsafe attribute quotes", () => {
    expect(manifest.pairs.find((pair) => pair.tea === "string-set:[chapter_'_'counter(chapter)]")).toEqual({
      category: "contents",
      page: "string-set",
      tea: "string-set:[chapter_'_'counter(chapter)]",
      tailwind: "[string-set:chapter_'_'counter(chapter)]",
      declaration: "string-set:chapter ' 'counter(chapter)",
    });
    expect(manifest.pairs.some((pair) => pair.tea.includes('"') || pair.tailwind.includes('"'))).toEqual(false);
  });

  it("regenerates the committed manifest deterministically", async () => {
    const regenerated = await buildSemanticCorpusManifest();

    expect(serializeSemanticCorpusManifest(regenerated)).toEqual(await readFile(DEFAULT_SEMANTIC_CORPUS_PATH, "utf8"));
    expect(assertSemanticCorpusManifest(regenerated)).toEqual(regenerated);
  });

  it("does not create a missing manifest unless write mode is explicit", async () => {
    temporaryRoot = await mkdtemp(join(tmpdir(), "teacss-semantic-corpus-"));
    const manifestPath = join(temporaryRoot, "semantic-direct-v1.json");

    await expect(syncSemanticCorpusManifest({ manifestPath })).rejects.toThrow("Run with --write");
    expect(existsSync(manifestPath)).toEqual(false);

    const written = await syncSemanticCorpusManifest({ manifestPath, write: true });
    expect(existsSync(manifestPath)).toEqual(true);
    expect(written.manifest.statistics.pairs).toEqual(1_000);

    const validated = await syncSemanticCorpusManifest({ manifestPath });
    expect(validated.mode).toEqual("validate");
  });
});
