import { describe, expect, it } from "bun:test";
import { createViteConfig } from "./vite-config.mjs";

describe("Vite application benchmark config", () => {
  it("uses each framework's documented default integration", () => {
    const tailwind = createViteConfig({ mode: "defaults", outDir: "/tmp/tailwind-out", root: "/tmp/tailwind" });
    const teacss = createViteConfig({ mode: "defaults", outDir: "/tmp/teacss-out", root: "/tmp/teacss", side: "teacss" });

    expect(tailwind.plugins.some((plugin) => plugin.name.startsWith("@tailwindcss/vite"))).toEqual(true);
    expect(teacss.plugins.some((plugin) => plugin.name === "teacss")).toEqual(true);
    expect(tailwind.css).toEqual(undefined);
    expect(teacss.css).toEqual(undefined);
  });

  it("pins one CSS transform and minification pipeline in normalized mode", () => {
    const config = createViteConfig({ mode: "normalized", outDir: "/tmp/out", root: "/tmp/root", side: "teacss" });

    expect(config.css).toEqual({ transformer: "lightningcss" });
    expect(config.build.cssMinify).toEqual("lightningcss");
    expect(config.build.outDir).toEqual("/tmp/out");
    expect(config.root).toEqual("/tmp/root");
  });

  it("rejects unknown sides and modes", () => {
    expect(() => createViteConfig({ mode: "normalized", outDir: "/tmp/out", root: "/tmp/root", side: "other" })).toThrow();
    expect(() => createViteConfig({ mode: "other", outDir: "/tmp/out", root: "/tmp/root", side: "teacss" })).toThrow();
  });
});
