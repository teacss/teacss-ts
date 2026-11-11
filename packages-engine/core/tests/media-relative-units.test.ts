import { expect, it } from "bun:test";
import { comparableWidth, compareParentAtRules, createGenerator } from "../src/generator";

it("compares logical viewport and root font units on their own scales", () => {
  expect(comparableWidth("9svi")).toEqual({ unit: "svi", value: 9 });
  expect(comparableWidth("9svb")).toEqual({ unit: "svb", value: 9 });
  expect(comparableWidth("9lvi")).toEqual({ unit: "lvi", value: 9 });
  expect(comparableWidth("9lvb")).toEqual({ unit: "lvb", value: 9 });
  expect(comparableWidth("9dvi")).toEqual({ unit: "dvi", value: 9 });
  expect(comparableWidth("9dvb")).toEqual({ unit: "dvb", value: 9 });
  expect(comparableWidth("9rex")).toEqual({ unit: "rex", value: 9 });
  expect(comparableWidth("9rch")).toEqual({ unit: "rch", value: 9 });
  expect(comparableWidth("9rcap")).toEqual({ unit: "rcap", value: 9 });
  expect(comparableWidth("9ric")).toEqual({ unit: "ric", value: 9 });
  expect(comparableWidth("+1e1DVI")).toEqual({ unit: "dvi", value: 10 });
  expect(comparableWidth("9rpx")).toEqual({ unit: "rpx", value: 9 });
  expect(comparableWidth("750RPX")).toEqual({ unit: "rpx", value: 750 });
  expect(comparableWidth("9sfoo")).toEqual(null);
});

it("orders minimums ascending and maximums descending without mixing scales", () => {
  const orders = new Map<string, number>();
  expect(compareParentAtRules(orders, "@media (min-width: 9svi)", "@media (min-width: 10svi)") < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (max-width: 10dvb)", "@media (max-width: 9dvb)") < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (min-width: 9rch)", "@media (min-width: 10rch)") < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (min-width: 900px)", "@media (min-width: 1ric)") < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (min-width: 90rpx)", "@media (min-width: 100rpx)") < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (max-width: 100rpx)", "@media (max-width: 90rpx)") < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (min-width: 900px)", "@media (min-width: 1rpx)") < 0).toEqual(true);
});

it("generates the numeric cascade regardless of token insertion order", async () => {
  const generator = await createGenerator({
    rules: [
      ["small:test", { color: "red" }],
      ["large:test", { color: "blue" }],
    ],
    variants: [(matcher) => ({ matcher, parent: matcher === "small:test" ? "@media (min-width: 9svi)" : "@media (min-width: 10svi)" })],
  });
  const expected = "@media (min-width: 9svi){.small\\:test{color:red;}}@media (min-width: 10svi){.large\\:test{color:blue;}}";
  expect((await generator.generate(["small:test", "large:test"], { minify: true, preflights: false })).css).toEqual(expected);
  expect((await generator.generate(["large:test", "small:test"], { minify: true, preflights: false })).css).toEqual(expected);
});
