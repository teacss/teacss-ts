import { expect, it } from "bun:test";
import { type CSSEntriesInput, createGenerator, symbols } from "../src";

async function generateScope(selector: string, scope?: string): Promise<string> {
  const generator = await createGenerator({
    rules: [
      [
        /^probe:test$/,
        () =>
          [
            [symbols.selector, () => selector],
            ["color", "blue"],
          ] as CSSEntriesInput,
      ],
    ],
  });
  return (await generator.generate(["probe:test"], { scope, preflights: false, minify: true })).css;
}

it("keeps descendant whitespace after escaped punctuation before a scope placeholder", async () => {
  expect(await generateScope(".foo\\, $$ .leaf", "#app")).toEqual(".foo\\, #app .leaf{color:blue;}");
  expect(await generateScope(".foo\\{ $$ .leaf", "#app")).toEqual(".foo\\{ #app .leaf{color:blue;}");
  expect(await generateScope(".foo\\, $$ .leaf")).toEqual(".foo\\, .leaf{color:blue;}");
  expect(await generateScope(".foo\\{ $$ .leaf")).toEqual(".foo\\{ .leaf{color:blue;}");
});

it("composes escaped punctuation with every scope and selector arm", async () => {
  expect(await generateScope(".foo\\, $$ .leaf, $$ .other", "#app, .preview")).toEqual(".foo\\, #app .leaf,.foo\\, .preview .leaf,#app .other,.preview .other{color:blue;}");
  expect(await generateScope(".foo\\\\, $$ .leaf", "#app")).toEqual("#app .foo\\\\,#app .leaf{color:blue;}");
});

it("preserves separation around placeholders inside functional selector lists", async () => {
  expect(await generateScope(":is(.other, $$ .leaf)", "#app")).toEqual(":is(.other, #app .leaf){color:blue;}");
  expect(await generateScope(":is(.other, $$ .leaf)")).toEqual(":is(.other, .leaf){color:blue;}");
});
