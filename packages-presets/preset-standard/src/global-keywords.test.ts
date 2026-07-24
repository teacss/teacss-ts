import { expect, it } from "bun:test";
import { tester } from "../tests/testers";

it("keeps CSS-wide keywords in the static autocomplete source", () => {
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "box-decoration-break:inherit")).toEqual(true);
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "overflow-a:unset")).toEqual(true);
  expect(Object.hasOwn(tester.generator.config.rulesStaticMap, "grid-auto-flow:revert-layer")).toEqual(true);
});
