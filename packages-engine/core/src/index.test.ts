import { expect, test } from "bun:test";
import packageManifest from "../package.json";
import * as core from "./index";

export const add = (a: number, b: number): number => a + b;

test("add sums two numbers from the core package", () => {
  expect(add(2, 2)).toEqual(4);
});

test("tells a selector ending a pseudo-element chain may keep it from one it may not", () => {
  expect(core.isSupportedTopLevelPseudoElementChain("::part(x)::before")).toEqual(true);
  expect(core.isSupportedTopLevelPseudoElementChain("::before")).toEqual(true);
  expect(core.isSupportedTopLevelPseudoElementChain("::before::after")).toEqual(false);
});

test("keeps generic class merging outside Core", async () => {
  const generator = await core.createGenerator();

  expect("createMerger" in core).toEqual(false);
  expect("./merge" in packageManifest.exports).toEqual(false);
  expect("merge" in generator).toEqual(false);
});
