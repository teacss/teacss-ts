import { presetStandard } from "@teacss/preset-standard";
import { expect, it } from "bun:test";
import teacssAstro from "./index";

it("returns an Astro integration that registers the Vite plugin", () => {
  const integration = teacssAstro({ presets: [presetStandard()] });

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
