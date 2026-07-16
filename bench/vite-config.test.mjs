import { describe, expect, it } from "bun:test";
import { createViteConfig } from "./vite-config.mjs";

const loadPlugins = async (side) => [{ name: side === "teacss" ? "teacss" : "@tailwindcss/vite:generate" }];

describe("Vite application benchmark config", () => {
  it("uses each framework's documented default integration", async () => {
    const tailwind = await createViteConfig({ mode: "defaults", outDir: "/tmp/tailwind-out", root: "/tmp/tailwind" }, { loadPlugins });
    const teacss = await createViteConfig({ mode: "defaults", outDir: "/tmp/teacss-out", root: "/tmp/teacss", side: "teacss" }, { loadPlugins });

    expect(tailwind.plugins.some((plugin) => plugin.name.startsWith("@tailwindcss/vite"))).toEqual(true);
    expect(teacss.plugins.some((plugin) => plugin.name === "teacss")).toEqual(true);
    expect(tailwind.css).toEqual(undefined);
    expect(teacss.css).toEqual(undefined);
  });

  it("pins one CSS transform and minification pipeline in normalized mode", async () => {
    const config = await createViteConfig({ mode: "normalized", outDir: "/tmp/out", root: "/tmp/root", side: "teacss" }, { loadPlugins });

    expect(config.css).toEqual({ transformer: "lightningcss" });
    expect(config.build.cssMinify).toEqual("lightningcss");
    expect(config.build.cssCodeSplit).toEqual(undefined);
    expect(config.build.outDir).toEqual("/tmp/out");
    expect(config.root).toEqual("/tmp/root");
  });

  it("rejects unknown sides and modes", async () => {
    await expect(createViteConfig({ mode: "normalized", outDir: "/tmp/out", root: "/tmp/root", side: "other" })).rejects.toThrow();
    await expect(createViteConfig({ mode: "other", outDir: "/tmp/out", root: "/tmp/root", side: "teacss" })).rejects.toThrow();
  });
});
