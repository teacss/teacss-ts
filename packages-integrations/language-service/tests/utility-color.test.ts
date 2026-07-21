import { expect, it } from "bun:test";
import { getUtilityColor } from "../src/utils/utility-color";

it("coalesces color derivation and caches colorless utilities", async () => {
  let generateCalls = 0;
  const generator = {
    config: {},
    async generate() {
      generateCalls++;
      return { css: ".p\\:4{padding:1rem;}" };
    },
  };

  const [first, second] = await Promise.all([getUtilityColor(generator as never, "p:4"), getUtilityColor(generator as never, "p:4")]);
  const third = await getUtilityColor(generator as never, "p:4");

  expect(first).toEqual({});
  expect(first === second).toEqual(true);
  expect(second === third).toEqual(true);
  expect(generateCalls).toEqual(1);
});

it("invalidates derived colors when the generator config identity changes", async () => {
  let color = "red";
  const generator = {
    config: {},
    async generate() {
      return { css: `.state{color:${color};}` };
    },
  };

  const first = await getUtilityColor(generator as never, "state");
  color = "blue";
  generator.config = {};
  const second = await getUtilityColor(generator as never, "state");

  expect(first.colorString).toEqual("red");
  expect(second.colorString).toEqual("blue");
  expect(first === second).toEqual(false);
});

it("retries color derivation after a rejected generation", async () => {
  let shouldFail = true;
  let generateCalls = 0;
  const generator = {
    config: {},
    async generate() {
      generateCalls++;
      if (shouldFail) throw new Error("generation failed");
      return { css: ".state{color:red;}" };
    },
  };

  await expect(getUtilityColor(generator as never, "state")).rejects.toThrow("generation failed");
  shouldFail = false;

  expect((await getUtilityColor(generator as never, "state")).colorString).toEqual("red");
  expect(generateCalls).toEqual(2);
});
