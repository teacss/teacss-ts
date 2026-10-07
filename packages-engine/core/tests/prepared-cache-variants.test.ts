import { expect, it } from "bun:test";
import { createGenerator, type UserConfig } from "@teacss/core";

function countingConfig(variant: Record<string, unknown>) {
  let calls = 0;
  const config: UserConfig = {
    rules: [
      [
        /^tone:(\d+)$/,
        ([, n]) => {
          calls++;
          return { order: n };
        },
      ],
    ],
    variants: [{ match: (input: string) => input, ...variant }],
  };
  return { config, calls: () => calls };
}

it.each([
  ["name", { name: "plain" }],
  ["autocomplete", { autocomplete: ["plain-<num>"] }],
])("reuses cached matches for prepared configs whose variants declare %s", async (_label, variant) => {
  const { config, calls } = countingConfig(variant);
  const generator = await createGenerator();
  await generator.setConfig(config);

  await generator.generate("tone:1 tone:2", { preflights: false });
  await generator.generate("tone:1 tone:2", { preflights: false });

  expect(calls()).toEqual(2);
});

it("still invalidates prepared caches when a declared variant field changes", async () => {
  const { config, calls } = countingConfig({ name: "plain" });
  const generator = await createGenerator();
  await generator.setConfig(config);

  await generator.generate("tone:1", { preflights: false });
  (generator.config.variants[0] as { name?: string }).name = "renamed";
  await generator.generate("tone:1", { preflights: false });

  expect(calls()).toEqual(2);
});
