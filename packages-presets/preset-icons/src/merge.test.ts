import { expect, it } from "bun:test";
import { cn, createRuntime } from "../../../packages-engine/classes/src/merge";

const uncachedCn = createRuntime({ tupleCache: false, resultCache: false, descriptorCache: false }).cn;

it("merges canonical nonexistent icons and all three canonical modes", () => {
  expect(cn("icon:not-real-name", "icon:also-not-real")).toEqual("icon:also-not-real");
  expect(cn("icon:carbon-sun?mask", "icon:carbon-moon?bg")).toEqual("icon:carbon-moon?bg");
  expect(cn("icon:carbon-sun?bg", "icon:carbon-moon?auto")).toEqual("icon:carbon-moon?auto");
  expect(cn("icon:carbon-sun?auto", "icon:carbon-moon?mask")).toEqual("icon:carbon-moon?mask");
});

it("merges all icon declarations without validating their values", () => {
  expect(cn("icon:bad icon:other icon:bad")).toEqual("icon:bad");
  expect(cn("icon:carbon-sun", "icon:carbon")).toEqual("icon:carbon");
  expect(cn("icon:carbon-sun", "icon:test:tea")).toEqual("icon:test:tea");
  expect(cn("icon:carbon-sun", "icon:test-tea?bogus")).toEqual("icon:test-tea?bogus");
  expect(cn("icon:carbon-sun", "icon:")).toEqual("icon:");
  expect(cn("icon:bad", "p:1", "icon:other")).toEqual("p:1 icon:other");
});

it("keeps bare shortcut identities separate from icon declarations", () => {
  expect(cn("icon", "icon:carbon-sun")).toEqual("icon icon:carbon-sun");
  expect(cn("icon", "p:1", "icon")).toEqual("p:1 icon");
  expect(cn("icon!", "icon:bad", "icon")).toEqual("icon! icon:bad");
});

it("applies conditions and importance to noncanonical icon conflicts", () => {
  expect(cn("icon:test:tea", "p:1", "icon:test:tea")).toEqual("p:1 icon:test:tea");
  expect(cn("icon:test:tea!", "p:1", "icon:test:tea!")).toEqual("p:1 icon:test:tea!");
  expect(cn("icon:test:tea", "icon:test:tea@dark")).toEqual("icon:test:tea icon:test:tea@dark");
  expect(cn("icon:test:tea!", "icon:test:tea")).toEqual("icon:test:tea!");
  expect(cn("icon:bad!", "icon:carbon-sun")).toEqual("icon:bad!");
  expect(cn("icon:bad", "icon:carbon-sun!")).toEqual("icon:carbon-sun!");
  expect(cn("icon:carbon-sun!", "icon:bad!")).toEqual("icon:bad!");
  expect(cn("icon:bad@dark", "icon:other@dark")).toEqual("icon:other@dark");
});

it("applies conditions and importance to canonical icon conflicts", () => {
  expect(cn("icon:carbon-sun@dark", "icon:carbon-moon@dark")).toEqual("icon:carbon-moon@dark");
  expect(cn("icon:carbon-sun@dark", "icon:carbon-moon@light")).toEqual("icon:carbon-sun@dark icon:carbon-moon@light");
  expect(cn("icon:carbon-sun!", "icon:carbon-moon")).toEqual("icon:carbon-sun!");
  expect(cn("icon:carbon-sun", "icon:carbon-moon!")).toEqual("icon:carbon-moon!");
});

it("keeps cached and uncached unified icon merging equivalent", () => {
  const input = "icon:carbon-sun icon:test:tea icon:carbon-moon";
  expect(cn(input)).toEqual("icon:carbon-moon");
  expect(cn(input)).toEqual(uncachedCn(input));
  expect(cn("p-x:1 icon:carbon-sun", "p:2 icon:carbon-moon")).toEqual("p:2 icon:carbon-moon");
});

it("supports tagged templates and group expansion through the unified merger", () => {
  const moon = "icon:carbon-moon";
  expect(cn`icon:carbon-sun ${moon}`).toEqual("icon:carbon-moon");
  expect(cn("{icon:carbon-sun;icon:carbon-moon}@dark")).toEqual("icon:carbon-moon@dark");
});
