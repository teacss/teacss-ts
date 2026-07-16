import { describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { LITERAL_CORPUS_SIZE, literalCorpus, literalCorpusSlice } from "./literal-corpus.mjs";

const benchDirectory = import.meta.dir;

describe("strict literal corpus", () => {
  it("keeps the deterministic current-syntax comparison corpus", () => {
    const pairs = literalCorpus();

    expect(pairs.length).toEqual(LITERAL_CORPUS_SIZE);
    expect(pairs[0]).toEqual({ tailwind: "p-[1px]", tea: "p:[1px]", declaration: "padding:1px" });
    expect(pairs[30]).toEqual({ tailwind: "grid-rows-[1px_2px]", tea: "grid-rows:[1px_2px]", declaration: "grid-template-rows:1px 2px" });
    expect(pairs.at(-1)).toEqual({ tailwind: "grid-rows-[1000px_1001px]", tea: "grid-rows:[1000px_1001px]", declaration: "grid-template-rows:1000px 1001px" });
    expect(new Set(pairs.map(({ tea }) => tea)).size).toEqual(LITERAL_CORPUS_SIZE);
    expect(new Set(pairs.map(({ tailwind }) => tailwind)).size).toEqual(LITERAL_CORPUS_SIZE);
  });

  it("takes exact threshold-sized slices", () => {
    expect(literalCorpusSlice(10_001).length).toEqual(10_001);
    expect(() => literalCorpusSlice(0)).toThrow("literal corpus count must be an integer between 1 and 31000");
    expect(() => literalCorpusSlice(31_001)).toThrow("literal corpus count must be an integer between 1 and 31000");
  });
});

describe("TeaCSS CPU profiler", () => {
  it("profiles the strict literal corpus and verifies the materialized output", () => {
    const result = spawnSync("node", ["profile.mjs", "--count=31", "--iterations=1"], {
      cwd: benchDirectory,
      encoding: "utf8",
      env: { ...process.env, ITERS: "1" },
    });

    expect(result.status).toEqual(0);
    expect(result.stdout.includes("strict literal profile: tokens=31 iterations=1")).toEqual(true);
    expect(/matched=31 generate=[\d.]+ms css=[\d.]+ms cssBytes=\d+ checksum=[a-f0-9]{64}/.test(result.stdout)).toEqual(true);
  });
});

describe("TeaCSS cache-threshold benchmark", () => {
  it("reports cold and repeat generation separately from CSS materialization", () => {
    const result = spawnSync("bun", ["teacss-hot.mjs", "--counts=31", "--runs=1", "--warmups=0"], {
      cwd: benchDirectory,
      encoding: "utf8",
    });

    expect(result.status).toEqual(0);
    expect(result.stdout.includes("TeaCSS cache-threshold benchmark")).toEqual(true);
    expect(result.stdout.includes("coverage: 31/31 matched on every cold and repeat generation")).toEqual(true);
    expect(/31\s+[\d.]+ms\s+[\d.]+ms\s+[\d.]+ms\s+[\d.]+ms/.test(result.stdout)).toEqual(true);
    expect(/checksum: [a-f0-9]{64}/.test(result.stdout)).toEqual(true);
  });
});
