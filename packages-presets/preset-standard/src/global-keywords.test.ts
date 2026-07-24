import { expect, it } from "bun:test";
import { tester } from "../tests/testers";
import { makeGlobalStaticRules } from "./helpers/global-keywords";

it("adds CSS-wide keywords when building static property rules", () => {
  expect(makeGlobalStaticRules("box-decoration-break", ["slice", "clone"])).toEqual([
    ["box-decoration-break:slice", { "box-decoration-break": "slice" }],
    ["box-decoration-break:clone", { "box-decoration-break": "clone" }],
    ["box-decoration-break:inherit", { "box-decoration-break": "inherit" }],
    ["box-decoration-break:initial", { "box-decoration-break": "initial" }],
    ["box-decoration-break:revert", { "box-decoration-break": "revert" }],
    ["box-decoration-break:revert-layer", { "box-decoration-break": "revert-layer" }],
    ["box-decoration-break:unset", { "box-decoration-break": "unset" }],
  ]);
});

it("keeps representative CSS-wide keywords in the static autocomplete source", () => {
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "box-decoration-break:inherit")).toEqual(true);
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "overflow-a:unset")).toEqual(true);
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "grid-auto-flow:revert-layer")).toEqual(true);
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "border-t-style:inherit")).toEqual(true);
});
