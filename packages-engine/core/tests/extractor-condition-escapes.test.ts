import { expect, it } from "bun:test";
import { createConditionVariant } from "../src/condition-variant";
import { splitCode } from "../src/extractors/split";
import { createGenerator } from "../src/generator";
import { hash } from "../src/utils/source";

it("keeps escaped condition punctuation inside source candidates", () => {
  expect(splitCode("probe@.foo\\;bar other")).toEqual(["probe@.foo\\;bar", "other"]);
  expect(splitCode("probe@.foo\\{bar other")).toEqual(["probe@.foo\\{bar", "other"]);
  expect(splitCode("probe@.foo\\}bar other")).toEqual(["probe@.foo\\}bar", "other"]);
  expect(splitCode('probe@.foo\\"bar other')).toEqual(['probe@.foo\\"bar', "other"]);
  expect(splitCode("probe@.foo\\'bar other")).toEqual(["probe@.foo\\'bar", "other"]);
  expect(splitCode("probe@.foo\\`bar other")).toEqual(["probe@.foo\\`bar", "other"]);
});

it("retains host boundaries outside conditions and after paired backslashes", () => {
  expect(splitCode('probe\\"other')).toEqual(["probe", "other"]);
  expect(splitCode("probe@.foo\\\\;bar")).toEqual(["probe@.foo\\", "bar"]);
  expect(splitCode("probe@.foo\\\nother")).toEqual(["probe@.foo", "other"]);
  expect(splitCode("probe@.foo\\\nother\\;last")).toEqual(["probe@.foo", "other", "last"]);
});

it("does not rewrite authored placeholder text while restoring escapes", () => {
  const placeholder = `@teacss-skip-bracket-${hash("\\;")}`;
  expect(splitCode(`${placeholder} probe@.foo\\;bar`)).toEqual([placeholder, "probe@.foo\\;bar"]);
  expect(splitCode("probe@.foo\\;bar probe@.foo\\;bar")).toEqual(["probe@.foo\\;bar", "probe@.foo\\;bar"]);
});

it("source generation matches explicit grouped tokens instead of styling a truncated selector", async () => {
  const generator = await createGenerator({
    variants: [createConditionVariant([])],
    rules: [
      ["probe:test", { color: "red" }],
      ["other:test", { color: "blue" }],
    ],
  });
  const source = await generator.generate('<div class="{probe:test;other:test}@.foo\\;bar"></div>', { minify: true, preflights: false });
  const explicit = await generator.generate(["probe:test@.foo\\;bar", "other:test@.foo\\;bar"], { minify: true, preflights: false });

  expect([...source.matched]).toEqual(["probe:test@.foo\\;bar", "other:test@.foo\\;bar"]);
  expect(source.css).toEqual(explicit.css);
});
