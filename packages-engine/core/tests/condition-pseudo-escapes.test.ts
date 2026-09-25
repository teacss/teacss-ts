import { expect, it } from "bun:test";
import { buildConditionSelector, parseConditions, resolveConditions } from "../src/condition";
import { createConditionVariant } from "../src/condition-variant";
import { createGenerator } from "../src/generator";

it("recognizes escaped and commented legacy pseudo-element names without rewriting them", () => {
  expect(resolveConditions(parseConditions([String.raw`>li:bef\ore`])).resolved).toEqual([{ combinator: " > li", pseudoElement: String.raw`:bef\ore` }]);
  expect(resolveConditions(parseConditions([String.raw`.active:be\66ore`])).resolved).toEqual([{ suffix: ".active", pseudoElement: String.raw`:be\66ore` }]);
  expect(resolveConditions(parseConditions([String.raw`>li:\000062efore`])).resolved).toEqual([{ combinator: " > li", pseudoElement: String.raw`:\000062efore` }]);
  expect(resolveConditions(parseConditions([">li:/**/before"])).resolved).toEqual([{ combinator: " > li", pseudoElement: ":/**/before" }]);
});

it("counts escaped legacy names across condition segments and resolver contributions", () => {
  expect(() => resolveConditions(parseConditions([String.raw`.active:be\66ore`, "::after"]))).toThrow(/at most one pseudo-element/);
  expect(() => resolveConditions(parseConditions([String.raw`>li:bef\ore:afte\r`]))).toThrow(/at most one pseudo-element/);
  expect(() => resolveConditions(parseConditions(["decorated", "::after"]), [() => ({ suffix: String.raw`:bef\ore` })])).toThrow(/at most one pseudo-element/);
  expect(resolveConditions(parseConditions([String.raw`!.active:bef\ore`])).resolved).toEqual([]);
});

it("keeps escaped functional pseudo-element chains equivalent to literal names", () => {
  expect(resolveConditions(parseConditions([String.raw`::par\t(tab)::bef\ore`])).resolved).toEqual([{ pseudoElement: String.raw`::par\t(tab)::bef\ore` }]);
  expect(resolveConditions(parseConditions([String.raw`::\70 art(tab)`, String.raw`::be\66ore`])).resolved).toEqual([{ pseudoElement: String.raw`::\70 art(tab)` }, { pseudoElement: String.raw`::be\66ore` }]);
  expect(resolveConditions(parseConditions([String.raw`::slo\74ted(*)::aft\000065r`])).resolved).toEqual([{ pseudoElement: String.raw`::slo\74ted(*)::aft\000065r` }]);
});

it("preserves hex escape terminators without treating following whitespace as part of the name", () => {
  expect(resolveConditions(parseConditions([String.raw`>li:\62 efore`])).resolved).toEqual([{ combinator: " > li", pseudoElement: String.raw`:\62 efore` }]);
  expect(resolveConditions(parseConditions([".\\61\r\nctive:before"])).resolved).toEqual([{ suffix: ".\\61\r\nctive", pseudoElement: ":before" }]);
  expect(resolveConditions(parseConditions([String.raw`>li:\62  efore`])).resolved).toEqual([]);
});

it("does not confuse escaped punctuation or identifier continuations with legacy names", () => {
  expect(resolveConditions(parseConditions([String.raw`.active\:before`])).resolved).toEqual([{ suffix: String.raw`.active\:before` }]);
  expect(resolveConditions(parseConditions([String.raw`>li:before\-custom`])).resolved).toEqual([{ combinator: String.raw` > li:before\-custom` }]);
  expect(resolveConditions(parseConditions([String.raw`>li:\ffffffbefore`])).resolved).toEqual([{ combinator: String.raw` > li:\ffffffbefore` }]);
  expect(resolveConditions(parseConditions([String.raw`>li:\100062efore`])).resolved).toEqual([{ combinator: String.raw` > li:\100062efore` }]);
  expect(resolveConditions(parseConditions([String.raw`>li:\000000before`])).resolved).toEqual([{ combinator: String.raw` > li:\000000before` }]);
  expect(resolveConditions(parseConditions([String.raw`>li:\00d800before`])).resolved).toEqual([{ combinator: String.raw` > li:\00d800before` }]);
});

it("places an escaped legacy pseudo-element after later target conditions", () => {
  const { resolved } = resolveConditions(parseConditions([String.raw`.active:bef\ore`, ">span"]));
  expect(buildConditionSelector(".probe", resolved).selector).toEqual(String.raw`.probe.active > span:bef\ore`);
});

it("preserves escaped pseudo-element spelling through token generation", async () => {
  const generator = await createGenerator({
    variants: [createConditionVariant([])],
    rules: [["probe:test", { color: "red" }]],
  });
  const token = String.raw`probe:test@.active:bef\ore@>span`;
  const result = await generator.generate([token], { minify: true, preflights: false });
  expect([...result.matched]).toEqual([token]);
  expect(result.css).toEqual(String.raw`.probe\:test\@\.active\:bef\\ore\@\>span.active > span:bef\ore{color:red;}`);
});
