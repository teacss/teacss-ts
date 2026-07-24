import { expect, it } from "bun:test";
import { tester } from "../tests/testers";
import { withGlobalKeywords } from "./helpers/global-keywords";

it("adds the complete CSS-wide keyword contract once", () => {
  expect(withGlobalKeywords(["slice", "clone"])).toEqual(["slice", "clone", "inherit", "initial", "revert", "revert-layer", "unset"]);
});

it("keeps representative CSS-wide keywords in the static autocomplete source", () => {
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "box-decoration-break:inherit")).toEqual(true);
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "overflow-a:unset")).toEqual(true);
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "grid-auto-flow:revert-layer")).toEqual(true);
});
