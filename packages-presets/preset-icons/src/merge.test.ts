import { expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createMerger, MERGE_OPAQUE, type MergerTokenView } from "@teacss/merge";
import { cn, iconMergePlugin } from "./merge";

const explicitCn = createMerger({ plugins: [iconMergePlugin] });
const uncachedCn = createMerger({ plugins: [iconMergePlugin], cache: false });

function view(raw: string, prefix: string, value: string | undefined, keyword: boolean): MergerTokenView {
  return { raw, prefix, body: raw, value, keyword, conditions: [], important: false };
}

it("publishes the icon declaration footprint and classifies only icon declarations", () => {
  expect(iconMergePlugin.name).toEqual("@teacss/preset-icons/merge");
  expect(iconMergePlugin.conflicts).toEqual({
    keywords: {},
    overlaps: { icon: "@teacss/preset-icons:icon" },
  });
  expect(iconMergePlugin.group?.(view("icon:carbon-sun", "icon", "carbon-sun", false))).toEqual(null);
  expect(iconMergePlugin.group?.(view("icon:test:tea", "icon", "test:tea", false))).toEqual(MERGE_OPAQUE);
  expect(iconMergePlugin.group?.(view("icon:", "icon", "", false))).toEqual(MERGE_OPAQUE);
  expect(iconMergePlugin.group?.(view("icon", "icon", undefined, true))).toEqual(MERGE_OPAQUE);
  expect(iconMergePlugin.group?.(view("p:1", "p", "1", false))).toEqual(null);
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

it("keeps local, explicit, cached, and uncached icon mergers equivalent", () => {
  const input = "icon:carbon-sun icon:test:tea icon:carbon-moon";
  expect(cn(input)).toEqual("icon:test:tea icon:carbon-moon");
  expect(cn(input)).toEqual(explicitCn(input));
  expect(cn(input)).toEqual(uncachedCn(input));
  expect(explicitCn(input)).toEqual(explicitCn(input));
});

it("supports tagged templates and group expansion through the local merger", () => {
  const moon = "icon:carbon-moon";
  expect(cn`icon:carbon-sun ${moon}`).toEqual("icon:carbon-moon");
  expect(cn("{icon:carbon-sun;icon:carbon-moon}@dark")).toEqual("icon:carbon-moon@dark");
});

it("creates the icon-local merger lazily on the first cn invocation", () => {
  const source = readFileSync(join(import.meta.dir, "merge.ts"), "utf8");
  expect(source.includes("let iconMerger: Merger | undefined")).toEqual(true);
  expect(source.includes("iconMerger ??= createMerger({ plugins: [iconMergePlugin] })")).toEqual(true);
  expect(source.includes("export const cn = createMerger(")).toEqual(false);
});
