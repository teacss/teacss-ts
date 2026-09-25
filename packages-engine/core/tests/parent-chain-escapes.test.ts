import { expect, it } from "bun:test";
import { createConditionVariant, createGenerator } from "../src";

async function generateNestedParent(parent: string): Promise<string> {
  const generator = await createGenerator({
    rules: [["probe:test", { color: "blue" }]],
    variants: [createConditionVariant([({ value }) => (value === "outer" ? { parent } : value === "wide" ? { parent: "@media (min-width: 400px)" } : undefined)])],
  });
  return (await generator.generate(["probe:test@outer@wide"], { preflights: false, minify: true })).css;
}

it("keeps escaped delimiters opaque when splitting composed parents", async () => {
  expect(await generateNestedParent("@supports selector(.foo\\()")).toEqual("@supports selector(.foo\\(){@media (min-width: 400px){.probe\\:test\\@outer\\@wide{color:blue;}}}");
  expect(await generateNestedParent("@supports selector(.foo\\[)")).toEqual("@supports selector(.foo\\[){@media (min-width: 400px){.probe\\:test\\@outer\\@wide{color:blue;}}}");
  expect(await generateNestedParent('@supports selector(.foo\\")')).toEqual('@supports selector(.foo\\"){@media (min-width: 400px){.probe\\:test\\@outer\\@wide{color:blue;}}}');
});

it("preserves escaped closing characters, hexadecimal escapes, and literal backslashes", async () => {
  expect(await generateNestedParent("@supports selector(.foo\\))")).toEqual("@supports selector(.foo\\)){@media (min-width: 400px){.probe\\:test\\@outer\\@wide{color:blue;}}}");
  expect(await generateNestedParent("@supports selector(.foo\\28 )")).toEqual("@supports selector(.foo\\28 ){@media (min-width: 400px){.probe\\:test\\@outer\\@wide{color:blue;}}}");
  expect(await generateNestedParent("@supports selector(.foo\\\\)")).toEqual("@supports selector(.foo\\\\){@media (min-width: 400px){.probe\\:test\\@outer\\@wide{color:blue;}}}");
});

it("splits the internal separator after an outer name ending in a hexadecimal escape", async () => {
  expect(await generateNestedParent("@layer foo\\61")).toEqual("@layer foo\\61{@media (min-width: 400px){.probe\\:test\\@outer\\@wide{color:blue;}}}");
});

it("constructCSS wraps parents with escaped punctuation independently", async () => {
  const generator = await createGenerator({
    rules: [[/^probe:test$/, (_match, context) => context.constructCSS({ color: "blue" })]],
    variants: [createConditionVariant([({ value }) => (value === "outer" ? { parent: "@supports selector(.foo\\()" } : value === "wide" ? { parent: "@media (min-width: 400px)" } : undefined)])],
  });
  expect((await generator.generate(["probe:test@outer@wide"], { preflights: false, minify: true })).css).toEqual("@supports selector(.foo\\(){@media (min-width: 400px){.probe\\:test\\@outer\\@wide{color:blue;}}}");
});
