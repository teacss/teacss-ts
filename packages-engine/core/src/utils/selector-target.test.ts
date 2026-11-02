import { expect, it } from "bun:test";
import { parseConditions, resolveConditions } from "../condition";
import { createConditionVariant } from "../condition-variant";
import { createGenerator } from "../generator";
import { isValidTargetSelector } from "./selector-target";

it("accepts the namespace prefixes that need no @namespace", () => {
  for (const valid of ["*|li", "|li", "*|*", "|*", "*|li.x>|a"]) expect(isValidTargetSelector(valid)).toEqual(true);
  for (const invalid of ["svg|a", "*|", "|", "||li", "*||li", "*|.x"]) expect(isValidTargetSelector(invalid)).toEqual(false);
});

it("rejects empty attribute selectors including CSS whitespace and comments", () => {
  expect(isValidTargetSelector("[]")).toEqual(false);
  expect(isValidTargetSelector("li[]")).toEqual(false);
  expect(isValidTargetSelector(".active[]")).toEqual(false);
  expect(isValidTargetSelector("li[ \t\r\n\f]")).toEqual(false);
  expect(isValidTargetSelector("li[/**/]")).toEqual(false);
  expect(isValidTargetSelector("li[ /*first*/ \t/*second*/ ]")).toEqual(false);
});

it("preserves attribute presence, empty values, comments in values, and non-ASCII names", () => {
  expect(isValidTargetSelector("[data-open]")).toEqual(true);
  expect(isValidTargetSelector('[title=""]')).toEqual(true);
  expect(isValidTargetSelector('[title="/**/"]')).toEqual(true);
  expect(isValidTargetSelector("[/**/data-open/**/]")).toEqual(true);
  expect(isValidTargetSelector("[\u00a0]")).toEqual(true);
});

it("leaves empty attribute conditions unresolved on self and target paths", () => {
  expect(resolveConditions(parseConditions([".active[]"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions(["_[]"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([">li[/**/]"])).resolved).toEqual([]);
});

it("does not emit invalid rules for empty attribute selectors", async () => {
  const generator = await createGenerator({
    variants: [createConditionVariant([])],
    rules: [["probe:test", { color: "red" }]],
  });
  const result = await generator.generate(["probe:test@_[]", "probe:test@.active[]", "probe:test@_li[/**/]", "probe:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".probe\\:test{color:red;}");
  expect([...result.matched]).toEqual(["probe:test"]);
});
