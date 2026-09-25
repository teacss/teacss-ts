import { expect, it } from "bun:test";
import { createGenerator, mergeConfigs, type Preset, type Rule, resolveConfig, resolvePreset, resolvePresets, resolveShortcuts, type StaticShortcut, type UserConfig } from "@teacss/core";

it("continues rejecting an explicit undefined child preset", async () => {
  await expect(resolvePresets({ name: "root", presets: [undefined as never] })).rejects.toThrow("Invalid TeaCSS preset: expected an object, received undefined.");
});

it("does not copy an inherited shorthand exposed by an earlier shorthand getter", async () => {
  const shorthands = {
    get keep() {
      Reflect.deleteProperty(shorthands, "other");
      return "own";
    },
    other: "removed",
  };
  Object.setPrototypeOf(shorthands, { other: "inherited" });

  expect((await resolveConfig({ autocomplete: { shorthands } })).autocomplete.shorthands).toEqual({ keep: "own" });
});

it("normalizes a captured template even when a later getter deletes its source property", () => {
  const first = () => ["first"];
  const second = () => ["second"];
  const autocomplete = {
    templates: first,
    get shorthands() {
      Reflect.deleteProperty(autocomplete, "templates");
      return {};
    },
  };

  const merged = mergeConfigs([{ autocomplete }, { autocomplete: { templates: second } }]);
  expect(merged.autocomplete?.templates).toEqual([first, second]);
});

it("normalizes a captured extractor even when a later getter deletes its source property", () => {
  const first = { name: "first", extract: () => null };
  const second = { name: "second", extract: () => null };
  const autocomplete = {
    extractors: first,
    get shorthands() {
      Reflect.deleteProperty(autocomplete, "extractors");
      return {};
    },
  };

  const merged = mergeConfigs([{ autocomplete }, { autocomplete: { extractors: second } }]);
  expect(merged.autocomplete?.extractors).toEqual([first, second]);
});

it("normalizes a captured CLI entry even when a later getter deletes its source property", () => {
  const first = { patterns: ["first.html"], outFile: "first.css" };
  const second = { patterns: ["second.html"], outFile: "second.css" };
  const cli = {
    entry: first,
    get marker() {
      Reflect.deleteProperty(cli, "entry");
      return "kept";
    },
  };

  const merged = mergeConfigs([{ cli }, { cli: { entry: second } }]);
  expect(merged.cli?.entry).toEqual([first, second]);
});

it("does not merge inherited safelist entries exposed by an earlier getter", async () => {
  const safelist = ["own", "removed"];
  Object.setPrototypeOf(safelist, Object.assign([], { 1: "inherited" }));
  Object.defineProperty(safelist, "0", {
    get() {
      Reflect.deleteProperty(safelist, "1");
      return "own";
    },
  });

  expect((await resolveConfig({ safelist })).safelist).toEqual(["own"]);
});

it("does not merge inherited autocomplete templates exposed by an earlier getter", async () => {
  const templates = ["own", "removed"];
  Object.setPrototypeOf(templates, Object.assign([], { 1: "inherited" }));
  Object.defineProperty(templates, "0", {
    get() {
      Reflect.deleteProperty(templates, "1");
      return "own";
    },
  });

  expect((await resolveConfig({ autocomplete: { templates } })).autocomplete.templates).toEqual(["own"]);
});

it("does not merge inherited filesystem sources exposed by an earlier getter", async () => {
  const filesystem = ["own.html", "removed.html"];
  Object.setPrototypeOf(filesystem, Object.assign([], { 1: "inherited.html" }));
  Object.defineProperty(filesystem, "0", {
    get() {
      Reflect.deleteProperty(filesystem, "1");
      return "own.html";
    },
  });

  expect((await resolveConfig({ content: { filesystem } })).content?.filesystem).toEqual(["own.html"]);
});

it("does not merge inherited inline sources exposed by an earlier getter", async () => {
  const inline = ["own", "removed"];
  Object.setPrototypeOf(inline, Object.assign([], { 1: "inherited" }));
  Object.defineProperty(inline, "0", {
    get() {
      Reflect.deleteProperty(inline, "1");
      return "own";
    },
  });

  expect((await resolveConfig({ content: { inline } })).content?.inline).toEqual(["own"]);
});

it("does not merge inherited pipeline filters exposed by an earlier getter", async () => {
  const include = ["own.html", "removed.html"];
  Object.setPrototypeOf(include, Object.assign([], { 1: "inherited.html" }));
  Object.defineProperty(include, "0", {
    get() {
      Reflect.deleteProperty(include, "1");
      return "own.html";
    },
  });

  expect((await resolveConfig({ content: { pipeline: { include } } })).content?.pipeline).toEqual({ include: ["own.html"] });
});

it("does not join inherited autocomplete alternatives exposed by an earlier getter", async () => {
  const alternatives = ["own", "removed"];
  Object.setPrototypeOf(alternatives, Object.assign([], { 1: "inherited" }));
  Object.defineProperty(alternatives, "0", {
    get() {
      Reflect.deleteProperty(alternatives, "1");
      return "own";
    },
  });

  expect((await resolveConfig({ autocomplete: { shorthands: { tone: alternatives } } })).autocomplete.shorthands).toEqual({ tone: "own" });
});

it("continues omitting an undefined top-level preset entry", async () => {
  expect((await resolveConfig({ presets: [undefined as never] })).presets).toEqual([]);
});

it("does not resolve inherited top-level presets exposed by an earlier getter", async () => {
  const first: Preset = { name: "own" };
  const presets: Preset[] = [first, { name: "removed" }];
  Object.setPrototypeOf(presets, Object.assign([], { 1: { name: "inherited" } }));
  Object.defineProperty(presets, "0", {
    get() {
      Reflect.deleteProperty(presets, "1");
      return first;
    },
  });

  const config = await resolveConfig({ presets });
  expect(config.presets.length).toEqual(1);
  expect(config.presets[0].name).toEqual("own");
});

it("does not resolve inherited items in a top-level preset group", async () => {
  const first: Preset = { name: "own" };
  const group: Preset[] = [first, { name: "removed" }];
  Object.setPrototypeOf(group, Object.assign([], { 1: { name: "inherited" } }));
  Object.defineProperty(group, "0", {
    get() {
      Reflect.deleteProperty(group, "1");
      return first;
    },
  });

  const config = await resolveConfig({ presets: [group] });
  expect(config.presets.length).toEqual(1);
  expect(config.presets[0].name).toEqual("own");
});

it("does not resolve inherited child presets exposed by an earlier getter", async () => {
  const first: Preset = { name: "own" };
  const presets: Preset[] = [first, { name: "removed" }];
  Object.setPrototypeOf(presets, Object.assign([], { 1: { name: "inherited" } }));
  Object.defineProperty(presets, "0", {
    get() {
      Reflect.deleteProperty(presets, "1");
      return first;
    },
  });

  const resolved = await resolvePresets({ name: "root", presets });
  expect(resolved.length).toEqual(2);
  expect(resolved[1].name).toEqual("own");
});

it("does not resolve inherited items in a child preset group", async () => {
  const first: Preset = { name: "own" };
  const group: Preset[] = [first, { name: "removed" }];
  Object.setPrototypeOf(group, Object.assign([], { 1: { name: "inherited" } }));
  Object.defineProperty(group, "0", {
    get() {
      Reflect.deleteProperty(group, "1");
      return first;
    },
  });

  const resolved = await resolvePresets({ name: "root", presets: [group] });
  expect(resolved.length).toEqual(2);
  expect(resolved[1].name).toEqual("own");
});

it("does not merge inherited configurations exposed by an earlier field getter", () => {
  const first: UserConfig = {
    get separators() {
      Reflect.deleteProperty(configs, "1");
      return [":"];
    },
  };
  const configs: UserConfig[] = [first, { separators: ["removed"] }];
  Object.setPrototypeOf(configs, Object.assign([], { 1: { separators: ["inherited"] } }));

  expect(mergeConfigs(configs).separators).toEqual([":"]);
});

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

  const preset = await resolvePreset({ name: "prefix", prefix, rules: [["probe:test", { color: "red" }]] });
  expect(preset.prefix).toEqual(["own-"]);
  expect(preset.rules?.[0][2]?.prefix).toEqual(["own-"]);
});

it("does not clone inherited preset rules exposed by an earlier rule body getter", async () => {
  const first: Rule = ["own:test", { color: "red" }];
  const rules: Rule[] = [first, ["removed:test", { color: "blue" }]];
  Object.setPrototypeOf(rules, Object.assign([], { 1: ["inherited:test", { color: "blue" }] }));
  Object.defineProperty(first, "1", {
    get() {
      Reflect.deleteProperty(rules, "1");
      return { color: "red" };
    },
  });

  const preset = await resolvePreset({ name: "rules", rules });
  expect(preset.rules).toEqual([["own:test", { color: "red" }, undefined]]);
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
  const generator = await createGenerator({ rules: [["probe:test", { color: "red" }, { prefix }]] });

  expect((await generator.generate(["own-probe:test", "inherited-probe:test"], { minify: true })).css).toEqual(".own-probe\\:test{color:red;}");
});

it("does not rebuild inherited rules exposed while cloning an earlier hook-owned rule", async () => {
  const first: Rule = ["own:test", { color: "red" }];
  const rules: Rule[] = [first, ["removed:test", { color: "blue" }]];
  Object.setPrototypeOf(rules, Object.assign([], { 1: ["inherited:test", { color: "blue" }] }));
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
  expect(config.rules[0][0]).toEqual("own:test");
});
