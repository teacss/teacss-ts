import { expect, test } from "bun:test";
import { createConditionVariant, createGenerator } from "./index";
import { CountableSet } from "./utils";

test("safelist groups generate the same conditioned utilities as explicit input", async () => {
  const generator = await createGenerator({
    rules: [
      ["p:4", { padding: "4px" }],
      ["m:2", { margin: "2px" }],
    ],
    variants: [createConditionVariant([])],
    safelist: [" {p:4;m:2}@.active "],
    unmatched: "error",
  });
  const expected = await generator.generate(["p:4@.active", "m:2@.active"], { safelist: false, preflights: false, minify: true });
  const result = await generator.generate([], { preflights: false, minify: true });
  expect(result.css).toEqual(expected.css);
  expect(result.matched).toEqual(new Set(["p:4@.active", "m:2@.active"]));
});

test("safelist callbacks expand nested groups while preserving arbitrary-value literals", async () => {
  const generator = await createGenerator({
    rules: [
      ['content:["a b;{c}"]', { content: '"a b;{c}"' }],
      ["p:4", { padding: "4px" }],
    ],
    variants: [createConditionVariant([])],
    safelist: [() => ['{{content:["a b;{c}"];p:4}}@.active']],
    unmatched: "error",
  });
  const result = await generator.generate("", { preflights: false, minify: true });
  expect(result.matched).toEqual(new Set(['content:["a b;{c}"]@.active', "p:4@.active"]));
});

test("safelist group members do not increase existing occurrence counts or mutate inputs", async () => {
  const generator = await createGenerator({
    rules: [
      ["p:4", { padding: "4px" }],
      ["m:2", { margin: "2px" }],
    ],
    safelist: ["{p:4;m:2}", "{p:4;m:2}"],
  });
  const input = new CountableSet<string>();
  input.setCount("p:4", 3);
  const result = await generator.generate(input, { extendedInfo: true, preflights: false });
  expect(result.matched.get("p:4")?.count).toEqual(3);
  expect(result.matched.get("m:2")?.count).toEqual(1);
  expect([...input]).toEqual(["p:4"]);
  expect(input.getCount("p:4")).toEqual(3);
});

test("safelist opt-out still skips grouped callback values", async () => {
  const generator = await createGenerator({
    rules: [["p:4", { padding: "4px" }]],
    safelist: [
      () => {
        throw new Error("disabled safelist must not run");
      },
    ],
  });
  const result = await generator.generate([], { safelist: false, preflights: false });
  expect(result.css).toEqual("");
});

test("expanded safelist members still respect the blocklist", async () => {
  const generator = await createGenerator({
    rules: [
      ["p:4", { padding: "4px" }],
      ["m:2", { margin: "2px" }],
    ],
    safelist: ["{p:4;m:2}"],
    blocklist: ["m:2"],
  });
  expect((await generator.generate([], { preflights: false, minify: true })).css).toEqual(".p\\:4{padding:4px;}");
});
