import { expect, it } from "bun:test";
import { cn, createRuntime } from "../../../packages-engine/classes/src/merge";
import { isCanonicalIconValue } from "./syntax";

const uncachedCn = createRuntime({ tupleCache: false, resultCache: false, descriptorCache: false }).cn;

it("classifies only the canonical icon value shape", () => {
  expect(isCanonicalIconValue("carbon-sun")).toEqual(true);
  expect(isCanonicalIconValue("test:tea")).toEqual(false);
  expect(isCanonicalIconValue("")).toEqual(false);
  expect(isCanonicalIconValue(undefined)).toEqual(false);
});

it("merges canonical nonexistent icons and all three canonical modes", () => {
  expect(cn("icon:not-real-name", "icon:also-not-real")).toEqual("icon:also-not-real");
  expect(cn("icon:carbon-sun?mask", "icon:carbon-moon?bg")).toEqual("icon:carbon-moon?bg");
  expect(cn("icon:carbon-sun?bg", "icon:carbon-moon?auto")).toEqual("icon:carbon-moon?auto");
  expect(cn("icon:carbon-sun?auto", "icon:carbon-moon?mask")).toEqual("icon:carbon-moon?mask");
});

it("keeps noncanonical and bare icon tokens opaque", () => {
  expect(cn("icon:carbon-sun", "icon:carbon")).toEqual("icon:carbon-sun icon:carbon");
  expect(cn("icon:carbon-sun", "icon:test:tea")).toEqual("icon:carbon-sun icon:test:tea");
  expect(cn("icon:carbon-sun", "icon:test-tea?bogus")).toEqual("icon:carbon-sun icon:test-tea?bogus");
  expect(cn("icon:carbon-sun", "icon:")).toEqual("icon:carbon-sun icon:");
  expect(cn("icon", "icon:carbon-sun")).toEqual("icon icon:carbon-sun");
  expect(cn("icon", "p:1", "icon")).toEqual("p:1 icon");
});

it("dedupes only exact opaque raw duplicates at their last position", () => {
  expect(cn("icon:test:tea", "p:1", "icon:test:tea")).toEqual("p:1 icon:test:tea");
  expect(cn("icon:test:tea!", "p:1", "icon:test:tea!")).toEqual("p:1 icon:test:tea!");
  expect(cn("icon:test:tea", "icon:test:tea@dark")).toEqual("icon:test:tea icon:test:tea@dark");
  expect(cn("icon:test:tea!", "icon:test:tea")).toEqual("icon:test:tea! icon:test:tea");
});

it("applies conditions and importance to canonical icon conflicts", () => {
  expect(cn("icon:carbon-sun@dark", "icon:carbon-moon@dark")).toEqual("icon:carbon-moon@dark");
  expect(cn("icon:carbon-sun@dark", "icon:carbon-moon@light")).toEqual("icon:carbon-sun@dark icon:carbon-moon@light");
  expect(cn("icon:carbon-sun!", "icon:carbon-moon")).toEqual("icon:carbon-sun!");
  expect(cn("icon:carbon-sun", "icon:carbon-moon!")).toEqual("icon:carbon-moon!");
});

it("keeps cached and uncached unified icon merging equivalent", () => {
  const input = "icon:carbon-sun icon:test:tea icon:carbon-moon";
  expect(cn(input)).toEqual("icon:test:tea icon:carbon-moon");
  expect(cn(input)).toEqual(uncachedCn(input));
  expect(cn("p-x:1 icon:carbon-sun", "p:2 icon:carbon-moon")).toEqual("p:2 icon:carbon-moon");
});

it("supports tagged templates and group expansion through the unified merger", () => {
  const moon = "icon:carbon-moon";
  expect(cn`icon:carbon-sun ${moon}`).toEqual("icon:carbon-moon");
  expect(cn("{icon:carbon-sun;icon:carbon-moon}@dark")).toEqual("icon:carbon-moon@dark");
});
