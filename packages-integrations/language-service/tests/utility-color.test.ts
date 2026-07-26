import { expect, it } from "bun:test";
import { getUtilityColor } from "../src/utils/utility-color";

it("derives color metadata from parsed utilities without full CSS generation", async () => {
  let parseCalls = 0;
  const generator = {
    config: {},
    async generate() {
      throw new Error("full generation should not run");
    },
    async parseToken() {
      parseCalls++;
      return [[0, ".text-color\\:red", "color:red;", undefined, undefined, undefined, undefined]];
    },
  };

  expect(await getUtilityColor(generator as never, "text-color:red")).toEqual({
    colorString: "red",
    color: { red: 1, green: 0, blue: 0, alpha: 1 },
  });
  expect(parseCalls).toEqual(1);
});

it("coalesces color derivation and caches colorless utilities", async () => {
  let parseCalls = 0;
  const generator = {
    config: {},
    async parseToken() {
      parseCalls++;
      return [[0, ".p\\:4", "padding:1rem;", undefined, undefined, undefined, undefined]];
    },
  };

  const [first, second] = await Promise.all([getUtilityColor(generator as never, "p:4"), getUtilityColor(generator as never, "p:4")]);
  const third = await getUtilityColor(generator as never, "p:4");

  expect(first).toEqual({});
  expect(first === second).toEqual(true);
  expect(second === third).toEqual(true);
  expect(parseCalls).toEqual(1);
});

it("invalidates derived colors when the generator config identity changes", async () => {
  let color = "red";
  const generator = {
    config: {},
    async parseToken() {
      return [[0, ".state", `color:${color};`, undefined, undefined, undefined, undefined]];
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

it("retries color derivation after a rejected parse", async () => {
  let shouldFail = true;
  let parseCalls = 0;
  const generator = {
    config: {},
    async parseToken() {
      parseCalls++;
      if (shouldFail) throw new Error("parse failed");
      return [[0, ".state", "color:red;", undefined, undefined, undefined, undefined]];
    },
  };

  await expect(getUtilityColor(generator as never, "state")).rejects.toThrow("parse failed");
  shouldFail = false;

  expect((await getUtilityColor(generator as never, "state")).colorString).toEqual("red");
  expect(parseCalls).toEqual(2);
});
