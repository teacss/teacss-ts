import { expect, it } from "bun:test";
import { parseConditions, resolveConditions } from "../src/condition";
import { createConditionVariant } from "../src/condition-variant";
import { createGenerator } from "../src/generator";
import { isValidPseudoClassSequence, isValidTargetSelector } from "../src/utils/selector-target";

it("rejects escaped CSS newlines at identifier starts and within names", () => {
  expect(isValidTargetSelector(".\\\nname")).toEqual(false);
  expect(isValidTargetSelector("#na\\\rme")).toEqual(false);
  expect(isValidTargetSelector("na\\\fme")).toEqual(false);
  expect(isValidTargetSelector(".na\\\r\nme")).toEqual(false);
  expect(isValidTargetSelector("-\\\nname")).toEqual(false);
  expect(isValidPseudoClassSequence(":ho\\\nver")).toEqual(false);
  expect(isValidTargetSelector(".a:is(.na\\\nme)")).toEqual(false);
  expect(isValidTargetSelector("[title=na\\\rme]")).toEqual(false);
});

it("keeps invalid escapes unresolved across structural conditions", () => {
  expect(resolveConditions(parseConditions([".na\\\nme"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions(["!#na\\\rme"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([">na\\\fme"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions(["::slotted(.na\\\nme)"])).resolved).toEqual([]);
});

it("preserves valid escapes and quoted string continuations", () => {
  expect(isValidTargetSelector(".na\\;me")).toEqual(true);
  expect(isValidTargetSelector(".\\31name")).toEqual(true);
  expect(isValidTargetSelector(".na\\\u2028me")).toEqual(true);
  expect(isValidTargetSelector(".na\\\u2029me")).toEqual(true);
  expect(isValidPseudoClassSequence(":ho\\76er")).toEqual(true);
  expect(resolveConditions(parseConditions(['.a[title="a\\\nb"]'])).unresolved).toEqual([]);
  expect(isValidTargetSelector(".a/*\\\n*/")).toEqual(true);
  expect(resolveConditions(parseConditions([".a/*\\\r\n*/"])).unresolved).toEqual([]);
});

it("consumes identifier hex terminators but rejects incomplete escapes and extra whitespace", () => {
  expect(isValidTargetSelector(String.raw`.a\000062 c`)).toEqual(true);
  expect(isValidTargetSelector(".a\\62\r\nc")).toEqual(true);
  expect(isValidPseudoClassSequence(String.raw`:ho\76 er`)).toEqual(true);
  expect(isValidTargetSelector(String.raw`.a\000062  c`)).toEqual(false);
  expect(isValidTargetSelector(".name\\")).toEqual(false);
  expect(isValidPseudoClassSequence(":hover\\")).toEqual(false);
});

it("does not merge invalid identifier escapes into valid generated rules", async () => {
  const generator = await createGenerator({
    variants: [createConditionVariant([])],
    rules: [["probe:test", { color: "red" }]],
  });
  const result = await generator.generate(["probe:test", "probe:test@.na\\\nme", "probe:test@>na\\\rme"], { minify: true, preflights: false });

  expect([...result.matched]).toEqual(["probe:test"]);
  expect(result.css).toEqual(".probe\\:test{color:red;}");
});
