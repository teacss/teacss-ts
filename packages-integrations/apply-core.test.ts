import { expect, test } from "bun:test";
import type { StringifiedUtil } from "@teacss/core";
import { prepareApplyUtilities, type ResolvedApplyToken } from "./apply-core";

test("prepareApplyUtilities keeps parent order, utility order, and first-seen groups", () => {
  const utilities = [
    [4, ".second", "b:1;", "@media-b", {}],
    [3, ".shared", "c:1;", "@media-a", {}],
    [1, ".shared", "a:1;", "@media-a", {}],
    [2, ".first", "d:1;", "@media-a", {}],
  ] as unknown as StringifiedUtil[];
  const tokens: ResolvedApplyToken[] = [["probe", utilities]];

  expect(
    prepareApplyUtilities(
      tokens,
      new Map([
        ["@media-a", 1],
        ["@media-b", 2],
      ]),
    ),
  ).toEqual([
    { kind: "standalone", selector: ".shared", body: "a:1;c:1;", parent: "@media-a", noMerge: false },
    { kind: "standalone", selector: ".first", body: "d:1;", parent: "@media-a", noMerge: false },
    { kind: "standalone", selector: ".second", body: "b:1;", parent: "@media-b", noMerge: false },
  ]);
});

test("prepareApplyUtilities groups entries with linear selector reads", () => {
  const utilityCount = 128;
  let selectorReads = 0;
  const utilities = Array.from({ length: utilityCount }, (_, index) => {
    const utility = [index, `.selector-${index}`, `property-${index}:1;`, undefined, {}] as unknown as StringifiedUtil;
    Object.defineProperty(utility, 1, {
      get() {
        selectorReads++;
        return `.selector-${index}`;
      },
    });
    return utility;
  });
  const tokens: ResolvedApplyToken[] = [["probe", utilities]];

  expect(prepareApplyUtilities(tokens, new Map()).length).toEqual(utilityCount);
  expect(selectorReads <= utilityCount * 3).toEqual(true);
});
