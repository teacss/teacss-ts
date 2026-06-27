import { describe, expect, it } from "bun:test";
import { createGenerator, defineConfig, presetStandard } from "./index";
import { presetIcons } from "./preset-icons";
import { pluginTeacss as viteTeacss } from "./vite";

// The meta-package is a re-export aggregator; these lock that each subpath
// surfaces the right thing from the workspace package it points at.

describe("teacss meta-package", () => {
  it("the main entry re-exports the standard preset + engine API", () => {
    expect(typeof presetStandard).toBe("function");
    expect(typeof defineConfig).toBe("function");
    expect(typeof createGenerator).toBe("function");
    expect(presetStandard().name).toBe("@teacss/preset-standard");
  });

  it("generates CSS end-to-end through the bundled engine + preset", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const css = (await generator.generate("p:4 bg-color:red-500", { preflights: false })).css;
    expect(css).toContain("padding");
    expect(css).toContain("background-color");
  });

  it("teacss/vite re-exports the Vite plugin pair", () => {
    expect(typeof viteTeacss).toBe("function");
    const plugins = viteTeacss({ presets: [presetStandard()] });
    expect(plugins.map((p) => p.name)).toEqual(["teacss", "teacss:api"]);
  });

  it("teacss/preset-icons re-exports presetIcons", () => {
    expect(typeof presetIcons).toBe("function");
  });
});
