import { expect, it } from "bun:test";
import { parseConditions, resolveConditions } from "../src/condition";
import { isSupportedTopLevelPseudoElementChain } from "../src/condition-pseudo-elements";
import { createConditionVariant } from "../src/condition-variant";
import { createGenerator } from "../src/generator";

it("keeps non-ASCII identifier characters as meaningful functional arguments", () => {
  expect(resolveConditions(parseConditions(["::part(\u00a0)::before"])).resolved).toEqual([{ pseudoElement: "::part(\u00a0)::before" }]);
  expect(resolveConditions(parseConditions(["::slotted(\u2003)::before"])).resolved).toEqual([{ pseudoElement: "::slotted(\u2003)::before" }]);
  expect(resolveConditions(parseConditions(["::part(/**/\u00a0/**/)", "::after"])).resolved).toEqual([{ pseudoElement: "::part(/**/\u00a0/**/)" }, { pseudoElement: "::after" }]);
});

it("does not erase non-ASCII characters between pseudo-elements or before part states", () => {
  expect(() => resolveConditions(parseConditions(["::part(tab)\u00a0::before"]))).toThrow(/at most one pseudo-element/);
  expect(() => resolveConditions(parseConditions(["::slotted(*)\u2003::before"]))).toThrow(/at most one pseudo-element/);
  expect(() => resolveConditions(parseConditions(["::part(tab)\u00a0:hover::before"]))).toThrow(/at most one pseudo-element/);
  expect(resolveConditions(parseConditions(["::part(tab)/**/\u00a0/**/", "::before"])).unresolved.map((condition) => condition.raw)).toEqual(["::part(tab)/**/\u00a0/**/"]);
});

it("rejects whitespace-separated chains from resolver hooks too", () => {
  expect(isSupportedTopLevelPseudoElementChain("::part(tab) ::before")).toEqual(false);
  expect(isSupportedTopLevelPseudoElementChain("::part(tab)\t:hover::before")).toEqual(false);
  expect(() => resolveConditions(parseConditions(["decorated"]), [() => ({ pseudoElement: "::part(tab)\u00a0::before" })])).toThrow(/at most one pseudo-element/);
  expect(() => resolveConditions(parseConditions(["decorated"]), [() => ({ suffix: "::part(tab)\r\n::before" })])).toThrow(/at most one pseudo-element/);
});

it("still rejects empty arguments and permits comments without extra tokens between elements", () => {
  expect(isSupportedTopLevelPseudoElementChain("::part( \t\r\n\f)::before")).toEqual(false);
  expect(isSupportedTopLevelPseudoElementChain("::slotted( /*empty*/ )::before")).toEqual(false);
  expect(isSupportedTopLevelPseudoElementChain("::part(tab)/*\u00a0*/::before")).toEqual(true);
  expect(isSupportedTopLevelPseudoElementChain("::part(tab)/* \r\n */:hover/**/::before")).toEqual(true);
});

it("generates a Unicode-named part chain without changing the authored selector", async () => {
  const generator = await createGenerator({
    variants: [createConditionVariant([])],
    rules: [["probe:test", { color: "red" }]],
  });
  const token = "probe:test@::part( )::before";
  const result = await generator.generate([token], { minify: true, preflights: false });
  expect([...result.matched]).toEqual([token]);
  expect(result.css.endsWith("::part(\u00a0)::before{color:red;}")).toEqual(true);
  await expect(generator.generate(["probe:test", "probe:test@::part(tab) ::before"], { minify: true, preflights: false })).rejects.toThrow(/at most one pseudo-element/);
});
