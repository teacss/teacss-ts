import { expect, it } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import { pluginTeacss } from "./index";

const root = mkdtempSync(join(tmpdir(), "teacss-astro-"));

it("returns an Astro integration that registers the Vite plugin", () => {
  const integration = pluginTeacss({ presets: [presetStandard()] });

  expect(integration.name).toBe("@teacss/astro");
  const setup = integration.hooks["astro:config:setup"];
  expect(typeof setup).toBe("function");

  // Run the setup hook with mocks and assert it wires the TeaCSS Vite plugin
  // and injects the per-page entry.
  let viteConfig: any;
  const injected: Array<[string, string]> = [];
  setup!({
    updateConfig: (cfg: any) => {
      viteConfig = cfg;
    },
    injectScript: (stage: string, content: string) => injected.push([stage, content]),
  } as any);

  const pluginNames = viteConfig.vite.plugins.flat().map((p: any) => p.name);
  expect(pluginNames).toContain("teacss");
  expect(pluginNames).toContain("teacss:astro");
  expect(injected.some(([stage]) => stage === "page-ssr")).toBe(true);
});

it("serves the injected entry via the teacss:astro plugin", async () => {
  const integration = pluginTeacss({ presets: [presetStandard()] });
  let viteConfig: any;
  integration.hooks["astro:config:setup"]!({ updateConfig: (c: any) => (viteConfig = c), injectScript: () => {} } as any);

  const plugins = viteConfig.vite.plugins.flat();
  const inject = plugins.find((p: any) => p.name === "teacss:astro");
  inject.configResolved({ root: root, plugins }); // wires ctx from teacss:api

  expect(await inject.resolveId.call({ resolve: () => {} }, "teacss-astro")).toBe("teacss-astro");
  expect(inject.load("teacss-astro")).toContain('import "virtual:teacss.css"');
});

it("injects nothing when injectEntry is false", () => {
  const integration = pluginTeacss({ injectEntry: false, presets: [presetStandard()] } as any);
  let viteConfig: any;
  const injected: Array<[string, string]> = [];
  integration.hooks["astro:config:setup"]!({ updateConfig: (c: any) => (viteConfig = c), injectScript: (s: string, c: string) => injected.push([s, c]) } as any);

  expect(injected.length).toBe(0);
  const plugins = viteConfig.vite.plugins.flat();
  const inject = plugins.find((p: any) => p.name === "teacss:astro");
  inject.configResolved({ root: root, plugins });
  expect(inject.load("teacss-astro")).toBe("");
});
