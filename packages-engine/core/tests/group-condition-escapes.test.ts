import { expect, it } from "bun:test";
import { createConditionVariant } from "../src/condition-variant";
import { createGenerator } from "../src/generator";
import { expandClassGroups, expandGroups } from "../src/group";

it("distributes escaped condition punctuation to every member", () => {
  expect(expandClassGroups("{probe;other}@.foo\\;bar")).toEqual("probe@.foo\\;bar other@.foo\\;bar");
  expect(expandClassGroups("{probe;other}@.foo\\,bar")).toEqual("probe@.foo\\,bar other@.foo\\,bar");
  expect(expandClassGroups("{probe;other}@.foo\\}bar")).toEqual("probe@.foo\\}bar other@.foo\\}bar");
  expect(expandClassGroups("{probe;other}@.foo\\]bar")).toEqual("probe@.foo\\]bar other@.foo\\]bar");
  expect(expandClassGroups("{probe;other}@.foo\\[bar after")).toEqual("probe@.foo\\[bar other@.foo\\[bar after");
});

it("preserves escaped punctuation through nested groups and member conditions", () => {
  expect(expandClassGroups("{{probe;other}@.foo\\;bar}@.active")).toEqual("probe@.foo\\;bar@.active other@.foo\\;bar@.active");
  expect(expandClassGroups("{probe@.foo\\;bar;other}@.active")).toEqual("probe@.foo\\;bar@.active other@.active");
  expect(expandClassGroups("{probe@.foo\\}bar;other}@.active")).toEqual("probe@.foo\\}bar@.active other@.active");
});

it("keeps host boundaries after escaped conditions and paired backslashes", () => {
  expect(expandGroups('<div class="{probe;other}@.foo\\;bar after"></div>')).toEqual('<div class="probe@.foo\\;bar other@.foo\\;bar after"></div>');
  expect(expandClassGroups("{probe;other}@.foo\\\\;tail")).toEqual("probe@.foo\\\\ other@.foo\\\\;tail");
  expect(expandClassGroups("{probe;other}@.foo\\[bar {next;last}@.active")).toEqual("probe@.foo\\[bar other@.foo\\[bar next@.active last@.active");
});

it("generates both grouped members under the complete escaped selector", async () => {
  const generator = await createGenerator({
    variants: [createConditionVariant([])],
    rules: [
      ["probe:test", { color: "red" }],
      ["other:test", { color: "blue" }],
    ],
  });
  const grouped = await generator.generate(["{probe:test;other:test}@.foo\\;bar"], { minify: true, preflights: false });
  const explicit = await generator.generate(["probe:test@.foo\\;bar", "other:test@.foo\\;bar"], { minify: true, preflights: false });

  expect([...explicit.matched]).toEqual(["probe:test@.foo\\;bar", "other:test@.foo\\;bar"]);
  expect([...grouped.matched]).toEqual([...explicit.matched]);
  expect(grouped.css).toEqual(explicit.css);
});
