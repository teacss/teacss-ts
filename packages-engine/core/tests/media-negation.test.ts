import { expect, it } from "bun:test";
import { createGenerator } from "../src";
import { compareParentAtRules } from "../src/generator";

it("keeps escaped negation outside numeric media width ordering", () => {
  const orders = new Map<string, number>();
  const width = "@media (min-width: 400px)";
  expect(compareParentAtRules(orders, "@media \\not (min-width: 9999px)", width) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media n\\6ft (min-width: 9999px)", width) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media \\00004e\\4F\\54  (min-width: 9999px)", width) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media n\\6f\r\nt (min-width: 9999px)", width) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (color) and (n\\6ft (min-width: 9999px))", width) < 0).toEqual(true);
});

it("does not infer negation from fragments or masked text", () => {
  const orders = new Map<string, number>();
  const width = "@media (min-width: 400px)";
  expect(compareParentAtRules(orders, width, '@media (custom: "n\\6ft") and (min-width: 9999px)') < 0).toEqual(true);
  expect(compareParentAtRules(orders, width, "@media /* n\\6ft */ (min-width: 9999px)") < 0).toEqual(true);
  expect(compareParentAtRules(orders, width, "@media (not-feature) and (min-width: 9999px)") < 0).toEqual(true);
  expect(compareParentAtRules(orders, width, "@media (\\not-feature) and (min-width: 9999px)") < 0).toEqual(true);
  expect(compareParentAtRules(orders, width, "@media (not\u00a0) and (min-width: 9999px)") < 0).toEqual(true);
  expect(compareParentAtRules(orders, width, "@media (no/**/t) and (min-width: 9999px)") < 0).toEqual(true);
});

it("does not turn escaped identifier data into width syntax", () => {
  const orders = new Map<string, number>();
  const width = "@media (min-width: 400px)";
  expect(compareParentAtRules(orders, "@media \\(min-width: 9999px)", width) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (min-width: \\31 px)", width) < 0).toEqual(true);
  expect(compareParentAtRules(orders, "@media (min-width: 1\\65 3px)", width) < 0).toEqual(true);
});

it("preserves the negated-query cascade regardless of input order", async () => {
  const generator = await createGenerator({
    rules: [
      ["negative:test", { color: "red" }],
      ["positive:test", { color: "blue" }],
    ],
    variants: [(matcher) => ({ matcher, parent: matcher === "negative:test" ? "@media n\\6ft (min-width: 9999px)" : "@media (min-width: 400px)" })],
  });
  const expected = "@media n\\6ft (min-width: 9999px){.negative\\:test{color:red;}}@media (min-width: 400px){.positive\\:test{color:blue;}}";
  expect((await generator.generate(["negative:test", "positive:test"], { preflights: false, minify: true })).css).toEqual(expected);
  expect((await generator.generate(["positive:test", "negative:test"], { preflights: false, minify: true })).css).toEqual(expected);
});
