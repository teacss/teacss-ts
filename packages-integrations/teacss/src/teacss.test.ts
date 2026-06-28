import { describe, expect, it } from "bun:test";
import { createGenerator } from "./core";
import { cn } from "./index";
import { presetIcons } from "./preset-icons";
import * as standardPresetEntry from "./preset-standard";
import { defineConfig, presetStandard } from "./preset-standard";
import { pluginTeacss } from "./vite";

// The meta-package is a re-export aggregator; these lock that each subpath
// surfaces the right thing from the workspace package it points at.

describe("teacss meta-package", () => {
  it("the default entry is the runtime `cn` merger (engine-free)", () => {
    expect(typeof cn).toBe("function");
    expect(cn("p:4 flex", "p:8")).toBe("flex p:8"); // pre-bound to the standard table
  });

  it("teacss/core exposes the engine API", () => {
    expect(typeof createGenerator).toBe("function");
  });

  it("teacss/preset-standard re-exports the standard preset + config API", () => {
    expect(typeof presetStandard).toBe("function");
    expect(typeof defineConfig).toBe("function");
    expect(presetStandard().name).toBe("@teacss/preset-standard");
    expect("conflicts" in standardPresetEntry).toBe(false);
  });

  it("generates CSS end-to-end through the engine + preset", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const css = (await generator.generate("p:4 bg-color:red-500", { preflights: false })).css;
    expect(css).toContain("padding");
    expect(css).toContain("background-color");
  });

  it("teacss/vite re-exports the Vite plugin pair", () => {
    expect(typeof pluginTeacss).toBe("function");
    const plugins = pluginTeacss({ presets: [presetStandard()] });
    expect(plugins.map((p) => p.name)).toEqual(["teacss", "teacss:api"]);
  });

  it("teacss/preset-icons re-exports presetIcons", () => {
    expect(typeof presetIcons).toBe("function");
  });
});
