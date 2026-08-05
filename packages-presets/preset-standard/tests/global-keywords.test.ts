import { expect, it } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator } from "@teacss/core";
import { globalKeywords, makeGlobalRules } from "@teacss/rule-helpers";
import { presetStandard } from "../src/index";
import { tester } from "./testers";

it("keeps property values static and resolves CSS-wide keywords dynamically", () => {
  const globalKeywordSuffix = new RegExp(`:(?:${globalKeywords.join("|")})$`);
  const staticGlobalKeywords = Object.keys(tester.generator.config.rulesStaticMap).filter((token) => globalKeywordSuffix.test(token));

  expect(staticGlobalKeywords).toEqual([]);
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "box-decoration-break:slice")).toEqual(true);
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "grid-auto-flow:row-dense")).toEqual(true);
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "border-t-style:solid")).toEqual(true);
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "flex:initial")).toEqual(false);
});

it("keeps CSS-wide keyword autocomplete suggestions", async () => {
  const autocomplete = createAutocomplete(tester.generator);

  expect(await autocomplete.suggest("overflow-inline:uns")).toEqual(["overflow-inline:unset"]);
  expect(await autocomplete.suggest("box-decoration-break:inh")).toEqual(["box-decoration-break:inherit"]);
  expect(await autocomplete.suggest("flex:ini")).toEqual(["flex:initial"]);
});

it("applies rule metadata prefixes to CSS-wide keyword suggestions", async () => {
  const generator = await createGenerator({
    autocomplete: { shorthands: { globalKeyword: [...globalKeywords] } },
    rules: makeGlobalRules("long", ["normal"], { meta: { prefix: ["x-", "y-"] } }),
  });
  const autocomplete = createAutocomplete(generator);

  expect(await autocomplete.suggest("x-long:inh")).toEqual(["x-long:inherit"]);
  expect(await autocomplete.suggest("long:inh")).toEqual([]);
});

it("allows user dynamic rules to override preset CSS-wide keywords", async () => {
  const generator = await createGenerator({
    presets: [presetStandard({ compileClass: false })],
    rules: [[/^appearance:inherit$/, () => ({ appearance: "custom" })]],
  });
  const result = await generator.generate(new Set(["appearance:inherit"]), { minify: true, preflights: false });

  expect(result.css).toEqual(".appearance\\:inherit{appearance:custom;}");
});

it("does not treat a bare CSS-wide keyword as a utility", async () => {
  await tester.assertRule("inherit", "");
  await tester.assertRule("unset", "");
});
