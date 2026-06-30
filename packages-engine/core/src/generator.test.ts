import { expect, test } from "bun:test";
import { createGenerator } from "./generator";

test("reports cached equivalent tokens without exposing parse cache tuples", async () => {
  const generator = await createGenerator({
    rules: [
      ["alias-a", { color: "red" }],
      ["alias-b", { color: "red" }],
      ["other", { color: "blue" }],
    ],
  });

  await generator.generate(["alias-a", "alias-b", "other"], { preflights: false });

  expect(generator.getCachedEquivalentTokens("alias-a").sort()).toEqual(["alias-a", "alias-b"]);
  expect(generator.getCachedEquivalentTokens("other")).toEqual(["other"]);
  expect(generator.getCachedEquivalentTokens("missing")).toEqual(["missing"]);
});
