import { expect, it } from "bun:test";
import { createConditionVariant } from "../src/condition-variant";
import { splitCode } from "../src/extractors/split";
import { createGenerator } from "../src/generator";
import { hash } from "../src/utils/source";

it("preserves non-ASCII space-like characters inside structural conditions", () => {
  expect(splitCode("probe@.x\u00a0y other")).toEqual(["probe@.x\u00a0y", "other"]);
  expect(splitCode("probe@!#x\u2003y other")).toEqual(["probe@!#x\u2003y", "other"]);
  expect(splitCode("probe@>x\u202fy other")).toEqual(["probe@>x\u202fy", "other"]);
  expect(splitCode("probe@::part(\u00a0)::before other")).toEqual(["probe@::part(\u00a0)::before", "other"]);
});

it("protects structural conditions before groups expand and quoted attributes are masked", () => {
  expect(splitCode("{probe;other}@.x\u00a0y")).toEqual(["probe@.x\u00a0y", "other@.x\u00a0y"]);
  expect(splitCode('probe@.x\u00a0y[title="a b"] other')).toEqual(['probe@.x\u00a0y[title="a b"]', "other"]);
  expect(splitCode('{probe;other}@.x\u00a0y[title="a b"]')).toEqual(['probe@.x\u00a0y[title="a b"]', 'other@.x\u00a0y[title="a b"]']);
});

it("keeps escaped Unicode spaces but retains source quotes and line boundaries", () => {
  expect(splitCode("probe@.x\\\u00a0y other")).toEqual(["probe@.x\\\u00a0y", "other"]);
  expect(splitCode("probe@.x\u00a0y\nother")).toEqual(["probe@.x\u00a0y", "other"]);
  expect(splitCode('probe@.x\u00a0y"other')).toEqual(["probe@.x\u00a0y", "other"]);
  expect(splitCode("probe@.x\u2028other")).toEqual(["probe@.x", "other"]);
  expect(splitCode("probe@.x\u2029other")).toEqual(["probe@.x", "other"]);
});

it("keeps Unicode whitespace as a source boundary outside structural conditions", () => {
  expect(splitCode("probe\u00a0other")).toEqual(["probe", "other"]);
  expect(splitCode("probe@hover\u00a0other")).toEqual(["probe@hover", "other"]);
  expect(splitCode("probe@.x\u00a0y@hover\u00a0other")).toEqual(["probe@.x\u00a0y@hover", "other"]);
});

it("does not overwrite authored placeholders while protecting Unicode characters", () => {
  const placeholder = `@teacss-skip-bracket-${hash("\u00a0")}`;
  expect(splitCode(`${placeholder} probe@.x\u00a0y`)).toEqual([placeholder, "probe@.x\u00a0y"]);
});

it("generates the same Unicode part from quoted and unquoted HTML as explicit tokens", async () => {
  const generator = await createGenerator({ variants: [createConditionVariant([])], rules: [["probe:test", { color: "red" }]] });
  const token = "probe:test@::part( )::before";
  const explicit = await generator.generate([token], { minify: true, preflights: false });
  const quoted = await generator.generate(`<div class="${token}"></div>`, { minify: true, preflights: false });
  const unquoted = await generator.generate(`<div class=${token}></div>`, { minify: true, preflights: false });
  expect([...quoted.matched]).toEqual([token]);
  expect(quoted.css).toEqual(explicit.css);
  expect([...unquoted.matched]).toEqual([token]);
  expect(unquoted.css).toEqual(explicit.css);
  await expect(generator.generate('<div class="probe:test@::part(tab) ::before"></div>', { minify: true, preflights: false })).rejects.toThrow(/at most one pseudo-element/);
});
