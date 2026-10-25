import { describe, expect, it } from "bun:test";
import { type AutoCompleteExtractor, createGenerator, mergeConfigs, type Preset, type Rule, resolveConfig, type SourceCodeTransformer } from "@teacss/core";

describe("resolveConfig sparse autocomplete arrays", () => {
  it("ignores holes in templates and extractors", async () => {
    const templates = new Array<string>(2);
    templates[1] = "safe";
    const extractor: AutoCompleteExtractor = { name: "safe", extract: () => null };
    const extractors = new Array<AutoCompleteExtractor>(2);
    extractors[1] = extractor;
    const config = await resolveConfig({ autocomplete: { templates, extractors } });

    expect(config.autocomplete.templates).toEqual(["safe"]);
    expect(config.autocomplete.extractors).toEqual([extractor]);
    expect(Object.hasOwn(templates, 0)).toEqual(false);
    expect(Object.hasOwn(extractors, 0)).toEqual(false);
  });

  it("ignores inherited autocomplete entries rather than promoting them to own configuration", async () => {
    let orderReads = 0;
    const templates = new Array<string>(1);
    Object.setPrototypeOf(templates, Object.assign([], { 0: "inherited" }));
    const extractors = new Array<AutoCompleteExtractor>(1);
    Object.setPrototypeOf(
      extractors,
      Object.assign([], {
        0: {
          name: "inherited",
          get order() {
            orderReads++;
            return 0;
          },
          extract: () => null,
        },
      }),
    );
    const config = await resolveConfig({ autocomplete: { templates, extractors } });

    expect(config.autocomplete.templates).toEqual([]);
    expect(config.autocomplete.extractors).toEqual([]);
    expect(orderReads).toEqual(0);
  });
});

describe("resolveConfig content", () => {
  it("does not synthesize an empty pipeline filter for other content sources", async () => {
    const config = await resolveConfig({
      content: {
        filesystem: ["src/**/*.html"],
      },
    });

    expect(config.content).toEqual({
      filesystem: ["src/**/*.html"],
    });
  });

  it("keeps filesystem and inline content when pipeline extraction is disabled", async () => {
    const config = await resolveConfig({
      content: {
        pipeline: false,
        filesystem: ["src/**/*.{ts,tsx}"],
        inline: ["p:4"],
      },
    });

    expect(config.content).toEqual({
      pipeline: false,
      filesystem: ["src/**/*.{ts,tsx}"],
      inline: ["p:4"],
    });
  });

  it("merges filesystem and inline content across presets and user config even when pipeline is disabled", async () => {
    const config = await resolveConfig({
      presets: [
        {
          name: "preset-content",
          content: {
            pipeline: {
              include: [/\.tsx$/],
            },
            inline: ["preset-token"],
          },
        },
        {
          name: "preset-disable-pipeline",
          content: {
            pipeline: false,
            filesystem: ["preset/**/*"],
          },
        },
      ],
      content: {
        filesystem: ["src/**/*"],
        inline: ["user-token"],
      },
    });

    expect(config.content).toEqual({
      pipeline: false,
      filesystem: ["preset/**/*", "src/**/*"],
      inline: ["preset-token", "user-token"],
    });
  });
});

describe("resolveConfig defaults", () => {
  it("keeps generator defaults when optional values are explicitly undefined", async () => {
    const config = await resolveConfig({ mergeSelectors: undefined, sortLayers: undefined, warn: undefined });
    const inherited = await resolveConfig({ envMode: undefined }, { envMode: "dev" });

    expect(config.mergeSelectors).toEqual(true);
    expect(config.warn).toEqual(true);
    expect(config.sortLayers(["b", "a"])).toEqual(["b", "a"]);
    expect(inherited.envMode).toEqual("dev");
  });
});

describe("resolveConfig transformers", () => {
  it("keeps the first transformer for each name", async () => {
    const first: SourceCodeTransformer = { name: "shared", transform() {} };
    const duplicate: SourceCodeTransformer = { name: "shared", transform() {} };
    const prototypeNamed: SourceCodeTransformer = { name: "__proto__", transform() {} };

    const config = await resolveConfig({ transformers: [first, duplicate, prototypeNamed] });

    expect(config.transformers).toEqual([first, prototypeNamed]);
  });

  it("deduplicates transformer names with one name read per entry", async () => {
    const transformerCount = 1_024;
    let nameReads = 0;
    const transformers: SourceCodeTransformer[] = Array.from({ length: transformerCount }, (_, index) => ({
      get name() {
        nameReads++;
        return `transformer-${index}`;
      },
      transform() {},
    }));

    const config = await resolveConfig({ transformers });

    expect(config.transformers?.length).toEqual(transformerCount);
    expect(nameReads <= transformerCount).toEqual(true);
  });
});

describe("resolveConfig extension ordering", () => {
  it("ignores order inherited from Object.prototype", async () => {
    const previous = Object.getOwnPropertyDescriptor(Object.prototype, "order");
    Object.defineProperty(Object.prototype, "order", {
      configurable: true,
      value: 100,
    });
    const earlyExtractor = { name: "early", extract() {} };
    const laterExtractor = { name: "later", order: 10, extract() {} };
    const earlyAutocomplete = { name: "early", extract: () => null };
    const laterAutocomplete = { name: "later", order: 10, extract: () => null };
    const earlyVariant = { name: "early", match: () => undefined };
    const laterVariant = { name: "later", order: 10, match: () => undefined };

    try {
      const config = await resolveConfig({
        extractorDefault: false,
        extractors: [laterExtractor, earlyExtractor],
        autocomplete: { extractors: [laterAutocomplete, earlyAutocomplete] },
        variants: [laterVariant, earlyVariant],
      });

      expect(config.extractors).toEqual([earlyExtractor, laterExtractor]);
      expect(config.autocomplete.extractors).toEqual([earlyAutocomplete, laterAutocomplete]);
      expect(config.variants).toEqual([earlyVariant, laterVariant]);
    } finally {
      if (previous) Object.defineProperty(Object.prototype, "order", previous);
      else delete (Object.prototype as { order?: unknown }).order;
    }
  });

  it("retains order declared on a class prototype", async () => {
    class OrderedExtractor {
      name = "ordered";

      get order() {
        return -1;
      }

      extract() {}
    }

    const ordered = new OrderedExtractor();
    const plain = { name: "plain", extract() {} };
    const config = await resolveConfig({
      extractorDefault: false,
      extractors: [plain, ordered],
    });

    expect(config.extractors).toEqual([ordered, plain]);
  });
});

describe("resolveConfig presets", () => {
  it("deduplicates preset names before enforce ordering", async () => {
    const config = await resolveConfig({
      presets: [
        { name: "shared", enforce: "post", rules: [["first:test", { color: "red" }]] },
        { name: "shared", enforce: "pre", rules: [["duplicate:test", { color: "blue" }]] },
        { name: "__proto__", enforce: "pre", rules: [["prototype:test", { color: "green" }]] },
      ],
    });

    expect(config.presets.map(({ name, enforce }) => ({ name, enforce }))).toEqual([
      { name: "__proto__", enforce: "pre" },
      { name: "shared", enforce: "post" },
    ]);
    expect(config.rules.map(([matcher]) => matcher)).toEqual(["prototype:test", "first:test"]);
  });

  it("uses singleton options from presets while keeping user config precedence", async () => {
    const presetSort = (layers: string[]) => [...layers].reverse();
    const userSort = (layers: string[]) => [...layers].sort();
    const fromPreset = await resolveConfig({
      presets: [{ name: "singleton-options", details: true, outputToCssLayers: true, sortLayers: presetSort }],
    });
    const fromUser = await resolveConfig({
      details: false,
      outputToCssLayers: false,
      sortLayers: userSort,
      presets: [{ name: "singleton-options", details: true, outputToCssLayers: true, sortLayers: presetSort }],
    });

    expect(fromPreset.details).toEqual(true);
    expect(fromPreset.outputToCssLayers).toEqual(true);
    expect(fromPreset.sortLayers(["a", "b"])).toEqual(["b", "a"]);
    expect(fromUser.details).toEqual(false);
    expect(fromUser.outputToCssLayers).toEqual(false);
    expect(fromUser.sortLayers(["b", "a"])).toEqual(["a", "b"]);
  });

  it("ignores inherited numeric slots in sparse preset and rule arrays", async () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    const sparsePresets = new Array<Preset>(1);
    const sparseRules = new Array<Rule>(1);
    let presetConfig: Awaited<ReturnType<typeof resolveConfig>> | undefined;
    let ruleConfig: Awaited<ReturnType<typeof resolveConfig>> | undefined;

    try {
      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        value: { name: "inherited-preset", rules: [["inherited-preset-rule:test", { color: "red" }]] },
        writable: true,
      });
      presetConfig = await resolveConfig({ presets: sparsePresets });

      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        value: ["inherited-rule:test", { color: "blue" }],
        writable: true,
      });
      ruleConfig = await resolveConfig({ rules: sparseRules });
    } finally {
      if (previous) Object.defineProperty(Array.prototype, "0", previous);
      else delete (Array.prototype as unknown as Record<number, unknown>)[0];
    }

    expect(presetConfig!.presets).toEqual([]);
    expect(presetConfig!.rules).toEqual([]);
    expect(ruleConfig!.rules).toEqual([]);
  });

  it("rejects a sparse rule tuple instead of reading inherited matcher and body slots", async () => {
    const previousZero = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    const previousOne = Object.getOwnPropertyDescriptor(Array.prototype, "1");
    const sparse = new Array(2) as Rule;
    let message: string | undefined;

    try {
      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        value: "injected:test",
        writable: true,
      });
      Object.defineProperty(Array.prototype, "1", {
        configurable: true,
        value: { color: "red" },
        writable: true,
      });
      await resolveConfig({ rules: [sparse] });
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    } finally {
      if (previousZero) Object.defineProperty(Array.prototype, "0", previousZero);
      else delete (Array.prototype as unknown as Record<number, unknown>)[0];
      if (previousOne) Object.defineProperty(Array.prototype, "1", previousOne);
      else delete (Array.prototype as unknown as Record<number, unknown>)[1];
    }

    expect(message).toEqual("[Teacss] invalid rule or shortcut entry: matcher and body must be own tuple values");
  });
});

describe("mergeConfigs", () => {
  it("preserves singleton extendTheme hooks from every config", async () => {
    const merged = mergeConfigs<any>([
      {
        theme: {},
        extendTheme: (theme) => ({ ...theme, first: true }),
      },
      {
        extendTheme: (theme) => ({ ...theme, second: true }),
      },
    ]);

    const config = await resolveConfig(merged);

    expect(config.theme).toEqual({ first: true, second: true });
  });

  it("treats singleton and array Arrayable fields equivalently", async () => {
    const firstTemplate = () => ["first"];
    const secondTemplate = () => ["second"];
    const firstExtractor = { name: "first", extract: () => null };
    const secondExtractor = { name: "second", extract: () => null };
    const singleton = await resolveConfig(
      mergeConfigs([
        { separators: "@", autocomplete: { templates: firstTemplate, extractors: firstExtractor } },
        { separators: ":", autocomplete: { templates: secondTemplate, extractors: secondExtractor } },
      ]),
    );
    const arrays = await resolveConfig(
      mergeConfigs([
        { separators: ["@"], autocomplete: { templates: [firstTemplate], extractors: [firstExtractor] } },
        { separators: [":"], autocomplete: { templates: [secondTemplate], extractors: [secondExtractor] } },
      ]),
    );

    expect(singleton.separators).toEqual(["@", ":"]);
    expect(singleton.autocomplete.templates).toEqual(arrays.autocomplete.templates);
    expect(singleton.autocomplete.extractors).toEqual(arrays.autocomplete.extractors);
  });

  it("keeps earlier autocomplete lists when a later config omits them", async () => {
    const template = () => ["first"];
    const extractor = { name: "first", extract: () => null };
    const config = await resolveConfig(mergeConfigs([{ autocomplete: { templates: template, extractors: extractor } }, { autocomplete: { shorthands: { x: "y" } } }]));

    expect(config.autocomplete.templates).toEqual([template]);
    expect(config.autocomplete.extractors).toEqual([extractor]);
    expect(config.autocomplete.shorthands).toEqual({ x: "y" });
  });

  it("treats singleton CLI entries as independent array items", () => {
    const first = { patterns: ["first.ts"], outFile: "first.css" };
    const second = { patterns: ["second.ts"], outFile: "second.css" };
    const merged = mergeConfigs([{ cli: { entry: first } }, { cli: { entry: second } }]);

    expect(merged.cli?.entry).toEqual([first, second]);
  });

  it("lets a later autocomplete shorthand replace an earlier alternative list", async () => {
    const config = await resolveConfig(mergeConfigs([{ autocomplete: { shorthands: { state: ["hover", "focus"] } } }, { autocomplete: { shorthands: { state: ["active"] } } }]));

    expect(config.autocomplete.shorthands).toEqual({ state: "active" });
  });

  it("treats explicit undefined top-level values as omitted", async () => {
    const rule: Rule = ["kept:test", { color: "red" }];
    const config = await resolveConfig(
      mergeConfigs([
        { rules: [rule], details: true },
        { rules: undefined, details: undefined },
      ]),
    );

    expect(config.rules.map(([matcher]) => matcher)).toEqual(["kept:test"]);
    expect(config.details).toEqual(true);
  });

  it("does not merge special fields inherited from Object.prototype", () => {
    const previousAutocomplete = Object.getOwnPropertyDescriptor(Object.prototype, "autocomplete");
    const previousContent = Object.getOwnPropertyDescriptor(Object.prototype, "content");
    const previousTheme = Object.getOwnPropertyDescriptor(Object.prototype, "theme");
    let merged: object = {};

    try {
      Object.defineProperty(Object.prototype, "autocomplete", {
        configurable: true,
        value: { shorthands: { injected: "bad" } },
        writable: true,
      });
      Object.defineProperty(Object.prototype, "content", {
        configurable: true,
        value: { inline: ["injected:test"] },
        writable: true,
      });
      Object.defineProperty(Object.prototype, "theme", {
        configurable: true,
        value: { injected: true },
        writable: true,
      });

      merged = mergeConfigs([{ details: true }, { warn: false }]);
    } finally {
      if (previousAutocomplete) Object.defineProperty(Object.prototype, "autocomplete", previousAutocomplete);
      else delete (Object.prototype as { autocomplete?: unknown }).autocomplete;
      if (previousContent) Object.defineProperty(Object.prototype, "content", previousContent);
      else delete (Object.prototype as { content?: unknown }).content;
      if (previousTheme) Object.defineProperty(Object.prototype, "theme", previousTheme);
      else delete (Object.prototype as { theme?: unknown }).theme;
    }

    expect(Object.hasOwn(merged, "autocomplete")).toEqual(false);
    expect(Object.hasOwn(merged, "content")).toEqual(false);
    expect(Object.hasOwn(merged, "theme")).toEqual(false);
  });

  it("does not inherit nested autocomplete shorthands", () => {
    const previous = Object.getOwnPropertyDescriptor(Object.prototype, "shorthands");
    let merged: ReturnType<typeof mergeConfigs> | undefined;

    try {
      Object.defineProperty(Object.prototype, "shorthands", {
        configurable: true,
        value: { injected: "bad" },
        writable: true,
      });
      merged = mergeConfigs([{ autocomplete: { templates: () => ["safe"] } }]);
    } finally {
      if (previous) Object.defineProperty(Object.prototype, "shorthands", previous);
      else delete (Object.prototype as { shorthands?: unknown }).shorthands;
    }

    expect(Object.hasOwn(merged!.autocomplete!, "shorthands")).toEqual(false);
  });

  it("snapshots nested autocomplete and CLI accessors once", () => {
    const template = () => ["safe"];
    const cliEntry = { patterns: ["safe.ts"], outFile: "safe.css" };
    let templatesReads = 0;
    let extractorsReads = 0;
    let shorthandsReads = 0;
    let entryReads = 0;
    const autocomplete = {} as NonNullable<Parameters<typeof mergeConfigs>[0][number]["autocomplete"]>;
    const cli = {} as NonNullable<Parameters<typeof mergeConfigs>[0][number]["cli"]>;
    Object.defineProperties(autocomplete, {
      templates: {
        enumerable: true,
        get() {
          templatesReads++;
          return template;
        },
      },
      extractors: {
        enumerable: true,
        get() {
          extractorsReads++;
          return undefined;
        },
      },
      shorthands: {
        enumerable: true,
        get() {
          shorthandsReads++;
          return { safe: "value" };
        },
      },
    });
    Object.defineProperty(cli, "entry", {
      enumerable: true,
      get() {
        entryReads++;
        return cliEntry;
      },
    });

    const merged = mergeConfigs([{ autocomplete, cli }]);

    expect(merged.autocomplete).toEqual({ templates: [template], shorthands: { safe: "value" } });
    expect(merged.cli?.entry).toEqual([cliEntry]);
    expect([templatesReads, extractorsReads, shorthandsReads, entryReads]).toEqual([1, 1, 1, 1]);
  });

  it("lets a later default extractor replace an earlier one atomically", () => {
    const first = { name: "first", extract: () => ["first"] };
    const second = { name: "second" };

    const merged = mergeConfigs([{ extractorDefault: first }, { extractorDefault: second }]);

    expect(merged.extractorDefault === second).toEqual(true);
    expect(Object.hasOwn(merged.extractorDefault as object, "extract")).toEqual(false);
  });
});

describe("resolveConfig input isolation", () => {
  it("does not write indexes or preset metadata into caller-owned rules", async () => {
    const rule: Rule = ["token:test", { color: "red" }];
    const preset: Preset = { name: "isolated", prefix: "x-", layer: "components", rules: [rule] };

    const config = await resolveConfig({ presets: [preset] });

    expect(rule).toEqual(["token:test", { color: "red" }]);
    expect(config.rules[0][2]).toEqual({ prefix: ["x-"], layer: "components", __index: 0 });
  });

  it("isolates rule, shortcut, and preset prefix arrays from caller mutations", async () => {
    const rulePrefix = ["rule-"];
    const shortcutPrefix = ["shortcut-"];
    const presetPrefix = ["preset-"];
    const generator = await createGenerator({
      rules: [
        ["direct:test", { color: "red" }, { prefix: rulePrefix }],
        ["base:test", { color: "blue" }],
      ],
      shortcuts: [["combo", "base:test", { prefix: shortcutPrefix }]],
      presets: [
        {
          name: "prefixed",
          prefix: presetPrefix,
          rules: [["owned:test", { color: "green" }]],
        },
      ],
    });

    rulePrefix[0] = "changed-rule-";
    shortcutPrefix[0] = "changed-shortcut-";
    presetPrefix[0] = "changed-preset-";

    expect(generator.config.rules.find(([matcher]) => matcher === "direct:test")?.[2]?.prefix).toEqual(["rule-"]);
    expect(generator.config.shortcuts.find(([matcher]) => matcher === "combo")?.[2]?.prefix).toEqual(["shortcut-"]);
    expect(generator.config.presets.find(({ name }) => name === "prefixed")?.prefix).toEqual(["preset-"]);

    const result = await generator.generate(["rule-direct:test", "changed-rule-direct:test", "shortcut-combo", "changed-shortcut-combo", "preset-owned:test", "changed-preset-owned:test"], {
      minify: true,
      preflights: false,
    });

    expect(result.matched).toEqual(new Set(["rule-direct:test", "shortcut-combo", "preset-owned:test"]));
    expect(result.css).toContain(".rule-direct");
    expect(result.css).toContain(".shortcut-combo");
    expect(result.css).toContain(".preset-owned");
  });

  it("does not resolve config fields inherited through an own __proto__ key", async () => {
    const input = Object.create(null);
    Reflect.set(input, "__proto__", {
      presets: [{ name: "inherited", rules: [["inherited:test", { color: "red" }]] }],
    });

    const config = await resolveConfig(input);

    expect(config.presets).toEqual([]);
    expect(config.rules).toEqual([]);
    expect(Object.getPrototypeOf(config)).toEqual(Object.prototype);
  });

  it("does not resolve fields inherited from Object.prototype", async () => {
    const previous = Object.getOwnPropertyDescriptor(Object.prototype, "rules");
    Object.defineProperty(Object.prototype, "rules", {
      value: [["injected:test", { color: "red" }]],
      configurable: true,
      writable: true,
    });

    try {
      const config = await resolveConfig({});

      expect(config.rules).toEqual([]);
      expect(config.rulesSize).toEqual(0);
      expect(config.rulesStaticMap.injected).toEqual(undefined);
    } finally {
      if (previous) Object.defineProperty(Object.prototype, "rules", previous);
      else delete (Object.prototype as { rules?: unknown }).rules;
    }
  });

  it("reads only own autocomplete shorthand keys", async () => {
    const shorthands = Object.assign(Object.create({ inherited: "bad" }), { own: "good" });

    const config = await resolveConfig({ autocomplete: { shorthands } });

    expect(config.autocomplete.shorthands).toEqual({ own: "good" });
  });

  it("keeps prototype-shaped autocomplete shorthand keys", async () => {
    const shorthands = Object.create(null);
    Reflect.set(shorthands, "__proto__", "proto-value");

    const config = await resolveConfig({ autocomplete: { shorthands } });

    expect(Object.hasOwn(config.autocomplete.shorthands, "__proto__")).toEqual(true);
    expect(Reflect.get(config.autocomplete.shorthands, "__proto__")).toEqual("proto-value");
  });

  it("does not wrap a single autocomplete shorthand value as a group", async () => {
    const config = await resolveConfig({ autocomplete: { shorthands: { single: ["one"], multiple: ["one", "two"] } } });

    expect(config.autocomplete.shorthands).toEqual({ single: "one", multiple: "(one|two)" });
  });

  it("preserves a top-level non-plain theme value", async () => {
    class Theme {
      color = "red";

      read() {
        return this.color;
      }
    }
    const theme = new Theme();

    const config = await resolveConfig({ theme });

    expect(config.theme === theme).toEqual(true);
    expect(config.theme.read()).toEqual("red");
  });

  it("treats a later non-plain theme as an atomic replacement", async () => {
    class FirstTheme {
      #value = "first";

      read() {
        return this.#value;
      }
    }
    class SecondTheme {
      #value = "second";

      read() {
        return this.#value;
      }
    }
    const second = new SecondTheme();

    const config = await resolveConfig<FirstTheme | SecondTheme>({
      presets: [{ name: "first-theme", theme: new FirstTheme() }],
      theme: second,
    });

    expect(config.theme === second).toEqual(true);
    expect(config.theme.read()).toEqual("second");
  });

  it("rejects an unsafe plain merge into a non-plain preset theme", async () => {
    class Theme {
      #preset = "preset";

      read() {
        return this.#preset;
      }
    }
    let message: string | undefined;

    try {
      await resolveConfig<Theme & { user: string }>({
        presets: [{ name: "class-theme", theme: new Theme() as Theme & { user: string } }],
        theme: { user: "user:test" } as Theme & { user: string },
      });
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }

    expect(message).toEqual("[Teacss] cannot safely merge a plain theme into a non-plain theme; use extendTheme for a class-aware merge or $reset to replace it.");
  });

  it("lets a top-level reset replace a non-plain preset theme", async () => {
    class Theme {
      #preset = "preset";

      read() {
        return this.#preset;
      }
    }

    const config = await resolveConfig<{ user: string }>({
      presets: [{ name: "class-theme", theme: new Theme() as unknown as { user: string } }],
      theme: { $reset: true, user: "user:test" } as unknown as { user: string },
    });

    expect(config.theme).toEqual({ user: "user:test" });
    expect(config.theme instanceof Theme).toEqual(false);
  });
});

describe("resolveConfig hooks", () => {
  it("awaits preset and user hooks in order before rebuilding rule indexes", async () => {
    const events: string[] = [];
    let enter = () => {};
    let release = () => {};
    const started = new Promise<void>((resolve) => {
      enter = resolve;
    });
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const pending = resolveConfig({
      rules: [["before:test", { color: "red" }]],
      presets: [
        {
          name: "first",
          async configResolved(config) {
            events.push("first:start");
            enter();
            await gate;
            config.rules = [
              ["after:test", { color: "blue" }],
              [/^tone:(.+)$/, ([, color]) => ({ color })],
            ];
            events.push("first:end");
          },
        },
        {
          name: "second",
          configResolved(config) {
            events.push(`second:${config.rules[0][0]}`);
          },
        },
      ],
      async configResolved(config) {
        await Promise.resolve();
        events.push(`user:${config.rules[0][0]}`);
        config.rules = [...config.rules, ["user:test", { display: "block" }]];
      },
    });
    await started;
    const beforeRelease = [...events];
    release();
    const config = await pending;

    expect(beforeRelease).toEqual(["first:start"]);
    expect(events).toEqual(["first:start", "first:end", "second:after:test", "user:after:test"]);
    expect(Object.keys(config.rulesStaticMap)).toEqual(["after:test", "user:test"]);
    expect(config.rulesDynamic[0][0].source).toEqual("^tone:(.+)$");
    expect(config.rulesSize).toEqual(3);
  });

  it("propagates rejected hooks without running subsequent hooks", async () => {
    const failure = new Error("hook failed");
    const rejected = Promise.reject(failure);
    void rejected.catch(() => {});
    const events: string[] = [];
    const outcome = await resolveConfig({
      presets: [{ name: "failed", configResolved: () => rejected }],
      configResolved() {
        events.push("user:test");
      },
    }).then(
      () => undefined,
      (error) => error,
    );

    expect(outcome).toEqual(failure);
    expect(events).toEqual([]);
  });

  it("keeps synchronous hooks with ignored return values compatible", async () => {
    const counts: number[] = [];
    const config = await resolveConfig({
      rules: [["added:test", { color: "red" }]],
      configResolved: (config) => counts.push(config.rules.length),
    });

    expect(counts).toEqual([1]);
    expect(config.rulesStaticMap["added:test"]?.[1]).toEqual({ color: "red" });
  });

  it("rebuilds rule lookups after configResolved replaces rules", async () => {
    const replacementRules: Rule[] = [
      ["after:test", { color: "blue" }],
      [/^after-color:(.+)$/, ([, color]) => ({ color })],
    ];
    const generator = await createGenerator({
      rules: [["before:test", { color: "red" }]],
      configResolved(config) {
        config.rules = replacementRules;
      },
    });

    expect(await generator.parseToken("before:test")).toEqual(undefined);
    expect((await generator.parseToken("after:test"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
    expect((await generator.parseToken("after-color:green"))?.map((utility) => utility[2])).toEqual(["color:green;"]);
    expect(generator.config.rulesSize).toEqual(2);
    expect(replacementRules[0]).toEqual(["after:test", { color: "blue" }]);
  });
});

it("resolves the default extractor through numeric Array prototype setters", async () => {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  let config: Awaited<ReturnType<typeof resolveConfig>> | undefined;

  try {
    Object.defineProperty(Array.prototype, "0", { configurable: true, set() {} });
    config = await resolveConfig();
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else delete (Array.prototype as unknown as Record<number, unknown>)[0];
  }

  expect(config?.extractors.length).toEqual(1);
  expect(Object.hasOwn(config!.extractors, 0)).toEqual(true);
});

describe("content defaults", () => {
  it("merges a host's content defaults with the user's content instead of replacing them", async () => {
    const resolved = await resolveConfig({ content: { filesystem: ["src/**/*.ts"] } }, { content: { pipeline: { include: ["src/**/*.tsx"], exclude: ["src/**/*.test.tsx"] } } });
    expect(resolved.content?.filesystem).toEqual(["src/**/*.ts"]);
    expect(resolved.content?.pipeline).toEqual({ include: ["src/**/*.tsx"], exclude: ["src/**/*.test.tsx"] });
  });

  it("lets pipeline:false from either side disable the pipeline", async () => {
    expect((await resolveConfig({ content: { pipeline: false } }, { content: { pipeline: { include: ["a"] } } })).content?.pipeline).toBe(false);
    expect((await resolveConfig({ content: { pipeline: { include: ["a"] } } }, { content: { pipeline: false } })).content?.pipeline).toBe(false);
  });
});
