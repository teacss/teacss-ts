import { expect, it } from "bun:test";
import { getCSS } from "../src/utils/css";

it("memoizes generated CSS per generator and utility input", async () => {
  let generateCalls = 0;
  const generator = {
    async generate() {
      generateCalls++;
      return { css: ".p\\:4{padding:1rem;}" };
    },
  };

  await expect(getCSS(generator as never, "p:4")).resolves.toBe(".p\\:4{padding:1rem;}");
  await expect(getCSS(generator as never, "p:4")).resolves.toBe(".p\\:4{padding:1rem;}");
  expect(generateCalls).toBe(1);
});

it("coalesces in-flight generated CSS requests", async () => {
  let generateCalls = 0;
  const generator = {
    async generate() {
      generateCalls++;
      await new Promise((resolve) => setTimeout(resolve, 1));
      return { css: ".m\\:2{margin:.5rem;}" };
    },
  };

  const [first, second] = await Promise.all([getCSS(generator as never, "m:2"), getCSS(generator as never, "m:2")]);

  expect(first).toBe(".m\\:2{margin:.5rem;}");
  expect(second).toBe(".m\\:2{margin:.5rem;}");
  expect(generateCalls).toBe(1);
});
