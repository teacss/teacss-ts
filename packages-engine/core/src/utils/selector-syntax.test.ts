import { describe, expect, test } from "bun:test";
import { consumeAttribute, isValidCssSelector } from "./selector-syntax";

describe("isValidCssSelector", () => {
  const cases: [string, boolean][] = [
    ["&./**/a", true],
    ["&:/**/:before", true],
    ["&::/**/before", true],
    ["&#/**/a", false],
    ['&[title="a\\\nb"]', true],
    [":hover(x)", false],
    ["::before(x)", false],
    [":unknown(x)", true],
    ["li:has(:has(a))", false],
    ["li:has(> a:has(b))", false],
    [String.raw`li:has(:is(:\68 as(a)))`, false],
    ["li:has(a):has(b)", true],
    ["li:not(:has(a))", true],
    ['li:has([title=":has(a)"])', true],
    ["::view-transition-old(*)", true],
    ["::view-transition-new(.a)", true],
    ["::view-transition-group(*.card)", true],
    ["::view-transition-old(root.a)", true],
    ["::view-transition-image-pair( .a.b )", true],
    ["::view-transition-group-children(.a)", true],
    ["::view-transition-new(* .a)", false],
    ["::view-transition-new(.)", false],
    ["::view-transition-new(.a, .b)", false],
    ["::view-transition-new(.inherit)", false],
    ["::view-transition-group-children(a b)", false],
    ["::cue(b, i)", true],
    ["::cue(.a,.b)", true],
    ["*|a", true],
    ["|a", true],
    ["[*|x]", true],
    ["svg|a", false],
    ["[ns|x]", false],
  ];
  for (const [selector, valid] of cases) {
    test(JSON.stringify(selector), () => expect(isValidCssSelector(selector)).toEqual(valid));
  }
});

test("consumeAttribute reports the s flag", () => {
  const attribute = (value: string) => {
    const result = consumeAttribute(value, 0);
    return result && [result.end, result.caseSensitive];
  };
  expect(attribute('[data-x="1" i]')).toEqual([14, false]);
  expect(attribute("[data-x=")).toEqual(undefined);
  expect(attribute("[*|x]")).toEqual([5, false]);
  expect(attribute("[ns|x]")).toEqual(undefined);
  expect(attribute("[x='a' S]")).toEqual([9, true]);
  expect(attribute("[x='a' q]")).toEqual(undefined);
});
