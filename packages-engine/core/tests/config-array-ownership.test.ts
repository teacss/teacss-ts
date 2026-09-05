import { expect, it } from "bun:test";
import { createGenerator, type Rule, resolveConfig, resolvePreset, resolveShortcuts, type StaticShortcut } from "@teacss/core";

it("does not resolve inherited shortcuts exposed by an earlier getter", () => {
  const first: StaticShortcut = ["own", "color:red"];
  const shortcuts: StaticShortcut[] = [first, ["removed", "color:blue"]];
  Object.setPrototypeOf(shortcuts, Object.assign([], { 1: ["inherited", "color:blue"] }));
  Object.defineProperty(shortcuts, "0", {
    get() {
      Reflect.deleteProperty(shortcuts, "1");
      return first;
    },
  });

  expect(resolveShortcuts(shortcuts)).toEqual([first]);
});

it("does not inherit preset prefixes exposed while cloning a preset", async () => {
  const prefix = ["own-", "removed-"];
  Object.setPrototypeOf(prefix, Object.assign([], { 1: "inherited-" }));
  Object.defineProperty(prefix, "0", {
    get() {
      Reflect.deleteProperty(prefix, "1");
      return "own-";
    },
  });

  const preset = await resolvePreset({ name: "prefix", prefix, rules: [["probe", { color: "red" }]] });
  expect(preset.prefix).toEqual(["own-"]);
  expect(preset.rules?.[0][2]?.prefix).toEqual(["own-"]);
});

it("does not clone inherited preset rules exposed by an earlier rule body getter", async () => {
  const first: Rule = ["own", { color: "red" }];
  const rules: Rule[] = [first, ["removed", { color: "blue" }]];
  Object.setPrototypeOf(rules, Object.assign([], { 1: ["inherited", { color: "blue" }] }));
  Object.defineProperty(first, "1", {
    get() {
      Reflect.deleteProperty(rules, "1");
      return { color: "red" };
    },
  });

  const preset = await resolvePreset({ name: "rules", rules });
  expect(preset.rules).toEqual([["own", { color: "red" }, undefined]]);
});

it("does not register inherited rule prefixes exposed by an earlier prefix getter", async () => {
  const prefix = ["own-", "removed-"];
  Object.setPrototypeOf(prefix, Object.assign([], { 1: "inherited-" }));
  Object.defineProperty(prefix, "0", {
    get() {
      Reflect.deleteProperty(prefix, "1");
      return "own-";
    },
  });
  const generator = await createGenerator({ rules: [["probe", { color: "red" }, { prefix }]] });

  expect((await generator.generate(["own-probe", "inherited-probe"], { minify: true })).css).toEqual(".own-probe{color:red;}");
});

it("does not rebuild inherited rules exposed while cloning an earlier hook-owned rule", async () => {
  const first: Rule = ["own", { color: "red" }];
  const rules: Rule[] = [first, ["removed", { color: "blue" }]];
  Object.setPrototypeOf(rules, Object.assign([], { 1: ["inherited", { color: "blue" }] }));
  Object.defineProperty(first, "1", {
    get() {
      Reflect.deleteProperty(rules, "1");
      return { color: "red" };
    },
  });

  const config = await resolveConfig({
    configResolved(config) {
      config.rules = rules;
    },
  });
  expect(config.rules.length).toEqual(1);
  expect(config.rules[0][0]).toEqual("own");
});
