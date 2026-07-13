import { expect, test } from "bun:test";
import { createGenerator, hasScopePlaceholder } from "./generator";

test("reports cached equivalent tokens without exposing parse cache tuples", async () => {
  const generator = await createGenerator({
    rules: [
      ["alias-a", { color: "red" }],
      ["alias-b", { color: "red" }],
      ["other", { color: "blue" }],
    ],
  });

  await generator.generate(["alias-a", "alias-b", "other"], { preflights: false });
  await generator.parseToken("alias-a", "-");

  expect(generator.getCachedEquivalentTokens("alias-a").sort()).toEqual(["alias-a", "alias-b"]);
  expect(generator.getCachedEquivalentTokens("other")).toEqual(["other"]);
  expect(generator.getCachedEquivalentTokens("missing")).toEqual(["missing"]);
});

test("scope placeholder detection is stable across repeated calls", () => {
  expect(hasScopePlaceholder(".parent $$ .child")).toEqual(true);
  expect(hasScopePlaceholder(".parent $$ .child")).toEqual(true);
});

test("global blocklist regexes match every token independently", async () => {
  const generator = await createGenerator({ blocklist: [/^blocked:/g] });

  expect(generator.isBlocked("blocked:first")).toEqual(true);
  expect(generator.isBlocked("blocked:second")).toEqual(true);
  expect(generator.getBlocked("blocked:third")?.[0]).toEqual(/^blocked:/g);
});

test("zero sort and parent order values override earlier variant handlers", async () => {
  const generator = await createGenerator({
    rules: [["value", { color: "red" }]],
    variants: [
      (matcher) =>
        matcher.startsWith("first:")
          ? {
              matcher: matcher.slice("first:".length),
              order: 0,
              parent: ["@media first", 5],
              sort: 5,
            }
          : undefined,
      (matcher) =>
        matcher.startsWith("second:")
          ? {
              matcher: matcher.slice("second:".length),
              order: 1,
              parent: ["@media second", 0],
              sort: 0,
            }
          : undefined,
    ],
  });

  const parsed = await generator.parseToken("first:second:value");

  expect(parsed?.[0][4]?.sort).toEqual(0);
  expect(generator.parentOrders.get("@media second")).toEqual(0);
});
