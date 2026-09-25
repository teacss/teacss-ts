import { expect, it } from "bun:test";
import { createConditionVariant } from "../src/condition-variant";
import { splitCode } from "../src/extractors/split";
import { createGenerator } from "../src/generator";

it("preserves quoted attributes attached to self and target selectors", () => {
  expect(splitCode('probe@_li[title="x"]')).toEqual(['probe@_li[title="x"]']);
  expect(splitCode('probe@.active[data-state="open"]')).toEqual(['probe@.active[data-state="open"]']);
  expect(splitCode('probe@>li[title=""]')).toEqual(['probe@>li[title=""]']);
  expect(splitCode("probe@!#main[title='x']")).toEqual(["probe@!#main[title='x']"]);
  expect(splitCode('probe@~li[title="a b" i]')).toEqual(['probe@~li[title="a b" i]']);
  expect(splitCode('probe@+li[title="x"]')).toEqual(['probe@+li[title="x"]']);
  expect(splitCode('probe@.a\\;b[title="x"]')).toEqual(['probe@.a\\;b[title="x"]']);
  expect(splitCode('probe@.a\\"b[title="x"]')).toEqual(['probe@.a\\"b[title="x"]']);
});

it("keeps consecutive attributes and later tokens separate", () => {
  expect(splitCode('probe@.active[title="x"][data-state="open"] next')).toEqual(['probe@.active[title="x"][data-state="open"]', "next"]);
  expect(splitCode('probe@.foo\\[bar next@_li[title="x"]')).toEqual(["probe@.foo\\[bar", 'next@_li[title="x"]']);
  expect(splitCode('probe@_li[title="broken\nnext')).toEqual(["probe@_li[title=", "broken", "next"]);
  expect(splitCode('probe\\@_li["next"]')).toEqual(["probe\\@_li[", "next", "]"]);
  expect(splitCode('probe@.foo\\\nvalues["next"]')).toEqual(["probe@.foo", "values[", "next", "]"]);
});

it("still extracts class strings from host arrays and decorator indexes", () => {
  expect(splitCode('const values=["probe", "other"];').includes("probe")).toEqual(true);
  expect(splitCode('@decorator["probe"] class Example {}').includes("probe")).toEqual(true);
  expect(splitCode('  @_decorator["probe"] class Example {}').includes("probe")).toEqual(true);
  expect(splitCode("const values=['probe@_li[title=\"x\"]'];").includes('probe@_li[title="x"]')).toEqual(true);
});

it("source generation matches explicit tokens with quoted structural attributes", async () => {
  const generator = await createGenerator({
    variants: [createConditionVariant([])],
    rules: [["probe:test", { color: "red" }]],
  });
  const tokens = ['probe:test@_li[title="x"]', 'probe:test@.active[title=""]'];
  const source = await generator.generate(`<div class='${tokens.join(" ")}'></div>`, { minify: true, preflights: false });
  const explicit = await generator.generate(tokens, { minify: true, preflights: false });

  expect([...source.matched]).toEqual(tokens);
  expect(source.css).toEqual(explicit.css);
});

it("preserves structural attributes while expanding source groups", () => {
  expect(splitCode('{probe;other}@_li[title="x"]')).toEqual(['probe@_li[title="x"]', 'other@_li[title="x"]']);
});
