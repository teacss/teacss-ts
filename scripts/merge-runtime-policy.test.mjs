import { expect, it } from "bun:test";
import { isNativeAddonSpecifier, runtimeExportTargets, runtimeJavaScriptTargets } from "./merge-runtime-policy.mjs";

it("recognizes every native addon package and binary reference", () => {
  expect(isNativeAddonSpecifier("@teacss/addon")).toEqual(true);
  expect(isNativeAddonSpecifier("@teacss/addon/package.json")).toEqual(true);
  expect(isNativeAddonSpecifier("@teacss/addon-linux-x64-gnu")).toEqual(true);
  expect(isNativeAddonSpecifier("./teacss-addon.linux-x64-gnu.node")).toEqual(true);
  expect(isNativeAddonSpecifier("@teacss/merge")).toEqual(false);
});

it("enumerates every JavaScript export condition for a merge entry", () => {
  expect(runtimeJavaScriptTargets("./dist/index.js")).toEqual(["./dist/index.js"]);
  expect(runtimeJavaScriptTargets({ browser: "./dist/index.js", default: "./dist/index.js" })).toEqual(["./dist/index.js"]);
  expect(runtimeJavaScriptTargets({ browser: "./dist/index.js", node: "./dist/node.js" })).toEqual(["./dist/index.js", "./dist/node.js"]);
  expect(runtimeExportTargets({ browser: "./dist/index.js", node: "./dist/binding.node" })).toEqual(["./dist/index.js", "./dist/binding.node"]);
});
