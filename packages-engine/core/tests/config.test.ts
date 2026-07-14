import { describe, expect, it } from "bun:test";
import { type Preset, type Rule, resolveConfig } from "@teacss/core";

describe("resolveConfig content", () => {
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
