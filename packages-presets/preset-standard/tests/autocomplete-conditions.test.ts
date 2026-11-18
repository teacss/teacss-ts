import { expect, test } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src/index";

const generator = await createGenerator({ presets: [presetStandard()] });
const autocomplete = createAutocomplete(generator);

test("an unresolved condition completes to the condition names", async () => {
  expect(await autocomplete.suggest("p:4@ho")).toEqual(["p:4@hover", "p:4@hover-hover", "p:4@hover-none"]);
  expect(await autocomplete.suggest("p:4@md@g")).toEqual(["p:4@md@group-"]);
  expect(await autocomplete.suggest("p:4!@ho")).toEqual(["p:4!@hover", "p:4!@hover-hover", "p:4!@hover-none"]);
  expect(await autocomplete.suggest("p:4@hover")).toEqual(["p:4@hover", "p:4x@hover"]);
  expect(await autocomplete.suggest("@ho")).toEqual([]);
  expect(await autocomplete.suggest("p:4@!ho")).toEqual([]);
});

test("an @ inside an unclosed bracket or string completes no condition", async () => {
  const fuzzy = createAutocomplete(generator, { matchType: "fuzzy" });
  for (const input of ["content:['user@", 'content:["user@', "bg-image:[url(/img/logo@", "p:4@[&@"]) {
    expect(await autocomplete.suggest(input)).toEqual([]);
    expect(await fuzzy.suggest(input)).toEqual([]);
  }
  expect(await autocomplete.suggest("content:['a']@ho")).toEqual(["content:['a']@hover", "content:['a']@hover-hover", "content:['a']@hover-none"]);
  expect(await autocomplete.suggest("bg-image:[url(/img/logo@2x.png)]@")).toHaveLength(105);
});

test("an empty condition offers every name the resolvers accept", async () => {
  const names = await autocomplete.suggest("p:4@");
  expect(names).toHaveLength(105);
  expect(names.slice(0, 3)).toEqual(["p:4@[", "p:4@active", "p:4@any-hover-hover"]);
  const families = names.filter((name) => /[-[(]$/.test(name));
  expect(families).toEqual(["p:4@[", "p:4@aria-", "p:4@container(", "p:4@container-max-[", "p:4@container-min-[", "p:4@data-", "p:4@group-", "p:4@in-", "p:4@lang-", "p:4@max-[", "p:4@media(", "p:4@min-[", "p:4@nth-[", "p:4@nth-last-[", "p:4@nth-last-of-type-[", "p:4@nth-of-type-[", "p:4@peer-", "p:4@supports("]);
  const closed = names.filter((name) => !families.includes(name));
  const { matched } = await generator.generate(closed, { preflights: false });
  expect(closed.filter((name) => !matched.has(name))).toEqual([]);
});

test("breakpoint and container names follow the theme and the preset options", async () => {
  const custom = await createGenerator({ presets: [presetStandard({ containers: { "3xl": "64rem" } })], theme: { breakpoint: { "3xl": "120rem" } } });
  const suggestions = createAutocomplete(custom);
  expect(await suggestions.suggest("p:4@3")).toEqual(["p:4@3xl"]);
  expect(await suggestions.suggest("p:4@max-3")).toEqual(["p:4@max-3xl"]);
  expect(await suggestions.suggest("p:4@container-3")).toEqual(["p:4@container-3xl"]);
  expect(await suggestions.suggest("p:4@container-max-3")).toEqual(["p:4@container-max-3xl"]);
});

test("a class attribute completes the condition at the cursor", async () => {
  const content = '<div class="p:4@ho@md">';
  const result = await autocomplete.suggestInFile(content, content.indexOf("@md"));
  expect(result?.suggestions.map(([suggestion]) => suggestion)).toEqual(["p:4@hover@md", "p:4@hover-hover@md", "p:4@hover-none@md"]);
});

test("fuzzy matching scores every condition name", async () => {
  expect(await createAutocomplete(generator, { matchType: "fuzzy" }).suggest("p:4@hvr")).toContain("p:4@hover");
});
