import { expect, it } from "bun:test";
import { addRemToPxComment, getCSS, getPrettiedCSS } from "../src/utils/css";

it("adds a pixel comment when the rem value starts at index zero", () => {
  expect(addRemToPxComment("1rem;", 16)).toEqual("1rem; /* 16px */");
});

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

it("does not reuse generated CSS after the generator config changes", async () => {
  let generateCalls = 0;
  const generator = {
    config: { color: "red" },
    async generate() {
      generateCalls++;
      return { css: `.state{color:${this.config.color};}` };
    },
  };

  expect(await getCSS(generator as never, "state")).toEqual(".state{color:red;}");
  generator.config = { color: "blue" };

  expect(await getCSS(generator as never, "state")).toEqual(".state{color:blue;}");
  expect(generateCalls).toEqual(2);
});

it("shares the formatter load across concurrent formatting requests", async () => {
  const generator = {
    async generate() {
      return { css: ".p\\:4{padding:1rem;}" };
    },
  };

  const [first, second] = await Promise.all([getPrettiedCSS(generator as never, "p:4", -1), getPrettiedCSS(generator as never, "p:4", -1)]);

  expect(first.prettified).toEqual(".p\\:4 {\n  padding: 1rem;\n}\n");
  expect(second.prettified).toEqual(first.prettified);
});
