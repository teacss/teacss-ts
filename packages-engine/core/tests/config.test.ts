import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset, type Rule, resolveConfig, type SourceCodeTransformer } from "@teacss/core";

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

describe("resolveConfig presets", () => {
  it("deduplicates preset names before enforce ordering", async () => {
    const config = await resolveConfig({
      presets: [
        { name: "shared", enforce: "post", rules: [["first", { color: "red" }]] },
        { name: "shared", enforce: "pre", rules: [["duplicate", { color: "blue" }]] },
        { name: "__proto__", enforce: "pre", rules: [["prototype", { color: "green" }]] },
      ],
    });

    expect(config.presets.map(({ name, enforce }) => ({ name, enforce }))).toEqual([
      { name: "__proto__", enforce: "pre" },
      { name: "shared", enforce: "post" },
    ]);
    expect(config.rules.map(([matcher]) => matcher)).toEqual(["prototype", "first"]);
  });
});

describe("resolveConfig input isolation", () => {
  it("does not write indexes or preset metadata into caller-owned rules", async () => {
    const rule: Rule = ["token", { color: "red" }];
    const preset: Preset = { name: "isolated", prefix: "x-", layer: "components", rules: [rule] };

    const config = await resolveConfig({ presets: [preset] });

    expect(rule).toEqual(["token", { color: "red" }]);
    expect(config.rules[0][2]).toEqual({ prefix: ["x-"], layer: "components", __index: 0 });
  });

  it("does not resolve config fields inherited through an own __proto__ key", async () => {
    const input = Object.create(null);
    Reflect.set(input, "__proto__", {
      presets: [{ name: "inherited", rules: [["inherited", { color: "red" }]] }],
    });

    const config = await resolveConfig(input);

    expect(config.presets).toEqual([]);
    expect(config.rules).toEqual([]);
    expect(Object.getPrototypeOf(config)).toEqual(Object.prototype);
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
});

describe("resolveConfig hooks", () => {
  it("rebuilds rule lookups after configResolved replaces rules", async () => {
    const replacementRules: Rule[] = [
      ["after", { color: "blue" }],
      [/^after:(.+)$/, ([, color]) => ({ color })],
    ];
    const generator = await createGenerator({
      rules: [["before", { color: "red" }]],
      configResolved(config) {
        config.rules = replacementRules;
      },
    });

    expect(await generator.parseToken("before")).toEqual(undefined);
    expect((await generator.parseToken("after"))?.map((utility) => utility[2])).toEqual(["color:blue;"]);
    expect((await generator.parseToken("after:green"))?.map((utility) => utility[2])).toEqual(["color:green;"]);
    expect(generator.config.rulesSize).toEqual(2);
    expect(replacementRules[0]).toEqual(["after", { color: "blue" }]);
  });
});
