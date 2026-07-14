import { expect, it } from "bun:test";
import { clearAllCache, getMatchedPositionsFromDoc } from "../src/core/cache";

it("reuses matched positions for the same document snapshot", async () => {
  let generateCalls = 0;
  const generator = {
    config: { extractors: [], transformers: [] },
    async generate(code: string) {
      generateCalls++;
      return { matched: new Set(code.includes("p:4") ? ["p:4"] : ["m:2"]) };
    },
  };

  const first = await getMatchedPositionsFromDoc(generator as never, '<div class="p:4" />', "/tmp/App.tsx");
  const second = await getMatchedPositionsFromDoc(generator as never, '<div class="p:4" />', "/tmp/App.tsx");

  expect(second).toBe(first);
  expect(generateCalls).toBe(1);
});

it("does not reuse matched positions when the document text changes", async () => {
  clearAllCache();
  let generateCalls = 0;
  const generator = {
    config: { extractors: [], transformers: [] },
    async generate(code: string) {
      generateCalls++;
      return { matched: new Set(code.includes("p:4") ? ["p:4"] : ["m:2"]) };
    },
  };

  const first = await getMatchedPositionsFromDoc(generator as never, '<div class="p:4" />', "/tmp/App.tsx");
  const second = await getMatchedPositionsFromDoc(generator as never, '<div class="m:2" />', "/tmp/App.tsx");

  expect(first.map(([, , text]) => text)).toEqual(["p:4"]);
  expect(second.map(([, , text]) => text)).toEqual(["m:2"]);
  expect(generateCalls).toBe(2);
});

it("does not reuse matched positions after the generator config changes", async () => {
  clearAllCache();
  let generateCalls = 0;
  const generator = {
    config: { matched: "p:4", extractors: [], transformers: [] },
    async generate() {
      generateCalls++;
      return { matched: new Set([this.config.matched]) };
    },
  };
  const code = '<div class="p:4 m:2" />';

  const first = await getMatchedPositionsFromDoc(generator as never, code, "/tmp/App.tsx");
  generator.config = { matched: "m:2", extractors: [], transformers: [] };
  const second = await getMatchedPositionsFromDoc(generator as never, code, "/tmp/App.tsx");

  expect(first.map(([, , text]) => text)).toEqual(["p:4"]);
  expect(second.map(([, , text]) => text)).toEqual(["m:2"]);
  expect(generateCalls).toEqual(2);
});
