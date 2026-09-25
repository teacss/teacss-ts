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

it("replaces adjacent scope placeholders without leaving internal markers", async () => {
  expect(await generateScope("$$ $$ .leaf", ".app")).toEqual(".app .app .leaf{color:blue;}");
  expect(await generateScope("$$ $$ $$ .leaf", ".app")).toEqual(".app .app .app .leaf{color:blue;}");
  expect(await generateScope(".parent $$ $$ .leaf", ".app")).toEqual(".parent .app .app .leaf{color:blue;}");
  expect(await generateScope(".parent $$ \t\n$$ .leaf", ".app")).toEqual(".parent .app .app .leaf{color:blue;}");
});

it("removes all adjacent placeholders when scoping is disabled", async () => {
  expect(await generateScope("$$ $$ .leaf")).toEqual(".leaf{color:blue;}");
  expect(await generateScope(".parent $$ $$ .leaf")).toEqual(".parent .leaf{color:blue;}");
  expect(await generateScope(".parent $$ $$ $$ .leaf", "")).toEqual(".parent .leaf{color:blue;}");
});

it("keeps scope arms independent and ignores quoted and commented markers", async () => {
  expect(await generateScope("$$ $$ .leaf, .other", ".app, .preview")).toEqual(".app .app .leaf,.preview .preview .leaf,.app .other,.preview .other{color:blue;}");
  expect(await generateScope('[data-value=" $$ $$ "] $$ $$ .leaf/* $$ $$ */', ".app")).toEqual('[data-value=" $$ $$ "] .app .app .leaf/* $$ $$ */{color:blue;}');
});
