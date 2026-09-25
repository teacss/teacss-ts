import { expect, it } from "bun:test";
import { parseCondition, parseConditions, resolveConditions } from "../src/condition";
import { createConditionVariant } from "../src/condition-variant";
import { createGenerator } from "../src/generator";
import { isValidPseudoClassSequence, isValidTargetSelector } from "../src/utils/selector-target";

it("accepts comments between class dots or pseudo-class colons and identifiers", () => {
  expect(isValidTargetSelector("./**/active")).toEqual(true);
  expect(isValidTargetSelector("span:/*state*//**/first-child")).toEqual(true);
  expect(isValidTargetSelector("span:/**/not(.disabled)")).toEqual(true);
  expect(resolveConditions(parseConditions([".active:/**/first-child"])).resolved).toEqual([{ suffix: ".active:/**/first-child" }]);
  expect(resolveConditions(parseConditions([">span./**/active"])).resolved).toEqual([{ combinator: " > span./**/active" }]);
});

it("allows commented states on exposed parts without admitting another pseudo-element", () => {
  expect(isValidPseudoClassSequence(":/**/hover:/**/not(:disabled)")).toEqual(true);
  expect(resolveConditions(parseConditions(["::part(tab):/**/hover::before"])).resolved).toEqual([{ pseudoElement: "::part(tab):/**/hover::before" }]);
  expect(isValidPseudoClassSequence(":/**/:before")).toEqual(false);
  expect(() => resolveConditions(parseConditions(["::slotted(*):/**/hover::before"]))).toThrow(/at most one pseudo-element/);
});

it("recognizes pseudo-element colons separated by comments on every structural path", () => {
  expect(parseCondition(":/**/:before").kind).toEqual("pseudo-element");
  expect(resolveConditions(parseConditions([":/**/:before"])).resolved).toEqual([{ pseudoElement: ":/**/:before" }]);
  expect(resolveConditions(parseConditions([".active:/**/:before"])).resolved).toEqual([{ suffix: ".active", pseudoElement: ":/**/:before" }]);
  expect(resolveConditions(parseConditions([">span:/**/:before"])).resolved).toEqual([{ combinator: " > span", pseudoElement: ":/**/:before" }]);
  expect(resolveConditions(parseConditions([":/**/:part(tab):/**/:before"])).resolved).toEqual([{ pseudoElement: ":/**/:part(tab):/**/:before" }]);
  expect(resolveConditions(parseConditions(["!:/**/:before"])).resolved).toEqual([]);
  expect(() => resolveConditions(parseConditions([":/**/:before", "::after"]))).toThrow(/at most one pseudo-element/);
});

it("does not join hash tokens, identifiers, or function tokens across comments", () => {
  expect(isValidTargetSelector("#/**/active")).toEqual(false);
  expect(isValidTargetSelector(".act/**/ive")).toEqual(false);
  expect(isValidTargetSelector(":not/**/(.disabled)")).toEqual(false);
  expect(isValidPseudoClassSequence(":/**/not/**/(.disabled)")).toEqual(false);
  expect(resolveConditions(parseConditions([".active:/**/ first-child"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([">span:/**/5"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([">span:/**/"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([":/*unfinished:before"])).resolved).toEqual([]);
});

it("preserves selector comments through generation", async () => {
  const generator = await createGenerator({
    variants: [createConditionVariant([])],
    rules: [["probe:test", { color: "red" }]],
  });
  const token = "probe:test@.active:/**/first-child";
  const result = await generator.generate([token], { minify: true, preflights: false });
  expect([...result.matched]).toEqual([token]);
  expect(result.css).toEqual(String.raw`.probe\:test\@\.active\:\/\*\*\/first-child.active:/**/first-child{color:red;}`);
});
