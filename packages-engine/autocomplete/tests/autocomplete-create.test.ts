import { expect, test } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator } from "@teacss/core";

test("preserves a trailing variant while completing the declaration", async () => {
  const generator = await createGenerator({
    rules: [
      ["p:4", { padding: "1rem" }],
      ["p:8", { padding: "2rem" }],
    ],
    variants: [
      (matcher) =>
        matcher.endsWith("@hover")
          ? {
              matcher: matcher.slice(0, -"@hover".length),
            }
          : undefined,
    ],
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("p:@hover")).toEqual(["p:4@hover", "p:8@hover"]);
});

test("instance-cache suggestions do not expose internal alias cache keys", async () => {
  const generator = await createGenerator({
    rules: [[/^dynamic:(.+)$/, ([, value]) => ({ value })]],
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("dynamic:one")).toEqual(["dynamic:one"]);
  expect(await autocomplete.suggest("dynamic:")).toEqual(["dynamic:one"]);
});

test("refreshes suggestions after the generator config changes", async () => {
  const generator = await createGenerator({
    rules: [["old:token", { color: "red" }]],
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("old:")).toEqual(["old:token"]);

  await generator.setConfig({
    rules: [["new:token", { color: "blue" }]],
  });

  expect(await autocomplete.suggest("new:")).toEqual(["new:token"]);
  expect(await autocomplete.suggest("old:")).toEqual([]);
});
